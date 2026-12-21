# Minh chứng thực hiện tuần 3

## Build AWS SAM bằng Docker

- Lambda Runtime: Python 3.13
- Kiến trúc: x86_64
- Script: [infra/build.ps1](../../infra/build.ps1)
- Build Artifacts: `.aws-sam/build/`
- Built Template: `.aws-sam/build/template.yaml`
- Kết quả: `Build Succeeded`
- Commit minh chứng: [`442821f`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/442821fbc245fdcf2bc444c3bc4ba5151f072704)

### Mục đích sử dụng

Đóng gói mã nguồn backend và các thư viện Python trong container Linux để triển khai lên AWS Lambda.

### Minh chứng

#### Kết quả build AWS SAM

![Build AWS SAM bằng Docker](aws/00-sam-build-success.png)

---

## Kiểm tra cấu trúc và dữ liệu Amazon RDS MySQL

- Region: us-east-1
- DB Instance Identifier: `sdms-mysql-db`
- Database: `dormitory_management`
- Công cụ: AWS CloudShell trong VPC
- Commit minh chứng: [`20c80bc`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/20c80bcdc775c2133e1197d5056bc0416d595abc)

### Mục đích sử dụng

Đối chiếu cơ sở dữ liệu trên RDS với [schema của dự án](../../database/sdms_schema.sql) trước khi triển khai các API quản lý cơ sở vật chất và lưu trú.

### Minh chứng

#### Cấu trúc cơ sở dữ liệu và cột token_version

![Kiểm tra 17 bảng và cột token_version](aws/01-rds-schema-verification.png)

#### Dữ liệu nghiệp vụ và tình trạng phòng

![Dữ liệu và số chỗ trống theo phòng](aws/02-rds-data-verification.png)

### Kết quả kiểm tra

- Cơ sở dữ liệu có 17 bảng và một view `v_room_availability`.
- Bốn bảng phục vụ quản lý giường và điện nước gồm `beds`, `utility_rates`, `utility_readings` và `utility_allocations`.
- Cột `users.token_version` có kiểu `BIGINT UNSIGNED`, không cho phép giá trị NULL và có giá trị mặc định bằng 0.
- View trả về số chỗ đã sử dụng, số chỗ đã giữ và số chỗ còn trống theo từng phòng.

---

## Triển khai backend bằng AWS SAM và AWS CloudFormation

- Region: us-east-1
- Stack Name: `sdms-dev`
- API Gateway Stage: `dev`
- SAM Template: [infra/template.yaml](../../infra/template.yaml)
- Stack Status: `UPDATE_COMPLETE`
- Commit minh chứng: [`fc9b36b`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/fc9b36b7733b9c4cf4d895f3c26e688c6e5b3919)

### Mục đích sử dụng

Cập nhật stack tuần 2 để triển khai các API Facilities và Management trên cùng API Gateway của SDMS.

### Thông tin cấu hình

| Lambda Function | Chức năng | Thay đổi |
|---|---|---|
| HealthFunction | Kiểm tra kết nối cơ sở dữ liệu | Cập nhật |
| BuildingFunction | Quản lý tòa nhà | Cập nhật |
| RoomFunction | Quản lý phòng và loại phòng | Tạo mới |
| BedFunction | Quản lý giường | Tạo mới |
| UtilityFunction | Quản lý điện nước | Tạo mới |
| MaintenanceFunction | Quản lý yêu cầu bảo trì | Tạo mới |
| ManagementFunction | Xác thực, tài khoản, sinh viên, đăng ký, hợp đồng và hóa đơn | Tạo mới |

### Minh chứng

#### Trạng thái CloudFormation sau khi cập nhật

![Stack sdms-dev ở trạng thái UPDATE_COMPLETE](aws/03-sam-stack-deployed.png)

#### Danh sách Lambda Functions

![Các hàm Lambda của SDMS](aws/04-lambda-functions.png)

### Kết quả kiểm tra

- CloudFormation cập nhật thành công stack `sdms-dev`.
- Stack quản lý 7 hàm Lambda. Hàm `sdms-db-init` trong ảnh phục vụ khởi tạo cơ sở dữ liệu và được quản lý riêng.

---

## Kiểm thử kết nối API Gateway, Lambda và Amazon RDS MySQL

- Region: us-east-1
- Công cụ: Postman
- Endpoint: `GET /dev/health`
- Commit minh chứng: [`a6ca521`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/a6ca521caede4d231fea47793cbc31990eb25421)

### Mục đích sử dụng

Kiểm tra khả năng tiếp nhận yêu cầu qua API Gateway và kết nối đến MySQL từ [Health Lambda](../../backend/handlers/health.py).

### Minh chứng

#### Kết quả gọi API Health trên AWS

![API Health trả về UP và CONNECTED](aws/05-api-rds-health.png)

### Kết quả kiểm tra

- API Gateway trả về HTTP `200 OK`.
- Backend phiên bản `0.1.0` trả về `status = UP` và `database = CONNECTED`.

---

## Kiểm thử API Facilities bằng Postman

- Môi trường: `dev`
- Phương thức: GET
- Xác thực: Bearer Token
- Commit minh chứng: [`a6ca521`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/a6ca521caede4d231fea47793cbc31990eb25421)

### Mục đích sử dụng

Kiểm tra dữ liệu trả về từ các API quản lý tòa nhà, giường, loại phòng và yêu cầu bảo trì.

### Minh chứng

#### Danh sách tòa nhà

![Danh sách tòa nhà A và B](aws/06-facilities-rooms.png)

#### Danh sách giường

![Danh sách giường và trạng thái sử dụng](aws/07-facilities-beds.png)

#### Danh sách loại phòng

![Danh sách loại phòng](aws/08-facilities-room-types.png)

#### Danh sách yêu cầu bảo trì

![Danh sách yêu cầu bảo trì](aws/09-facilities-maintenance-requests.png)

### Kết quả kiểm tra

| Endpoint | HTTP Status | Dữ liệu ghi nhận |
|---|---|---|
| `GET /buildings` | 200 OK | Tòa A và Tòa B có trạng thái `ACTIVE` |
| `GET /beds` | 200 OK | Mã phòng, số giường và trạng thái sử dụng giường |
| `GET /room-types` | 200 OK | Tên loại phòng, sức chứa và giá mặc định theo tháng |
| `GET /maintenance-requests` | 200 OK | Loại sự cố, mô tả, mức ưu tiên và trạng thái xử lý |

Ảnh 06 ghi nhận `GET /buildings` dù tên tệp có chữ `rooms`. Các ảnh 06–09 hiển thị biến `{{baseUrl}}` của Postman. Cần bổ sung ảnh thể hiện địa chỉ API Gateway thực tế khi kiểm thử `GET /rooms` và `GET /utility-rates`.

---

## Nội dung cần bổ sung minh chứng

- **Management và React trên AWS** — Ghi lại quá trình đăng nhập, gửi đơn, duyệt đơn, phân giường, nhận phòng và lập hóa đơn. Dùng cùng một hồ sơ sinh viên và đối chiếu mã đơn, hợp đồng, giường, hóa đơn với dữ liệu trên RDS. Chụp tab Network để xác nhận React gọi API Gateway.
- **Kiểm thử MySQL** — Chạy `test_building_api_with_mysql` và `test_concurrent_approval` trên cơ sở dữ liệu thử nghiệm riêng. Khi phòng còn một chỗ, kết quả mong đợi là một yêu cầu thành công, một yêu cầu nhận HTTP 409 và chỉ một hợp đồng được tạo.
- **Thanh toán giả lập** — Kiểm tra gửi lại cùng yêu cầu với cùng khóa idempotency, cả tuần tự và đồng thời. Đối chiếu bảng `payments` để xác nhận mỗi hóa đơn chỉ có một giao dịch thành công.
