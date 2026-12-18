# BÁO CÁO TIẾN ĐỘ ĐỒ ÁN – TUẦN 02

**Sinh viên thực hiện**

| Họ và tên     | Mã số sinh viên |
| ------------- | --------------- |
| Lê Châu Dưỡng | 24110189        |
| Lê Đại Thông  | 24110344        |

**Môn học:** Điện toán đám mây

**Đề tài:** Student Dormitory Management System – Hệ thống quản lý ký túc xá sinh viên trên AWS

**Thời gian báo cáo:** 14/12/2026 – 18/12/2026

**Repository:** https://github.com/thongledai/Student-Dormitory-Management-System

## 1. Mục tiêu tuần 2

- Khởi tạo Amazon RDS MySQL trong mạng riêng, tạo cấu trúc cơ sở dữ liệu và nạp dữ liệu mẫu.
- Triển khai Backend bằng AWS SAM, kiểm tra kết nối Lambda đến RDS và truy vấn dữ liệu tòa nhà qua API Gateway.
- Phát triển chức năng quản lý phòng, sinh viên và đăng ký lưu trú, đồng thời lưu minh chứng kiểm thử.

## 2. Công việc đã thực hiện

### 2.1. Thiết lập hạ tầng Amazon RDS

Nhóm tạo [DB Subnet Group](../../evidence/week-02/aws/db_subnet_group/aws-db-subnet-group-detail.png) từ hai subnet riêng tại `us-east-1a` và `us-east-1b`. Trong VPC của dự án, nhóm triển khai [RDS MySQL](../../evidence/week-02/aws/rds/aws-rds-configuration.png) theo cấu hình Single-AZ, sử dụng lớp máy `db.t3.micro` và 20 GiB lưu trữ gp3. Cơ sở dữ liệu được mã hóa và [không cho phép truy cập công khai](../../evidence/week-02/aws/rds/aws-rds-connectivity.png).

### 2.2. Khởi tạo và kiểm tra dữ liệu trên RDS

Sau khi nạp dữ liệu mẫu, nhóm [kiểm tra cơ sở dữ liệu](../../evidence/week-02/aws/database/aws-database-validation.png) vào ngày 17/12. Cả 13 bảng đều có dữ liệu, trong đó có 10 sinh viên, 2 tòa nhà, 5 phòng, 10 đơn đăng ký, 6 hợp đồng và 5 hóa đơn. Cả ba truy vấn kiểm tra tính nhất quán đều trả về 0 trường hợp sai lệch.

### 2.3. Triển khai và kiểm thử Backend trên AWS

Nhóm rà soát quyền của `LabRole`, đóng gói hai hàm `HealthFunction` và `BuildingFunction` bằng Docker, bổ sung chứng chỉ TLS cho kết nối RDS và triển khai bằng AWS SAM.

| Hạng mục                 | Kết quả ghi nhận ngày 17/12                                                                               | Minh chứng                                                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Triển khai hạ tầng       | AWS SAM triển khai stack thành công và trả về thông tin tài nguyên                                        | [Kết quả triển khai](../../evidence/week-02/aws/sam/12-sam-deploy-success.png), [đầu ra của stack](../../evidence/week-02/aws/sam/13-sam-stack-outputs.png) |
| Kiểm tra kết nối         | Hàm kiểm tra trạng thái trả về mã 200, `status = UP` và `database = CONNECTED`                            | [Phản hồi của Lambda](../../evidence/week-02/aws/sam/14-sam-health-check.png)                                                                               |
| Truy vấn qua API Gateway | `GET /buildings` trả về Tòa A và Tòa B. `GET /buildings/1` trả về Tòa A. Cả hai yêu cầu đều nhận HTTP 200 | [Kết quả kiểm thử API tòa nhà](../../evidence/week-02/aws/sam/15-sam-building-api-test.png)                                                                 |

### 2.4. Xây dựng Backend

- **Tài khoản và phân quyền.** Nhóm triển khai đăng nhập bằng JWT, kiểm tra trạng thái tài khoản và phân quyền cho quản trị viên, nhân viên và sinh viên. Nhóm cũng thống nhất cấu hình CORS cho các API.
- **Phòng và cơ sở vật chất.** Nhóm bổ sung [API quản lý loại phòng, phòng, giường, điện nước và yêu cầu bảo trì](../architecture/facilities-api.md), đồng thời liên kết chi phí điện nước với hóa đơn.
- **Cư trú và hóa đơn.** Nhóm phát triển [API quản lý hồ sơ sinh viên, đăng ký, hợp đồng và hóa đơn](../management-api.md). Khi quản trị viên duyệt đơn, hệ thống phân giường và tạo hợp đồng giữ chỗ. Khi sinh viên nhận phòng, hợp đồng chuyển sang trạng thái có hiệu lực.

### 2.5. Xây dựng giao diện

Nhóm xây dựng [giao diện React](../../frontend/README.md) cho quản trị viên và sinh viên, kết nối các màn hình với API quản lý qua JWT. Quản trị viên có thể xem sức chứa, quản lý tài khoản và hồ sơ sinh viên. Sinh viên có thể xem phòng theo hợp đồng, đọc thông báo và cập nhật thông tin cá nhân.

### 2.6. Kiểm thử nghiệp vụ trên máy cục bộ

Nhóm sử dụng Postman với Backend Python và MySQL để kiểm tra quá trình từ tạo tài khoản sinh viên đến lập hóa đơn. [Bộ minh chứng gồm 24 ảnh](../../evidence/week-02/README.md#kiểm-thử-backend-trên-môi-trường-local) ghi lại các bước kiểm thử và phản hồi của hệ thống.

| Kịch bản              | Kết quả                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Đăng ký và nhận phòng | Đơn chuyển từ `PENDING` sang `APPROVED`. Hợp đồng được tạo ở trạng thái `RESERVED` và chuyển sang `ACTIVE` khi nhận phòng. |
| Điều chỉnh hóa đơn    | Khi tăng phụ phí thêm 20.000 đồng, tổng tiền tăng đúng 20.000 đồng.                                                        |
| Kiểm soát truy cập    | API trả về 401 khi thiếu JWT hoặc đăng nhập bằng tài khoản bị khóa, 403 khi sinh viên truy cập danh sách tài khoản.        |
| Ngăn đăng ký trùng    | API trả về 409 khi sinh viên đã có hợp đồng còn hiệu lực gửi đơn mới.                                                      |

[Kết quả pytest](../../evidence/week-02/backend/10-pytest-results.png) ghi nhận **36 trường hợp đạt, 2 trường hợp bỏ qua và 0 trường hợp thất bại**. Các bài kiểm thử trong `test_management.py` sử dụng SQLite trong bộ nhớ ở lần chạy này.

### 2.7. Quản lý mã nguồn

Lịch sử Git trong tuần ghi nhận 8 Pull Request đã được hợp nhất vào mã nguồn dự án.

- Các Pull Request #14–#17 tập trung vào DB Subnet Group, RDS MySQL, dữ liệu mẫu và kiểm tra kết nối.
- Pull Request #18 bổ sung cấu hình triển khai AWS SAM và minh chứng kiểm thử trên AWS.
- Các Pull Request #19–#21 tích hợp các API nghiệp vụ, xác thực JWT và giao diện React.

## 3. Phân công công việc

### 3.1. Thành viên 1 – Lê Châu Dưỡng (duonglc0x)

**Vai trò:** Triển khai Backend trên AWS, phát triển API quản lý cơ sở vật chất và thống nhất cơ chế phân quyền.

| STT | Công việc thực hiện                                                |
| --- | ------------------------------------------------------------------ |
| 1   | Rà soát quyền của LabRole và cấu hình AWS SAM                      |
| 2   | Đóng gói Lambda bằng Docker và kiểm tra SAM template               |
| 3   | Viết script tạo và kiểm tra tài khoản ứng dụng trên RDS qua Lambda |
| 4   | Cấu hình chứng chỉ TLS cho kết nối MySQL                           |
| 5   | Triển khai Lambda và API Gateway bằng AWS SAM                      |
| 6   | Kiểm tra kết nối RDS, gọi API tòa nhà và lưu minh chứng            |
| 7   | Phát triển API quản lý tòa nhà, loại phòng, phòng và giường        |
| 8   | Xây dựng API điện nước và đồng bộ chi phí với hóa đơn              |
| 9   | Phát triển API quản lý yêu cầu bảo trì                             |
| 10  | Thống nhất xác thực JWT, phân quyền theo vai trò và cấu hình CORS  |

**Kết quả đạt được:**

- Triển khai hai hàm Lambda và xác nhận kết nối đến RDS.
- Kiểm tra thành công hai truy vấn danh sách và chi tiết tòa nhà qua API Gateway.
- Bổ sung các API quản lý cơ sở vật chất, điện nước và bảo trì, đồng thời thống nhất cách kiểm tra quyền truy cập.

### 3.2. Thành viên 2 – Lê Đại Thông (thongledai)

**Vai trò:** Thiết lập cơ sở dữ liệu trên AWS, phát triển nghiệp vụ cư trú, kiểm thử Backend và tích hợp giao diện React.

| STT | Công việc thực hiện                                                     |
| --- | ----------------------------------------------------------------------- |
| 1   | Thiết lập DB Subnet Group trên hai subnet riêng                         |
| 2   | Khởi tạo RDS MySQL và lưu minh chứng cấu hình                           |
| 3   | Nạp cấu trúc bảng và dữ liệu mẫu lên RDS                                |
| 4   | Kiểm tra số bản ghi, tính nhất quán của dữ liệu và lưu minh chứng       |
| 5   | Xây dựng chức năng đăng nhập bằng JWT và quản lý tài khoản theo vai trò |
| 6   | Phát triển API quản lý hồ sơ sinh viên                                  |
| 7   | Xây dựng luồng đăng ký, xét duyệt lưu trú và quản lý hợp đồng           |
| 8   | Phát triển API tạo và cập nhật hóa đơn                                  |
| 9   | Viết các bài kiểm thử tự động cho API quản lý                           |
| 10  | Kiểm thử bằng Postman, tổng hợp kết quả pytest và lưu minh chứng        |
| 11  | Xây dựng giao diện React cho quản trị viên và sinh viên                 |
| 12  | Kết nối giao diện với API quản lý sử dụng JWT                           |

**Kết quả đạt được:**

- Khởi tạo RDS MySQL trong mạng riêng và xác nhận có dữ liệu mẫu trong 13 bảng.
- Kiểm tra luồng từ tạo tài khoản sinh viên đến nhận phòng và lập hóa đơn trên máy cục bộ.
- Bổ sung 24 ảnh minh chứng kiểm thử Backend và kết nối giao diện React với API quản lý.

### 3.3. Tổng hợp số công việc và thời gian ước lượng

| Thành viên    | Số công việc | Thời gian ước lượng |
| ------------- | -----------: | ------------------: |
| Lê Châu Dưỡng |           10 |              12 giờ |
| Lê Đại Thông  |           12 |              13 giờ |
| **Tổng cộng** |       **22** |          **25 giờ** |

_Ước lượng tuần 2 tạm dựa trên thời gian dự kiến của tuần 1 vì chưa có nhật ký giờ làm tuần 2._

Hai thành viên phối hợp kiểm tra kết nối giữa Lambda và RDS, tích hợp các API nghiệp vụ và thống nhất cách xác thực khi giao diện gọi Backend.

## 4. Kết quả đạt được

Nhóm đã xác nhận đường truyền dữ liệu từ API Gateway qua Lambda đến RDS. Danh sách hai tòa nhà trả về từ API khớp với số lượng tòa nhà trong dữ liệu mẫu trên RDS. Trên máy cục bộ, nhóm đã kiểm tra được luồng đăng ký, duyệt đơn, nhận phòng và lập hóa đơn cho cùng một sinh viên.

## 5. Khó khăn và hạn chế

- Hai bài kiểm thử bị bỏ qua gồm kiểm thử tích hợp API tòa nhà với MySQL và kiểm thử hai yêu cầu duyệt đồng thời khi phòng chỉ còn một chỗ. Nhóm chưa xác nhận được khả năng ngăn phân chỗ vượt sức chứa trong tình huống này.
- Minh chứng AWS ngày 17/12 chỉ bao gồm kiểm tra kết nối và truy vấn tòa nhà. Các API nghiệp vụ và giao diện bổ sung ngày 18/12 chưa có minh chứng chạy xuyên suốt trên AWS.

## 6. Kế hoạch tuần 3

- Chạy lại hai bài kiểm thử còn thiếu trên MySQL, đối chiếu số giường và hợp đồng sau khi duyệt đồng thời.
- Triển khai các API mới, kiểm tra phân quyền theo vai trò và chạy thử luồng từ đăng nhập đến lập hóa đơn qua giao diện React trên môi trường AWS.
- Bổ sung thanh toán giả lập và kiểm tra việc gửi lại cùng một yêu cầu thanh toán để tránh ghi nhận hai lần.
- Tích hợp S3 để lưu ảnh bảo trì, SNS để gửi thông báo và CloudWatch để theo dõi lỗi trong phạm vi quyền của Learner Lab.
- Cập nhật tài liệu triển khai, nhật ký công việc và minh chứng theo [lộ trình dự án](../plans/roadmap.md).

## 7. Kết luận

Trong tuần 2, nhóm đã triển khai thành công phần Backend phục vụ truy vấn tòa nhà trên AWS và mở rộng các chức năng quản lý ký túc xá. Ưu tiên tuần 3 là kiểm tra việc phân giường khi nhiều đơn được duyệt cùng lúc và xác minh toàn bộ luồng cư trú trên AWS.
