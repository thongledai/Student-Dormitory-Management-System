# Thiết kế hệ thống quản lý ký túc xá

## 1. Mục tiêu và phạm vi

Student Dormitory Management System (SDMS) là đồ án Cloud Computing sử dụng dữ liệu giả lập để hỗ trợ quản lý ký túc xá. Hệ thống hướng tới quản lý tòa nhà, phòng, đăng ký và hợp đồng cư trú, hóa đơn, thanh toán giả lập, yêu cầu sửa chữa và thông báo.

Tài liệu mô tả phiên bản [tuần 4](../reports/week-04.md). Các giao dịch thanh toán chỉ mô phỏng việc ghi nhận toàn bộ số tiền trên hóa đơn.

| Thành phần | Trạng thái trong repository |
| --- | --- |
| Backend | Các handler Python phục vụ xác thực, quản lý lưu trú, hóa đơn, thanh toán, cơ sở vật chất, điện nước, bảo trì và kiểm tra kết nối. |
| Cơ sở dữ liệu | Schema MySQL gồm 17 bảng và view `v_room_availability`, kèm dữ liệu mẫu và truy vấn kiểm tra. |
| Hạ tầng | SAM template khai báo REST API và bảy Lambda, nhận thông tin MySQL, subnet và security group từ bên ngoài. |
| Giao diện | [React và Vite](../../frontend/README.md) cung cấp các màn hình theo vai trò, dùng máy chủ Python cục bộ hoặc API Gateway. |
| Môi trường AWS | Nhóm đã kiểm tra [giao diện kết nối AWS](../../evidence/week-04/README.md#giao-diện-react), [thanh toán trên RDS](../../evidence/week-04/README.md#thanh-toán-qua-api-gateway) và [CloudWatch](../../evidence/week-04/README.md#giám-sát-aws). |

## 2. Người dùng và chức năng

[Backend](../../backend/handlers/access.py) kiểm tra JWT và trạng thái tài khoản. Các API nghiệp vụ giới hạn thao tác theo vai trò và quyền sở hữu dữ liệu.

| Vai trò | Chức năng chính |
| --- | --- |
| Quản trị viên (`ADMIN`) | Thực hiện nghiệp vụ của nhân viên, quản lý tài khoản và xóa dữ liệu cơ sở vật chất khi không vướng ràng buộc. |
| Nhân viên (`STAFF`) | Quản lý hồ sơ, tòa nhà và phòng, duyệt đăng ký, quản lý hợp đồng, điện nước, hóa đơn, tra cứu giao dịch và xử lý yêu cầu sửa chữa. |
| Sinh viên (`STUDENT`) | Xem phòng, đăng ký cư trú, xem hợp đồng và hóa đơn, thanh toán giả lập, gửi yêu cầu sửa chữa và xem thông báo của mình. |

## 3. Kiến trúc tổng thể

Trên [AWS Amplify Hosting](../../infra/frontend.md), [ứng dụng React](../../frontend/src/api.js) gọi API trên cùng tên miền. Amplify chuyển tiếp yêu cầu đến stage của API Gateway. Khi chạy React trên máy cá nhân và gọi trực tiếp API Gateway, đặt `VITE_API_BASE_URL` bằng URL stage. Nhóm quản lý dùng tiền tố `/api`. Các đường dẫn cơ sở vật chất và `/health` nằm ngay sau stage. Khi chạy cục bộ, [Vite](../../frontend/vite.config.js) chuyển các đường dẫn này đến [máy chủ Python](../../backend/local_server.py) dùng chung handler với Lambda.

```mermaid
flowchart LR
    Client[React] -->|HTTPS| Amplify[AWS Amplify Hosting]
    Amplify -->|HTTPS| API[API Gateway REST API]
    API -->|/api| Management[Management Lambda JWT]
    API -->|GET /health| Health[Health Lambda]
    API -->|/buildings| Building[Building Lambda]
    API -->|/rooms, /room-types| Rooms[Room Lambda]
    API -->|/beds| Beds[Bed Lambda]
    API -->|/utility-rates, /utility-readings| Utilities[Utility Lambda]
    API -->|/maintenance-requests| Maintenance[Maintenance Lambda]
    subgraph VPC["VPC được chuẩn bị riêng"]
        Health --> DB
        Management --> DB[(MySQL / RDS)]
        Building --> DB
        Rooms --> DB
        Beds --> DB
        Utilities --> DB
        Maintenance --> DB
    end
```

- API Gateway dùng endpoint Regional, stage theo tham số `Environment` và chuyển xác thực JWT cho Lambda.
- Lambda chạy Python 3.13; template cấu hình 256 MB bộ nhớ, timeout 30 giây và VPC thông qua subnet và security group được truyền vào.
- RDS/MySQL cần có đường mạng và security group cho phép Lambda kết nối. Template không tạo VPC, subnet, security group hay RDS.
- S3 để lưu ảnh sửa chữa và SNS để gửi thông báo là hướng mở rộng; template và backend hiện chưa triển khai tích hợp này.

Chi tiết tài nguyên và tham số nằm tại [SAM template](../../infra/template.yaml) và [hướng dẫn triển khai](../../infra/README.md).

## 4. Thiết kế backend

Một yêu cầu thanh toán đi qua các tầng sau.

| Tầng | Trách nhiệm | Hiện có |
| --- | --- | --- |
| Handler | Nhận yêu cầu, xác thực tài khoản, đọc `Idempotency-Key` và trả phản hồi HTTP. | [management.py](../../backend/handlers/management.py) |
| Service | Kiểm tra quyền sở hữu, trạng thái hóa đơn và khóa chống trùng trước khi ghi giao dịch. | [payment_service.py](../../backend/services/payment_service.py) |
| Repository | Khóa dòng hóa đơn, truy vấn theo khóa và quản lý commit hoặc rollback. | [management_repository.py](../../backend/repositories/management_repository.py) |
| Configuration | Đọc cấu hình và tạo kết nối MySQL qua PyMySQL. | `backend/config/settings.py`, `backend/config/database.py` |

Luồng tòa nhà: API Gateway → handler → service → repository → MySQL; kết quả đi ngược lại qua handler. Handler kiểm tra ID và JSON, service kiểm tra các trường và repository dùng truy vấn tham số hóa. Với thao tác ghi, repository commit khi thành công và rollback khi có lỗi.

Health handler kiểm tra MySQL bằng `SELECT 1`: trả HTTP 200 khi kết nối thành công, HTTP 503 khi thất bại. Kiểm tra này không xác nhận mọi bảng hay nghiệp vụ đang hoạt động.

### API đã có trong mã

| Phương thức | Đường dẫn | Chức năng |
| --- | --- | --- |
| GET | `/health` | Kiểm tra kết nối cơ sở dữ liệu. |
| GET, POST | `/buildings` | Liệt kê hoặc tạo tòa nhà. |
| GET, PUT, PATCH, DELETE | `/buildings/{id}` | Xem, thay thế, cập nhật một phần hoặc xóa tòa nhà. |
| GET, POST | `/api/payments` | Tra cứu giao dịch hoặc thanh toán giả lập. Chỉ sinh viên sở hữu hóa đơn được gửi POST. |
| GET | `/api/payments/{id}` | Xem chi tiết giao dịch trong phạm vi được phép. |

Tra cứu trường dữ liệu và mã phản hồi tại [API tòa nhà](building-api.md), [API phòng, giường, điện nước và bảo trì](facilities-api.md), [API JWT, cư trú và hóa đơn](../management-api.md) và [API thanh toán](payment-api.md).

## 5. Thiết kế dữ liệu

Schema sử dụng MySQL 8.0/InnoDB và `utf8mb4`; nguồn định nghĩa là [sdms_schema.sql](../../database/sdms_schema.sql), sơ đồ đầy đủ tại [ERD](erd.md).

| Nhóm | Bảng | Mục đích |
| --- | --- | --- |
| Danh tính | `roles`, `users`, `students` | Vai trò, tài khoản và thông tin sinh viên. |
| Cơ sở vật chất | `buildings`, `room_types`, `rooms`, `beds` | Tòa nhà, loại phòng, giá và sức chứa phòng. |
| Cư trú | `registrations`, `contracts` | Đăng ký và hợp đồng gắn với sinh viên, phòng. |
| Tài chính | `invoices`, `payments`, `utility_rates`, `utility_readings`, `utility_allocations` | Hóa đơn và các lần thanh toán giả lập. |
| Vận hành | `maintenance_requests`, `documents`, `notifications` | Yêu cầu sửa chữa, metadata tệp và thông báo. |

Một số ràng buộc được schema thực thi:

- Mã tòa nhà duy nhất; số phòng duy nhất trong từng tòa nhà. Sức chứa phải dương và đơn giá không âm.
- Mỗi sinh viên có tối đa một đăng ký `PENDING` và tối đa một hợp đồng ở trạng thái `RESERVED` hoặc `ACTIVE`. Khóa ngoại ghép bảo đảm hợp đồng tham chiếu đúng sinh viên và phòng của đăng ký.
- Mỗi hợp đồng có tối đa một hóa đơn cho mỗi tháng; tổng tiền hóa đơn được tính từ các khoản phí. Mỗi hóa đơn có tối đa một thanh toán `SUCCESS` và `idempotency_key` là duy nhất.
- View `v_room_availability` tính số chỗ đang ở (`ACTIVE`), được giữ (`RESERVED`) và còn trống; chỉ giường `ACTIVE` chưa được giữ trong phòng và tòa nhà `ACTIVE` mới có thể đăng ký, tối đa bằng sức chứa còn lại.

Các ràng buộc trên không tự triển khai toàn bộ nghiệp vụ. Khi duyệt, khóa phòng và giường trong transaction để kiểm tra sức chứa, trạng thái, giường yêu cầu và tạo hợp đồng. Khóa duy nhất trên `live_bed_id` chặn hai hợp đồng cùng giữ một giường. Khi tạo phòng cần khai báo giường để mở đăng ký.

Đơn giá áp dụng theo tháng, chọn mốc hiệu lực gần nhất không sau tháng ghi chỉ số. Backend cần kiểm tra tính liên tục của chỉ số, thời gian cư trú và tổng phân bổ bằng tiền tiêu thụ trước khi ghi phí vào hóa đơn. Phiếu bảo trì bắt buộc có tòa nhà, có thể thêm phòng, giường và hợp đồng.

## 6. Luồng nghiệp vụ

1. **Lưu trú.** Sinh viên gửi đơn `PENDING`. Khi duyệt, hệ thống kiểm tra giường trống và tạo hợp đồng `RESERVED` trong cùng giao dịch. Hợp đồng chuyển sang `ACTIVE` khi nhận phòng và `COMPLETED` khi trả phòng.
2. **Điện nước.** Nhân viên ghi chỉ số theo phòng và phân bổ tiền theo hợp đồng. Tổng các phần phải khớp chi phí của phòng. Hệ thống cập nhật hóa đơn chưa thanh toán nếu chưa có giao dịch đang xử lý hoặc thành công.
3. **Thanh toán.** Sinh viên gửi mã hóa đơn và `Idempotency-Key`. Backend lấy tổng tiền từ hóa đơn, ghi giao dịch `SUCCESS` và cập nhật hóa đơn thành `PAID` trong cùng giao dịch MySQL. Gửi lại cùng khóa cho cùng hóa đơn trả về kết quả đã ghi.
4. **Bảo trì và thông báo.** Sinh viên báo hỏng tại vị trí thuộc hợp đồng đang hoạt động và theo dõi kết quả xử lý. Giao diện đọc thông báo cá nhân từ `GET /api/notifications`.

## 7. Bảo mật, vận hành và giới hạn

- Xem [xác thực, phân quyền và CORS](../management-api.md).
- Lambda nhận ARN của role thực thi qua tham số `LambdaExecutionRoleArn`. Nhóm dùng `LabRole` theo quy định của Learner Lab.
- Giữ RDS trong mạng riêng, chỉ cho phép kết nối MySQL cần thiết từ security group Lambda. Giá trị `DBPassword` trong template có `NoEcho` nhưng vẫn được truyền vào biến môi trường Lambda; không đưa bí mật vào repository hoặc log và cần xem xét Secrets Manager khi mở rộng.
- Theo dõi lỗi và log Lambda qua CloudWatch khi triển khai; không ghi mật khẩu, token hoặc dữ liệu cá nhân nhạy cảm vào log. Chưa có cấu hình alarm trong template hiện tại.
- Kết nối MySQL hiện được mở và đóng theo thao tác repository; cần đánh giá giới hạn kết nối khi tăng số Lambda đồng thời. Chưa có chỉ tiêu hiệu năng hay khả dụng được kiểm chứng.
- Kiểm tra ngân sách và thời hạn Learner Lab; quản lý vòng đời tài nguyên và dữ liệu theo yêu cầu của lab.

## 8. Kiểm thử và các bước tiếp theo

- Chạy unit test với `python -m pytest -q -p no:cacheprovider`. Unit test dùng mock không thay thế kiểm thử MySQL thực tế.
- Integration test tòa nhà được bật riêng bằng `RUN_MYSQL_INTEGRATION=1`; test tạo và xóa dữ liệu trên MySQL đã cấu hình, vì vậy chỉ chạy trên cơ sở dữ liệu phát triển. Xem [README](../../README.md) để thiết lập.
- Xem [cấu hình kiểm thử MySQL](../../README.md#kiểm-thử) để chạy các bài cần dữ liệu mẫu và khóa dòng. Trên AWS, kiểm tra JWT, trạng thái API, kết quả trên RDS và nhật ký Lambda theo [kịch bản tuần 4](../reports/week-04.md#kịch-bản-trình-diễn).
