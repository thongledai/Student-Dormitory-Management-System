# Student Dormitory Management System (SDMS)

Đồ án cuối kỳ môn **Điện toán đám mây** về quản lý ký túc xá sinh viên trên AWS Learner Lab. Hệ thống sử dụng dữ liệu giả lập để mô phỏng quy trình từ đăng ký chỗ ở, duyệt đơn và nhận phòng đến lập hóa đơn.

[Truy cập SDMS trên AWS Amplify](https://dev.d36u7u9egxngnr.amplifyapp.com) · [Hướng dẫn sử dụng hệ thống](docs/user-guide.md)

**Hướng dẫn theo vai trò** · [Quản trị viên (ADMIN)](docs/user-guide-admin.md) · [Nhân viên (STAFF)](docs/user-guide-staff.md) · [Sinh viên (STUDENT)](docs/user-guide-student.md)

[Chạy trên Windows](#chạy-trên-windows) · [Kiểm thử](#kiểm-thử) · [Triển khai AWS](#triển-khai-aws) · [Báo cáo tuần 1](docs/reports/week-01.md) · [Báo cáo tuần 2](docs/reports/week-02.md) · [Báo cáo tuần 3](docs/reports/week-03.md)

| Sinh viên thực hiện | MSSV     |
| ------------------- | -------- |
| Lê Châu Dưỡng       | 24110189 |
| Lê Đại Thông        | 24110344 |

## Chức năng và tiến độ

| Thành phần                                                | Phạm vi hiện tại                                                                                           |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Giao diện React](frontend/README.md)                     | Tổng quan sức chứa, quản lý tài khoản và hồ sơ sinh viên, xem thông tin phòng và thông báo cá nhân.        |
| [API quản lý](docs/management-api.md)                     | Đăng nhập bằng JWT, phân quyền `ADMIN`, `STAFF`, `STUDENT`, quản lý đăng ký lưu trú, hợp đồng và hóa đơn.  |
| [API cơ sở vật chất](docs/architecture/facilities-api.md) | Quản lý tòa nhà, loại phòng, phòng, giường, đơn giá, chỉ số điện nước, phân bổ chi phí và yêu cầu bảo trì. |
| [Hạ tầng AWS](infra/README.md)                            | Mẫu AWS SAM khai báo API Gateway và 7 hàm Lambda. RDS MySQL nằm trong mạng riêng của VPC.                  |

**Kết quả tuần 2.** Ngày 17/12/2026, nhóm [triển khai hai hàm Lambda](evidence/week-02/aws/sam/12-sam-deploy-success.png), [xác nhận kết nối RDS](evidence/week-02/aws/sam/14-sam-health-check.png) và [truy vấn thành công danh sách, chi tiết tòa nhà qua API Gateway](evidence/week-02/aws/sam/15-sam-building-api-test.png). Nhóm đã [kiểm thử nghiệp vụ cư trú và hóa đơn trên máy cục bộ](evidence/week-02/README.md#kiểm-thử-backend-trên-môi-trường-local).

**Kết quả tuần 3.** Nhóm đã triển khai 7 hàm Lambda, kiểm tra CloudWatch Logs và [đối chiếu hóa đơn trên React kết nối với AWS](evidence/week-03/README.md). [API thanh toán giả lập](docs/architecture/payment-api.md) đạt 9/9 bài kiểm thử trên MySQL cục bộ. Nhóm đã cập nhật stack và còn cần xác minh giao dịch qua API Gateway. Xem [báo cáo tuần 3](docs/reports/week-03.md) và [lộ trình](docs/plans/roadmap.md).

## Kiến trúc

- **Máy cục bộ** — React 19 và Vite chuyển yêu cầu `/api/*` đến máy chủ Python tại `127.0.0.1:3000`. Backend truy cập MySQL qua PyMySQL. Máy chủ này chỉ phục vụ `/api/*` và `GET /health`. Các đường dẫn riêng như `/buildings` và `/rooms` được khai báo trong SAM.
- **AWS** — API Gateway chuyển yêu cầu đến Lambda. Backend xử lý qua các lớp Handler → Service → Repository rồi kết nối RDS qua VPC. Xem [thiết kế hệ thống](docs/architecture/design.md) và [sơ đồ dữ liệu](docs/architecture/erd.md).

## Chạy trên Windows

Cài Git, Python 3.13, Node.js 22.12 trở lên, MySQL 8.0.16 trở lên và MySQL Workbench. Sử dụng cơ sở dữ liệu phát triển riêng vì các thao tác trên giao diện sẽ ghi vào MySQL.

### 1. Chuẩn bị môi trường Python

Nếu đã có mã nguồn, mở PowerShell tại thư mục gốc và bỏ qua hai lệnh đầu.

```powershell
git clone https://github.com/thongledai/Student-Dormitory-Management-System.git
Set-Location Student-Dormitory-Management-System
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

### 2. Khởi tạo MySQL

**Nếu đã có dữ liệu**, đọc [hướng dẫn nâng cấp](#nâng-cấp-csdl-cũ) trước khi chạy SQL. Với bản cài mới, mở MySQL Workbench bằng tài khoản có quyền tạo cơ sở dữ liệu, tạo, gọi và xóa thủ tục. Bật tùy chọn dừng khi gặp lỗi và chạy toàn bộ [sdms_schema.sql](database/sdms_schema.sql).

Tạo tài khoản ứng dụng với quyền đọc và ghi dữ liệu. Thay mật khẩu mẫu trước khi chạy.

```sql
CREATE USER 'dormitory_app'@'localhost' IDENTIFIED BY 'REPLACE_WITH_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON dormitory_management.* TO 'dormitory_app'@'localhost';
```

Để dùng dữ liệu mẫu, chạy [seed.sql](database/seed.sql) **một lần** khi cơ sở dữ liệu mới chỉ có dữ liệu vai trò. Các ID được gán cố định. Nếu xảy ra lỗi, rollback và kiểm tra trạng thái trước khi thử lại. Chạy [test_queries.sql](database/test_queries.sql) để đối chiếu sức chứa, tỷ lệ lấp đầy và hóa đơn. Các tài khoản mẫu đều bị khóa và thông tin ảnh chỉ là dữ liệu mô phỏng.

### 3. Cấu hình và tạo quản trị viên

Điền các giá trị sau vào `.env` tại thư mục gốc theo [tệp mẫu](.env.example).

| Biến                 | Giá trị cho môi trường cục bộ             |
| -------------------- | ----------------------------------------- |
| `DB_HOST`, `DB_PORT` | `localhost`, `3306`                       |
| `DB_NAME`, `DB_USER` | `dormitory_management`, `dormitory_app`   |
| `DB_PASSWORD`        | Mật khẩu MySQL đã đặt ở bước 2            |
| `JWT_SECRET`         | Chuỗi 64 ký tự hex tạo bằng lệnh bên dưới |
| `CORS_ORIGIN`        | `http://127.0.0.1:5173`                   |

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Lưu khóa vừa tạo vào `JWT_SECRET`. Giữ khóa, mật khẩu và thông tin xác thực AWS ngoài Git và thư mục Frontend.

Nếu chưa có tài khoản `ADMIN` đang hoạt động, chạy lệnh sau trong môi trường Python đã kích hoạt. Nhập email mới và mật khẩu từ 12 đến 128 ký tự.

```powershell
python -m backend.bootstrap_admin
```

### 4. Chạy Backend và Frontend

**PowerShell 1** — Tại thư mục gốc, chạy Backend và chờ thông báo `MySQL OK`.

```powershell
python -m backend.local_server
```

**PowerShell 2** — Mở cửa sổ mới tại thư mục gốc để chạy giao diện.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Mở [http://127.0.0.1:5173](http://127.0.0.1:5173) và đăng nhập bằng tài khoản quản trị. Để kiểm tra nhanh, tạo tài khoản `STUDENT`, liên kết với hồ sơ sinh viên rồi đăng nhập ở cửa sổ riêng. Xem thêm [kịch bản kiểm tra giao diện](frontend/README.md#kiểm-tra-nhanh).

### Nâng cấp CSDL cũ

Nếu đã dùng schema 13 bảng, sao lưu và tạm dừng ghi trước khi chạy `database/sdms_schema.sql`. MySQL tự commit DDL. Nếu có lỗi, kiểm tra trạng thái và khôi phục bản sao trước khi chạy lại. Thủ tục `sdms_setup_facilities` được xóa khi chạy thành công. Nếu quá trình bị ngắt, kiểm tra và xóa thủ tục còn sót của lần chạy đó trước khi thử lại.

Migration tạo giường theo sức chứa và tạm gán cho hợp đồng ACTIVE, RESERVED theo ID tăng dần trong phòng. Đối chiếu số giường thực tế trước khi mở đăng ký. Hóa đơn cũ giữ nguyên phí, không tự tạo chỉ số hay phân bổ từ số tiền đã thu. Truy vấn đối soát phân bổ có thể báo các hóa đơn cũ này.

Nếu đã có đủ 17 bảng và chỉ thiếu `users.token_version`, có thể chạy riêng [001_token_version.sql](database/migrations/001_token_version.sql) đúng một lần thay cho tập lệnh tạo schema. Không chạy cả hai hoặc nạp lại dữ liệu mẫu.

## Kiểm thử

Từ thư mục gốc với môi trường Python đã kích hoạt, chạy bộ kiểm thử mặc định.

```powershell
python -m pytest tests/ -v
```

Các bài kiểm thử quản lý mặc định dùng SQLite trong bộ nhớ. Ngày 18/12/2026, bộ kiểm thử mặc định ghi nhận **79 bài đạt, 10 bài bỏ qua** do chưa bật kiểm thử tích hợp MySQL. [Ảnh minh chứng tuần 2](evidence/week-02/backend/10-pytest-results.png) ghi lại lần chạy trước đó với 36 bài đạt và 2 bài bỏ qua.

| Kiểm thử tích hợp                    | Cách bật trong PowerShell           | Điều kiện                                                                                                                           |
| ------------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| CRUD tòa nhà                         | `$env:RUN_MYSQL_INTEGRATION = "1"`  | MySQL thử nghiệm theo cấu hình `.env`                                                                                               |
| Cơ sở vật chất và phân quyền         | `$env:RUN_SEEDED_MYSQL_TESTS = "1"` | MySQL thử nghiệm đã nạp dữ liệu mẫu                                                                                                 |
| Nghiệp vụ quản lý và duyệt đồng thời | `$env:SDMS_TEST_MYSQL = "1"`        | Cấu hình `SDMS_TEST_USER`, `SDMS_TEST_PASSWORD` và quyền tạo, xóa cơ sở dữ liệu thử nghiệm theo [hướng dẫn](docs/management-api.md) |

Chỉ bật các biến cần thiết trong một cửa sổ PowerShell riêng rồi chạy lại pytest. Các bài tích hợp có thể thay đổi dữ liệu. Đóng cửa sổ sau khi chạy để bỏ các biến tạm thời.

Để kiểm tra API thủ công, gửi email và mật khẩu qua `POST /api/auth/login`. Dùng `Authorization: Bearer <access_token>` cho những yêu cầu tiếp theo. Chỉ đăng nhập và `OPTIONS` được miễn xác thực. Với `ADMIN` hoặc `STAFF`, gọi `GET http://127.0.0.1:3000/health` và kiểm tra `database = CONNECTED`.

## Triển khai AWS

1. Khởi động AWS Learner Lab, kiểm tra [AWS CLI](docs/aws/aws-cli-setup.md) và phiên đăng nhập. Nhóm sử dụng `us-east-1`. Dùng ARN của `LabRole` có sẵn cho `LambdaExecutionRoleArn`.
2. Chuẩn bị VPC, hai subnet riêng, DB Subnet Group và RDS MySQL. Chỉ cho phép kết nối MySQL từ nhóm bảo mật Lambda qua cổng 3306. Đối chiếu phiên bản schema trên RDS trước khi triển khai API mới.
3. Làm theo [hướng dẫn AWS SAM](infra/README.md) để đóng gói, kiểm tra [template](infra/template.yaml) và triển khai. Truyền `DBPassword` và `JwtSecret` qua kênh bảo mật. Đặt `CorsOrigin` trùng với địa chỉ giao diện.
4. Kiểm tra trạng thái stack, đăng nhập và gọi các API theo quyền của tài khoản. Gắn thẻ `Project`, `Owner`, kiểm tra ngân sách và xử lý tài nguyên cuối buổi theo quy định của lab.

## Cấu trúc dự án

| Thư mục                | Nội dung                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------- |
| [backend/](backend/)   | Cấu hình, Lambda handler, nghiệp vụ, truy cập dữ liệu và máy chủ cục bộ                 |
| [frontend/](frontend/) | Giao diện React và cấu hình Vite                                                        |
| [database/](database/) | Schema, tập lệnh nâng cấp, dữ liệu mẫu và truy vấn kiểm tra                             |
| [infra/](infra/)       | Mẫu AWS SAM và tập lệnh build                                                           |
| [scripts/](scripts/)   | Công cụ kiểm tra tài khoản RDS và API tòa nhà                                           |
| [tests/](tests/)       | Kiểm thử đơn vị và tích hợp                                                             |
| [docs/](docs/)         | Kiến trúc, kế hoạch, báo cáo và nhật ký công việc                                       |
| [evidence/](evidence/) | [Minh chứng tuần 1](evidence/week-01/README.md), [tuần 2](evidence/week-02/README.md) và [tuần 3](evidence/week-03/README.md) |
