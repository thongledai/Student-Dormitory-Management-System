# Minh chứng thực hiện tuần 2

## Thiết lập DB Subnet Group

- Region: us-east-1
- DB Subnet Group Name: sdms-db-subnet-group
- Description: DB subnet group for SDMS RDS MySQL
- VPC: sdms-vpc
- VPC CIDR: 10.0.0.0/16
- Số lượng Availability Zone: 2
- Số lượng Subnet: 2
- Status: Complete
- Network Type: IPv4
- Resource Tags: Project, Owner
- Kết quả: Tạo DB Subnet Group thành công

### Mục đích sử dụng

- Chuẩn bị hạ tầng mạng cho Amazon RDS MySQL.
- Tái sử dụng Private Subnet đã tạo trong tuần 1.
- Đáp ứng yêu cầu về Availability Zone của Amazon RDS.
- Hỗ trợ triển khai cơ sở dữ liệu trong mạng riêng.

### Thông tin cấu hình

| Subnet Name | Availability Zone | IPv4 CIDR |
|---|---|---|
| sdms-private-subnet-1 | us-east-1a | 10.0.1.0/24 |
| sdms-private-subnet-2 | us-east-1b | 10.0.2.0/24 |

### Minh chứng

#### Danh sách DB Subnet Group

![DB Subnet Group List](aws/db_subnet_group/aws-db-subnet-group-list.png)

#### Thông tin chi tiết DB Subnet Group

![DB Subnet Group Details](aws/db_subnet_group/aws-db-subnet-group-detail.png)


### Kết quả kiểm tra

- DB Subnet Group thuộc VPC của dự án.
- Hai Private Subnet thuộc hai Availability Zone khác nhau.
- DB Subnet Group có trạng thái Complete.
- Các Subnet có trạng thái Active.
- Đã kiểm tra cấu hình thông qua AWS Management Console.
- Chưa khởi tạo Amazon RDS MySQL Instance.

---

## Khởi tạo Amazon RDS MySQL

- Region: us-east-1
- DB Instance Identifier: sdms-mysql-db
- Database Engine: MySQL
- Deployment: Single-AZ
- DB Instance Class: db.t3.micro
- Storage Type: gp3
- Allocated Storage: 20 GiB
- VPC: sdms-vpc
- DB Subnet Group: sdms-db-subnet-group
- Security Group: sdms-rds-sg
- Public Access: No
- Database Port: 3306
- Initial Database Name: dormitory_management
- Encryption: Enabled
- Resource Tags: Project, Owner
- Status: Available
- Kết quả: Khởi tạo Amazon RDS MySQL thành công

### Mục đích sử dụng

- Triển khai cơ sở dữ liệu quản lý ký túc xá trên AWS.
- Tái sử dụng hạ tầng mạng đã tạo trong tuần 1.
- Bảo mật cơ sở dữ liệu trong Private Subnet.
- Cho phép AWS Lambda kết nối MySQL thông qua TCP 3306.
- Chuẩn bị triển khai Database Schema và Seed Data.

### Minh chứng

#### Danh sách RDS Database

![RDS Database List](aws/rds/aws-rds-list.png)

#### Cấu hình RDS MySQL

![RDS Configuration](aws/rds/aws-rds-configuration.png)

#### Cấu hình kết nối

![RDS Connectivity](aws/rds/aws-rds-connectivity.png)

#### Resource Tags

![RDS Tags](aws/rds/aws-rds-tag.png)

### Kết quả kiểm tra

- RDS MySQL có trạng thái Available.
- Sử dụng đúng VPC và DB Subnet Group của dự án.
- Không cho phép truy cập công khai.
- Đã sử dụng Security Group dành riêng cho RDS.
- Chưa import Database Schema và Seed Data.
- Chưa kiểm thử kết nối từ AWS Lambda đến RDS.

---

## Chuẩn bị backend với AWS SAM

Tuần 2 đã kiểm tra môi trường lab, rà soát IAM role và đóng gói hai hàm Lambda theo [hướng dẫn trong thư mục infra](../../infra/README.md).

### Kiểm tra môi trường và IAM

| Minh chứng | Kết quả quan sát |
|---|---|
| [01. Môi trường Docker](aws/sam/01-sam-environment-check.png) | Docker Client 29.6.1 sử dụng context `desktop-linux`. |
| [02. Danh tính AWS STS](aws/sam/02-aws-sts-identity.png) | Profile `default` sử dụng phiên làm việc của role `voclabs`. |
| [03. Trust policy của LabRole](aws/sam/03-iam-lab-role.png) | Danh sách dịch vụ được phép sử dụng role có `lambda.amazonaws.com`. |
| [04. Managed policy của LabRole](aws/sam/04-iam-attached-policies.png) | Có 7 policy được gắn vào role. |
| [05. Inline policy của LabRole](aws/sam/05-iam-inline-policies.png) | AWS CLI trả về danh sách rỗng. |

### Build hai hàm Lambda

Chạy `.\infra\build.ps1` từ thư mục gốc. SAM báo `Build Succeeded` sau khi đóng gói `HealthFunction` và `BuildingFunction` trong container Python 3.13 (`x86_64`). Template đầu ra nằm tại `.aws-sam/build/template.yaml`.

![Kết quả build hai hàm Lambda bằng AWS SAM](aws/sam/06-sam-build.png)

### Kiểm tra template

Lệnh `sam validate --lint` xác nhận `infra/template.yaml` hợp lệ với region `us-east-1` và profile `default`.

![Kết quả kiểm tra template bằng SAM CLI](aws/sam/07-sam-validate.png)

Các minh chứng trên xác nhận bước build và kiểm tra template. Chưa có minh chứng triển khai stack, gọi API hoặc kiểm tra kết nối từ Lambda đến RDS.


---

## Kiểm thử backend trên môi trường local

- Môi trường: Windows, Python 3.13.14
- Cơ sở dữ liệu: MySQL, schema `dormitory_management`
- Địa chỉ API: `http://127.0.0.1:3000`
- Công cụ kiểm thử: Postman và pytest 9.2.0
- Phương thức xác thực: Bearer JWT
- Vai trò sử dụng trong Postman: `ADMIN` và `STUDENT`

### Mục đích sử dụng

- Kiểm tra kết nối MySQL, xác thực JWT và quyền truy cập của từng vai trò.
- Theo dõi một sinh viên từ lúc tạo tài khoản đến khi đăng ký lưu trú, nhận phòng và phát sinh hóa đơn.
- Kiểm tra cách hệ thống xử lý yêu cầu thiếu JWT, truy cập vượt quyền, đăng ký trùng và đăng nhập bằng tài khoản bị khóa.

### Minh chứng

Các đường dẫn API trong bảng được tính từ địa chỉ local ở trên. Cột bên phải nêu tiêu chí đối chiếu với phản hồi trong từng ảnh.

#### Kiểm tra kết nối và xác thực JWT

| Minh chứng | Kết quả cần đối chiếu |
|---|---|
| [01. Kiểm tra trạng thái backend](backend/01-health-check.png) | `GET /health` trả về `200 OK` với `status = UP` và `database = CONNECTED`. |
| [02. Đăng nhập quản trị viên](backend/02-jwt-login.png) | `POST /api/auth/login` trả về `200 OK`, loại token `Bearer` và thời hạn 900 giây. |
| [03. Xem tài khoản hiện tại](backend/03-current-user.png) | `GET /api/auth/me` trả về `200 OK` với vai trò `ADMIN` và trạng thái `ACTIVE`. |

#### Truy vấn dữ liệu và kiểm tra yêu cầu thiếu JWT

| Minh chứng | Kết quả cần đối chiếu |
|---|---|
| [04. Danh sách tài khoản](backend/04-get-users.png) | `GET /api/users` trả về `200 OK`. Mỗi tài khoản có vai trò và trạng thái, không chứa `password_hash`. |
| [05. Danh sách sinh viên](backend/05-get-students.png) | `GET /api/students` trả về `200 OK` cùng mã sinh viên và thông tin hồ sơ. |
| [06. Danh sách đăng ký lưu trú](backend/06-get-registrations.png) | `GET /api/registrations` trả về `200 OK` cùng phòng đăng ký, thời gian lưu trú và trạng thái xét duyệt. |
| [07. Danh sách hợp đồng](backend/07-get-contracts.png) | `GET /api/contracts` trả về `200 OK` cùng mã hợp đồng, sinh viên, phòng và trạng thái hợp đồng. |
| [08. Danh sách hóa đơn](backend/08-get-invoices.png) | `GET /api/invoices` trả về `200 OK` cùng kỳ lập hóa đơn, tổng tiền và trạng thái thanh toán. |
| [09. Truy cập khi thiếu JWT](backend/09-unauthorized-access.png) | Khi không gửi JWT, `GET /api/auth/me` trả về `401 Unauthorized` và thông báo `Authentication required`. |

#### Kiểm thử tự động bằng pytest

Chạy `python -m pytest tests/ -v` từ thư mục gốc của dự án. Trong 38 trường hợp kiểm thử, 36 trường hợp đạt, 2 trường hợp được bỏ qua và không có trường hợp thất bại.

![10. Kết quả kiểm thử backend bằng pytest](backend/10-pytest-results.png)

Hai trường hợp được bỏ qua trong lần chạy này gồm `test_building_api_with_mysql` (kiểm thử tích hợp quản lý tòa nhà với MySQL) và `test_concurrent_approval` (hai yêu cầu duyệt đồng thời khi phòng chỉ còn một chỗ).

#### Quản lý tài khoản, hồ sơ sinh viên và phân quyền

| Minh chứng | Kết quả cần đối chiếu |
|---|---|
| [11. Tạo tài khoản sinh viên](backend/11-create-user.png) | Quản trị viên gửi `POST /api/users`. API trả về `201 Created` với vai trò `STUDENT` và trạng thái `ACTIVE`. |
| [12. Cập nhật tài khoản](backend/12-update-user.png) | `PATCH /api/users/{id}` trả về `200 OK` với họ tên và số điện thoại đã cập nhật. |
| [13. Tạo hồ sơ sinh viên](backend/13-create-student.png) | `POST /api/students` trả về `201 Created`. Trường `user_id` trùng với ID tài khoản tạo ở bước 11. |
| [14. Đăng nhập sinh viên](backend/14-student-login.png) | `POST /api/auth/login` trả về `200 OK` và cấp JWT cho tài khoản sinh viên vừa tạo. |
| [15. Kiểm tra giới hạn quyền sinh viên](backend/15-forbidden-access.png) | Khi dùng JWT của sinh viên, `GET /api/users` trả về `403 Forbidden` và thông báo `Admin only`. |

#### Đăng ký lưu trú và quản lý hợp đồng

| Minh chứng | Kết quả cần đối chiếu |
|---|---|
| [16. Đăng ký lưu trú](backend/16-create-registration.png) | Sinh viên gửi `POST /api/registrations`. API trả về `201 Created` với trạng thái `PENDING`. |
| [17. Duyệt đơn đăng ký](backend/17-approve-registration.png) | Quản trị viên gửi `PATCH /api/registrations/{id}`. API trả về `200 OK`, trạng thái `APPROVED` và thông tin người duyệt. |
| [18. Kiểm tra hợp đồng được tạo tự động](backend/18-reserved-contract.png) | `GET /api/contracts` trả về `200 OK`. Hợp đồng có trạng thái `RESERVED` và `registration_id` trùng với ID đơn vừa duyệt. |
| [19. Xác nhận nhận phòng](backend/19-activate-contract.png) | `PATCH /api/contracts/{id}` trả về `200 OK`. Hợp đồng chuyển từ `RESERVED` sang `ACTIVE` và ghi nhận thời điểm `check_in_at`. |

#### Quản lý hóa đơn

| Minh chứng | Kết quả cần đối chiếu |
|---|---|
| [20. Tạo hóa đơn](backend/20-create-invoice.png) | `POST /api/invoices` trả về `201 Created` với trạng thái `UNPAID`. Tổng tiền bằng tiền phòng cộng 65.000 đồng tiền điện và 35.000 đồng tiền nước. |
| [21. Cập nhật hóa đơn](backend/21-update-invoice.png) | `PATCH /api/invoices/{id}` trả về `200 OK`. Khi `other_fee` tăng từ 0 lên 20.000 đồng, `total_amount` tăng đúng 20.000 đồng. |

#### Kiểm tra đăng ký trùng và khóa tài khoản

| Minh chứng | Kết quả cần đối chiếu |
|---|---|
| [22. Đăng ký khi đã có hợp đồng](backend/22-duplicate-registration.png) | Sinh viên đã có hợp đồng `ACTIVE` gửi lại `POST /api/registrations`. API trả về `409 Conflict` và thông báo `Existing contract`. |
| [23. Khóa tài khoản sinh viên](backend/23-lock-account.png) | Quản trị viên gửi `PATCH /api/users/{id}`. API trả về `200 OK` với trạng thái tài khoản `LOCKED`. |
| [24. Đăng nhập sau khi bị khóa](backend/24-locked-account-login.png) | Cùng tài khoản đã đăng nhập ở bước 14 gửi lại `POST /api/auth/login`. API trả về `401 Unauthorized`, thông báo `Login failed` và không cấp JWT. |

### Kết quả kiểm tra

- Backend phản hồi `200 OK` tại `/health` và xác nhận kết nối MySQL thành công.
- Bộ kiểm thử tự động ghi nhận `36 passed, 2 skipped`. Các bài kiểm thử nghiệp vụ trong `test_management.py` sử dụng SQLite trong bộ nhớ ở lần chạy này.
- Các mã `401`, `403` và `409` ở bước 09, 15, 22 và 24 là phản hồi mong đợi khi hệ thống từ chối yêu cầu.
- Phạm vi minh chứng là môi trường local. Việc gọi API Gateway và kiểm tra kết nối từ Lambda đến RDS cần được xác minh riêng trên AWS.

