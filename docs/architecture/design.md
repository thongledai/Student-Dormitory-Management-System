# Thiết kế hệ thống quản lý ký túc xá

## 1. Mục tiêu và phạm vi

Student Dormitory Management System (SDMS) là đồ án Cloud Computing sử dụng dữ liệu giả lập để hỗ trợ quản lý ký túc xá. Hệ thống hướng tới quản lý tòa nhà, phòng, đăng ký và hợp đồng cư trú, hóa đơn, thanh toán giả lập, yêu cầu sửa chữa và thông báo.

Tài liệu mô tả thiết kế tổng thể và ghi rõ trạng thái trong repository. Các chức năng dự kiến không đồng nghĩa đã được triển khai hoặc kiểm thử trên AWS. Không xử lý thanh toán thật trong phạm vi hiện tại.

| Thành phần | Trạng thái trong repository |
| --- | --- |
| Backend | Có health check và API quản lý tòa nhà, phòng, loại phòng, giường, điện nước và bảo trì, tổ chức theo handler, service và repository. |
| Cơ sở dữ liệu | Có schema MySQL gồm 17 bảng và một view, dữ liệu mẫu và truy vấn kiểm tra. Các bảng nghiệp vụ chưa đồng nghĩa đã có API tương ứng. |
| Hạ tầng | SAM template khai báo REST API và bảy Lambda, nhận thông tin MySQL, subnet và security group từ bên ngoài. |
| Giao diện, các nghiệp vụ còn lại | Chưa có mã triển khai trong repository; là phạm vi dự kiến. |
| Môi trường AWS | Đã ghi nhận các bước chuẩn bị trong [AWS Foundation](../aws/aws-foundation.md); chưa có minh chứng SDMS đã hoạt động trên AWS. |

## 2. Người dùng và chức năng dự kiến

Schema có ba vai trò `ADMIN`, `STAFF` và `STUDENT`. Bảng sau mô tả trách nhiệm dự kiến để định hướng phát triển. Nhóm `/api` đã có đăng nhập và phân quyền theo vai trò.

| Vai trò | Chức năng dự kiến |
| --- | --- |
| Quản trị viên (`ADMIN`) | Quản lý người dùng và cấu hình, theo dõi hoạt động của hệ thống. |
| Nhân viên (`STAFF`) | Quản lý tòa nhà và phòng, duyệt đăng ký, quản lý hợp đồng, hóa đơn và yêu cầu sửa chữa. |
| Sinh viên (`STUDENT`) | Xem phòng, đăng ký cư trú, xem hợp đồng và hóa đơn, thanh toán giả lập, gửi yêu cầu sửa chữa và xem thông báo của mình. |

## 3. Kiến trúc tổng thể

Sơ đồ sau thể hiện đường đi của các API được khai báo trong SAM template. Ngoài nhóm `/api`, client cần ký yêu cầu bằng SigV4. Hiện giao diện người dùng chưa được triển khai. Cơ sở dữ liệu và mạng được chuẩn bị riêng.

```mermaid
flowchart LR
    Client[Client] -->|HTTPS| API[API Gateway REST API]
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

- API Gateway dùng endpoint Regional, stage theo tham số `Environment` và authorizer mặc định `AWS_IAM`.
- Lambda chạy Python 3.13; template cấu hình 256 MB bộ nhớ, timeout 30 giây và VPC thông qua subnet và security group được truyền vào.
- RDS/MySQL cần có đường mạng và security group cho phép Lambda kết nối. Template không tạo VPC, subnet, security group hay RDS.
- S3 để lưu ảnh sửa chữa và SNS để gửi thông báo là hướng mở rộng; template và backend hiện chưa triển khai tích hợp này.

Chi tiết tài nguyên và tham số nằm tại [SAM template](../../infra/template.yaml) và [AWS Foundation](../aws/aws-foundation.md).

## 4. Thiết kế backend

Backend tách trách nhiệm theo các tầng:

| Tầng | Trách nhiệm | Hiện có |
| --- | --- | --- |
| Handler | Nhận sự kiện API Gateway, đọc đầu vào, gọi service và chuyển kết quả hoặc lỗi thành HTTP response. | `backend/handlers/building.py`, `backend/handlers/health.py`, `backend/handlers/facilities.py` |
| Service | Kiểm tra dữ liệu, áp dụng quy tắc nghiệp vụ và chuyển lỗi toàn vẹn dữ liệu thành lỗi nghiệp vụ. | `backend/services/building_service.py`, `facility_service.py`, `utility_service.py` |
| Repository | Thực hiện truy vấn có tham số, quản lý commit/rollback và đóng kết nối. | `backend/repositories/building_repository.py`, `facility_repository.py` |
| Configuration | Đọc cấu hình và tạo kết nối MySQL qua PyMySQL. | `backend/config/settings.py`, `backend/config/database.py` |

Luồng tòa nhà: API Gateway → handler → service → repository → MySQL; kết quả đi ngược lại qua handler. Handler kiểm tra ID và JSON, service kiểm tra các trường và repository dùng truy vấn tham số hóa. Với thao tác ghi, repository commit khi thành công và rollback khi có lỗi.

Health handler kiểm tra MySQL bằng `SELECT 1`: trả HTTP 200 khi kết nối thành công, HTTP 503 khi thất bại. Kiểm tra này không xác nhận mọi bảng hay nghiệp vụ đang hoạt động.

### API đã có trong mã

| Phương thức | Đường dẫn | Chức năng |
| --- | --- | --- |
| GET | `/health` | Kiểm tra kết nối cơ sở dữ liệu. |
| GET, POST | `/buildings` | Liệt kê hoặc tạo tòa nhà. |
| GET, PUT, PATCH, DELETE | `/buildings/{id}` | Xem, thay thế, cập nhật một phần hoặc xóa tòa nhà. |

API tòa nhà trả `400` khi dữ liệu không hợp lệ, `404` khi không tìm thấy, `409` khi trùng mã hoặc bị ràng buộc tham chiếu và `500` khi có lỗi máy chủ. Chi tiết trường dữ liệu, mã phản hồi và ví dụ tại [building-api.md](building-api.md). Xem [API phòng, giường, điện nước và bảo trì](facilities-api.md) để tra cứu các đường dẫn và dữ liệu mẫu. Xem [API JWT, cư trú và hóa đơn](../management-api.md). Thanh toán chưa được triển khai.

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

## 6. Luồng nghiệp vụ dự kiến

Các luồng dưới đây định hướng thiết kế, hiện chưa có handler hoặc service tương ứng:

1. **Đăng ký cư trú:** sinh viên chọn phòng và khoảng thời gian; tạo đăng ký chờ duyệt. Nhân viên duyệt hoặc từ chối; khi duyệt cần kiểm tra tình trạng phòng, sức chứa và tạo hợp đồng trong cùng transaction. Các trạng thái và ràng buộc cuối cùng cần được xác định trước khi triển khai.
2. **Hóa đơn và thanh toán:** tạo hóa đơn theo hợp đồng và tháng; sinh viên gửi yêu cầu thanh toán giả lập. Dùng `idempotency_key` để nhận biết yêu cầu lặp và cập nhật thanh toán cùng trạng thái hóa đơn nhất quán trong transaction.
3. **Sửa chữa:** sinh viên gửi yêu cầu gắn với hợp đồng; nhân viên tiếp nhận và cập nhật tiến độ. Nếu hỗ trợ ảnh, lưu đối tượng vào S3 và metadata trong `documents`, xử lý rõ trường hợp tải tệp hoặc ghi metadata thất bại.
4. **Thông báo:** lưu nội dung và người nhận trong `notifications`; tích hợp SNS là hướng dự kiến, cần xác định kênh nhận, quyền và cách xử lý gửi thất bại.

## 7. Bảo mật, vận hành và giới hạn

- `AWS_IAM` kiểm soát quyền gọi API Gateway hiện tại, không tự thực hiện đăng nhập sinh viên hoặc phân quyền nghiệp vụ theo `ADMIN`, `STAFF`, `STUDENT`. Cần thiết kế xác thực người dùng, kiểm tra quyền theo vai trò và quyền sở hữu dữ liệu trước khi mở rộng API.
- Dùng quyền IAM và tài khoản MySQL tối thiểu; kiểm tra việc sử dụng `LabRole` theo quy định Learner Lab. Template hiện chưa chỉ định `LabRole` cho Lambda, vì vậy cần xác nhận cách cấp role và quyền triển khai trước khi deploy.
- Giữ RDS trong mạng riêng, chỉ cho phép kết nối MySQL cần thiết từ security group Lambda. Giá trị `DBPassword` trong template có `NoEcho` nhưng vẫn được truyền vào biến môi trường Lambda; không đưa bí mật vào repository hoặc log và cần xem xét Secrets Manager khi mở rộng.
- Theo dõi lỗi và log Lambda qua CloudWatch khi triển khai; không ghi mật khẩu, token hoặc dữ liệu cá nhân nhạy cảm vào log. Chưa có cấu hình alarm trong template hiện tại.
- Kết nối MySQL hiện được mở và đóng theo thao tác repository; cần đánh giá giới hạn kết nối khi tăng số Lambda đồng thời. Chưa có chỉ tiêu hiệu năng hay khả dụng được kiểm chứng.
- Kiểm tra ngân sách và thời hạn Learner Lab; quản lý vòng đời tài nguyên và dữ liệu theo yêu cầu của lab.

## 8. Kiểm thử và các bước tiếp theo

- Chạy unit test với `python -m pytest -q -p no:cacheprovider`. Unit test dùng mock không thay thế kiểm thử MySQL thực tế.
- Integration test tòa nhà được bật riêng bằng `RUN_MYSQL_INTEGRATION=1`; test tạo và xóa dữ liệu trên MySQL đã cấu hình, vì vậy chỉ chạy trên cơ sở dữ liệu phát triển. Xem [README](../../README.md) để thiết lập.
- Khi phát triển nghiệp vụ, bổ sung kiểm thử ràng buộc, giao dịch đồng thời, phân quyền, yêu cầu lặp và lỗi tích hợp tương ứng. Khi triển khai, kiểm tra stack, log, API có ký IAM và kết nối MySQL; build SAM thành công chưa chứng minh hệ thống chạy trên AWS.
- Ưu tiên hoàn thiện xác thực và phân quyền, các API nghiệp vụ, xử lý giao dịch và tích hợp S3/SNS theo phạm vi trong [README](../../README.md). Tình trạng AWS và các kiểm tra còn thiếu được theo dõi tại [AWS Foundation](../aws/aws-foundation.md).
