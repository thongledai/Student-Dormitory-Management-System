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

- API Gateway: `https://9gzwubhwbj.execute-api.us-east-1.amazonaws.com/dev`
- Xác thực: Bearer Token
- Commit minh chứng: [`443d17a`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/443d17a4ef4aa6a5d580062cafd69d5dd6a901b5) (ảnh 10–11) và [`f14b149`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/f14b149f871c6bd0a649462f100c183bdd03ea80) (cập nhật ảnh 06–09).

### Mục đích sử dụng

Kiểm tra dữ liệu phòng, giường, loại phòng, tòa nhà, yêu cầu bảo trì và đơn giá điện nước trên môi trường `dev`.

### Minh chứng

#### Danh sách tòa nhà

![Danh sách tòa nhà](aws/06-facilities-buildings.png)

#### Danh sách giường và trạng thái sử dụng

![Danh sách giường và trạng thái sử dụng](aws/07-facilities-beds.png)

#### Danh sách loại phòng

![Danh sách loại phòng](aws/08-facilities-room-types.png)

#### Danh sách yêu cầu bảo trì

![Danh sách yêu cầu bảo trì](aws/09-facilities-maintenance-requests.png)

#### Danh sách phòng và số chỗ trống

![Danh sách phòng và số chỗ trống](aws/10-facilities-rooms.png)

#### Danh sách đơn giá điện nước

![Danh sách đơn giá điện nước](aws/11-facilities-utility-rates.png)

### Kết quả kiểm tra

| Endpoint | HTTP Status | Dữ liệu ghi nhận |
|---|---|---|
| `GET /buildings` | 200 OK | Tòa A và Tòa B có trạng thái `ACTIVE` |
| `GET /beds` | 200 OK | Mã phòng, số giường và trạng thái sử dụng |
| `GET /room-types` | 200 OK | Tên loại phòng, sức chứa và giá mặc định theo tháng |
| `GET /maintenance-requests` | 200 OK | Loại sự cố, mô tả, mức ưu tiên và trạng thái xử lý |
| `GET /rooms` | 200 OK | Số phòng, sức chứa, giá thuê và số chỗ còn trống |
| `GET /utility-rates` | 200 OK | API trả về danh sách rỗng `[]`. Chưa có dữ liệu để đối chiếu mức giá. |

---

## Kiểm thử API Management và xác thực JWT bằng Postman

- Region: us-east-1
- API Gateway Stage: `dev`
- Commit minh chứng: [`f14b149`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/f14b149f871c6bd0a649462f100c183bdd03ea80) (ảnh 12–18)

### Mục đích sử dụng

Kiểm tra các API tra cứu dữ liệu quản lý và đối chiếu phản hồi của cùng một endpoint khi có và khi thiếu JWT.

### Minh chứng

#### Thống kê trên Dashboard

![Thống kê trên Dashboard](aws/12-management-dashboard.png)

#### Danh sách tài khoản

![Danh sách tài khoản](aws/13-management-users.png)

#### Danh sách sinh viên

![Danh sách sinh viên](aws/14-management-students.png)

#### Danh sách đơn đăng ký lưu trú

![Danh sách đơn đăng ký lưu trú](aws/15-management-registrations.png)

#### Danh sách hợp đồng

![Danh sách hợp đồng](aws/16-management-contracts.png)

#### Danh sách hóa đơn

![Danh sách hóa đơn](aws/17-management-invoices.png)

#### Truy cập danh sách tài khoản khi thiếu JWT

![Truy cập danh sách tài khoản khi thiếu JWT](aws/18-management-unauthorized.png)

### Kết quả kiểm tra

| Endpoint | HTTP Status | Dữ liệu ghi nhận |
|---|---|---|
| `GET /api/dashboard` | 200 OK | Thống kê 5 phòng với tổng sức chứa 22 chỗ. Ảnh 12 hiển thị biến `{{baseUrl}}` của Postman. |
| `GET /api/users` | 200 OK | Danh sách tài khoản, vai trò và trạng thái |
| `GET /api/students` | 200 OK | Mã sinh viên, thông tin hồ sơ và tình trạng lưu trú |
| `GET /api/registrations` | 200 OK | Có đơn ở các trạng thái `PENDING`, `REJECTED` và `CANCELLED` |
| `GET /api/contracts` | 200 OK | Hợp đồng `ACTIVE` và `RESERVED` có mã phòng và mã giường |
| `GET /api/invoices` | 200 OK | Hóa đơn `INV-DEMO-5` có tổng tiền 420.000 đồng và trạng thái `UNPAID` |
| `GET /api/users` khi thiếu JWT | 401 Unauthorized | API từ chối yêu cầu và trả về `Authentication required` |

Một số ảnh hiển thị `Test Results 2/3` và cảnh báo kiểm tra `access_token`. Các bảng trên ghi nhận mã HTTP và nội dung phản hồi. Cần giới hạn kiểm tra cấp token ở request đăng nhập và kiểm tra cấu trúc dữ liệu riêng cho từng request GET.

---

## Cấu hình React gọi API Gateway

- Mã nguồn: [frontend/src/api.js](../../frontend/src/api.js)
- Commit: [`63bfbde`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/63bfbdecbdf14334bb72ca405dc2d64f095d23ba)

Với `VITE_API_BASE_URL` là URL của stage `dev`, React dùng chung JWT và cách xử lý lỗi cho hai nhóm API.

| Nhóm | Cách gọi | Đường dẫn trên API Gateway |
|---|---|---|
| Management | `request("dashboard")` | `/dev/api/dashboard` |
| Facilities | `facilitiesRequest("rooms")` | `/dev/rooms` |

---

## Kiểm thử React kết nối API Gateway sau khi đăng nhập

- Giao diện: React chạy tại `http://localhost:5173`
- Backend: API Gateway, stage `dev`, Region `us-east-1`
- Commit mã nguồn: [`63bfbde`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/63bfbdecbdf14334bb72ca405dc2d64f095d23ba)
- Commit minh chứng: [`2825ba1`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/2825ba1882e959b6eb8ce5a81f713ab1ed246d7d) (ảnh 00–01)

### Mục đích sử dụng

Xác nhận giao diện quản trị sau đăng nhập gọi được cả hai nhóm API trên AWS.

### Minh chứng

#### Tổng quan sau khi đăng nhập và phản hồi của API Management

![Tổng quan sau khi đăng nhập và phản hồi của API Management](frontend/00-react-management-api.png)

#### React lấy danh sách giường từ API Facilities

![React lấy danh sách giường từ API Facilities](frontend/01-react-facilities-api.png)

### Kết quả kiểm tra

Tab Network ghi nhận `GET /dev/api/dashboard` và `GET /dev/beds` đều trả về HTTP `200 OK`. Ảnh 00 ghi nhận phiên quản trị đã đăng nhập.

---

## Tra cứu phòng và giường trống trên React

- Vai trò: Sinh viên
- Mã nguồn: [Rooms.jsx](../../frontend/src/Rooms.jsx)
- Commit mã nguồn: [`241101f`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/241101fa353535e729b0213a1c14a63a8629c6c3)
- Commit minh chứng: [`4ccaa2c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/4ccaa2c60574d87c652b8e700aaf113410b40341) (ảnh 02–05)

### Mục đích sử dụng

Chọn phòng phù hợp theo tòa nhà, giá thuê và số chỗ còn nhận đăng ký.

### Minh chứng

#### Danh sách phòng, giá thuê và số chỗ trống

![Danh sách phòng, giá thuê và số chỗ trống](frontend/02-react-room-list.png)

#### Lọc phòng còn chỗ tại tòa A

![Lọc phòng còn chỗ tại tòa A](frontend/03-react-room-filter.png)

#### Tình trạng từng giường tại phòng 102, tòa A

![Tình trạng từng giường tại phòng 102, tòa A](frontend/04-react-bed-availability.png)

#### Tra cứu giường theo phòng tại tòa B

![Tra cứu giường theo phòng tại tòa B](frontend/05-react-room-beds-api.png)

### Kết quả kiểm tra

- Khi chọn tòa A và chỉ hiển thị phòng còn chỗ, danh sách còn phòng 102 và 103.
- Phòng 102 có giường 1 đang sử dụng và ba giường trống. Giá thuê là 500.000 đồng/tháng.
- Ảnh 05 minh họa một lượt tra cứu khác tại tòa B.

---

## Sinh viên gửi đơn đăng ký lưu trú

- Mã nguồn: [Residence.jsx](../../frontend/src/Residence.jsx)
- Commit mã nguồn: [`6c035c3`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/6c035c3969e129c6bc7c2795027b02de2bf83c70)
- Commit minh chứng: [`14b3812`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/14b38129f621e36ef5124759e49a8805a4916381) (ảnh 06–08)

### Mục đích sử dụng

Kiểm tra việc gửi đơn từ phòng đã chọn và theo dõi trạng thái trước khi quản trị viên xét duyệt.

### Minh chứng

#### Thông tin đăng ký lưu trú tại phòng 102, tòa A

![Thông tin đăng ký lưu trú tại phòng 102, tòa A](frontend/06-react-registration-form.png)

#### Thông báo gửi đơn thành công

![Thông báo gửi đơn thành công](frontend/07-react-registration-success.png)

#### Đơn #11 đang chờ duyệt trong tài khoản sinh viên

![Đơn #11 đang chờ duyệt trong tài khoản sinh viên](frontend/08-react-registration-pending.png)

### Kết quả kiểm tra

Sinh viên đăng ký phòng 102, tòa A, từ ngày 28/12/2026 đến 23/06/2027. Sau khi gửi thành công, đơn **#11** xuất hiện ở trạng thái **Chờ duyệt**. Sinh viên có thể hủy đơn trong thời gian chờ duyệt.

---

## Duyệt đơn, phân giường và xác nhận nhận phòng

- Vai trò: Quản trị viên
- Mã nguồn: [Review.jsx](../../frontend/src/Review.jsx) và [residence_service.py](../../backend/services/residence_service.py)
- Commit mã nguồn giao diện: [`47ca5aa`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/47ca5aad6e8b36f5a88d1630297b643d9542caed)
- Commit minh chứng: [`14b3812`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/14b38129f621e36ef5124759e49a8805a4916381) (ảnh 09–12)

### Mục đích sử dụng

Đối chiếu đơn của sinh viên với kết quả phân giường và hợp đồng do hệ thống tạo khi quản trị viên duyệt đơn.

### Minh chứng

#### Danh sách đơn chờ duyệt của quản trị viên

![Danh sách đơn chờ duyệt của quản trị viên](frontend/09-react-admin-registration-list.png)

#### Đơn #11 đã duyệt và giường 2 được giữ chỗ

![Đơn #11 đã duyệt và giường 2 được giữ chỗ](frontend/10-react-registration-approval.png)

#### Hợp đồng #7 sau khi phân giường trong danh sách đơn

![Hợp đồng #7 sau khi phân giường trong danh sách đơn](frontend/11-react-bed-assignment-contract.png)

#### Hợp đồng #7 chuyển sang trạng thái đang lưu trú

![Hợp đồng #7 chuyển sang trạng thái đang lưu trú](frontend/12-react-contract-check-in.png)

### Kết quả kiểm tra

| Bước | Kết quả trên React |
|---|---|
| Tiếp nhận | Đơn #11 xuất hiện trong danh sách chờ duyệt của quản trị viên |
| Duyệt đơn | Đơn chuyển sang **Đã duyệt**. Hệ thống phân giường 2 tại phòng 102, tòa A |
| Giữ chỗ | Hợp đồng #7 hiển thị **Đã giữ chỗ** với giá 500.000 đồng/tháng |
| Xác nhận nhận phòng | Hợp đồng #7 chuyển sang **Đang lưu trú** |

---

## Lập và đối chiếu hóa đơn trên React

- Vai trò: Quản trị viên và sinh viên
- Mã nguồn: [Billing.jsx](../../frontend/src/Billing.jsx)
- Commit mã nguồn: [`ce7830a`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ce7830abfc081b19c68d862afd3e2094dbd5286b)
- Commit minh chứng: [`14b3812`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/14b38129f621e36ef5124759e49a8805a4916381) (ảnh 13–15)

### Mục đích sử dụng

Lập hóa đơn cho hợp đồng #7, kiểm tra cảnh báo trùng tháng và đối chiếu hóa đơn giữa hai tài khoản.

### Minh chứng

#### Hóa đơn tháng 12/2026 trên giao diện quản trị

![Hóa đơn tháng 12/2026 trên giao diện quản trị](frontend/13-react-invoice-created.png)

#### Cảnh báo khi chọn lại tháng đã lập hóa đơn

![Cảnh báo khi chọn lại tháng đã lập hóa đơn](frontend/14-react-duplicate-invoice-validation.png)

#### Sinh viên xem hóa đơn của hợp đồng #7

![Sinh viên xem hóa đơn của hợp đồng #7](frontend/15-react-student-invoice.png)

### Kết quả kiểm tra

| Khoản thu tháng 12/2026 | Số tiền |
|---|---:|
| Tiền phòng | 500.000 đồng |
| Tiền điện | 50.000 đồng |
| Tiền nước | 50.000 đồng |
| Phí khác | 10.000 đồng |
| **Tổng cộng** | **610.000 đồng** |

- Ảnh 13 và 15 hiển thị cùng mã hóa đơn, hợp đồng #7, hạn thanh toán 31/12/2026 và trạng thái **Chưa thanh toán**.
- Khi quản trị viên chọn lại tháng 12/2026, giao diện cảnh báo hợp đồng đã có hóa đơn tháng này. Phần kiểm tra gửi lại yêu cầu thanh toán được theo dõi riêng.

---

## Phạm vi kiểm thử và công việc tiếp theo

- **React kết nối AWS** — Ảnh 00–05 ghi nhận kết nối và tra cứu phòng. Ảnh 06–15 ghi nhận luồng trên giao diện từ đơn #11 đến hợp đồng #7 và hóa đơn tháng 12/2026. Bộ ảnh không ghi riêng thao tác nhập thông tin đăng nhập hoặc phản hồi HTTP của từng thao tác ghi.
- **Kiểm thử MySQL** — [Minh chứng trên nhánh kiểm thử](https://github.com/thongledai/Student-Dormitory-Management-System/tree/18456afca33ed89b3e9443c9a1be61acbe8d8602/evidence/week-03/testing) ghi nhận hai bài kiểm thử tích hợp tòa nhà và duyệt đồng thời đều đạt.
- **Thanh toán giả lập** — Theo dõi riêng trên nhánh `feature/week-03-testing-payment`.
