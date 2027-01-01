# Student Dormitory Management System (SDMS)

Đồ án cuối kỳ môn **Điện toán đám mây** về quản lý ký túc xá sinh viên trên AWS Learner Lab. Sinh viên có thể đăng ký chỗ ở, theo dõi hợp đồng, báo hỏng và thanh toán hóa đơn. Quản trị viên và nhân viên quản lý phòng, duyệt đơn, phân bổ tiền điện nước và xác nhận trả phòng. Hệ thống dùng dữ liệu giả lập và không chuyển tiền thật.

[Truy cập SDMS trên AWS Amplify](https://dev.d36u7u9egxngnr.amplifyapp.com) · [Hướng dẫn sử dụng hệ thống](docs/user-guide.md)

**Hướng dẫn theo vai trò** · [Quản trị viên (ADMIN)](docs/user-guide-admin.md) · [Nhân viên (STAFF)](docs/user-guide-staff.md) · [Sinh viên (STUDENT)](docs/user-guide-student.md)

| Sinh viên thực hiện | MSSV     |
| ------------------- | -------- |
| Lê Châu Dưỡng       | 24110189 |
| Lê Đại Thông        | 24110344 |

## Chức năng

| Thành phần                                                 | Phạm vi hiện tại                                                                                                                  |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| [Giao diện React](frontend/README.md)                      | Tổng quan sức chứa, tài khoản, hồ sơ, lưu trú, điện nước, bảo trì, thanh toán và thông báo cá nhân.                               |
| [API quản lý](docs/management-api.md)                      | Đăng nhập bằng JWT, phân quyền `ADMIN`, `STAFF`, `STUDENT`, quản lý đăng ký lưu trú, hợp đồng và hóa đơn.                         |
| [API cơ sở vật chất](docs/architecture/facilities-api.md)  | Quản lý tòa nhà, loại phòng, phòng, giường, đơn giá, chỉ số điện nước, phân bổ chi phí và yêu cầu bảo trì.                        |
| [API thanh toán giả lập](docs/architecture/payment-api.md) | Sinh viên thanh toán hóa đơn của mình. API dùng `Idempotency-Key` để xử lý yêu cầu gửi lại và cho phép tra cứu lịch sử giao dịch. |
| [Hạ tầng AWS](infra/README.md)                             | Mẫu AWS SAM khai báo API Gateway và 7 hàm Lambda. RDS MySQL nằm trong mạng riêng của VPC.                                         |

## Tiến độ theo tuần

| Báo cáo                           | Kết quả chính                                                                                                                           | Minh chứng                                   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| [Tuần 1](docs/reports/week-01.md) | Thiết kế hệ thống và schema MySQL, xây dựng API tòa nhà, kiểm tra và đóng gói mẫu SAM.                                                  | [Nền tảng](evidence/week-01/README.md)       |
| [Tuần 2](docs/reports/week-02.md) | Triển khai hai hàm Lambda, xác nhận kết nối RDS và truy vấn tòa nhà qua API Gateway.                                                    | [AWS và Backend](evidence/week-02/README.md) |
| [Tuần 3](docs/reports/week-03.md) | Triển khai 7 hàm Lambda, kiểm tra quy trình từ đăng ký đến lập hóa đơn trên React. Cả 9 bài kiểm thử thanh toán trên MySQL đều đạt.     | [Tích hợp](evidence/week-03/README.md)       |
| [Tuần 4](docs/reports/week-04.md) | Triển khai React trên Amplify, kiểm tra thanh toán, điện nước, bảo trì và trả phòng, đối soát trên RDS và giám sát Lambda.              | [65 ảnh](evidence/week-04/README.md)         |

**Kết quả tuần 4.** [Hóa đơn 610.000 đồng](evidence/week-04/frontend/06-payment-rds.png) của hợp đồng #7 đã thanh toán thành công. Với [hóa đơn thử 350.000 đồng](evidence/week-04/README.md#thanh-toán-qua-api-gateway), API trả HTTP 201 lần đầu, 200 khi gửi lại cùng khóa và 409 khi đổi khóa sau khi thanh toán. RDS ghi nhận đúng một giao dịch thành công cho mỗi hóa đơn.

Xem [lộ trình](docs/plans/roadmap.md) và [các việc còn lại](docs/reports/week-04.md#6-kế-hoạch-hoàn-thiện-và-trình-diễn-đồ-án), gồm kiểm thử MySQL sau khi hợp nhất và kiểm tra tài nguyên sau buổi trình diễn.

## Kiến trúc

- **Máy cục bộ** — [Vite](frontend/vite.config.js) chuyển `/api/*`, `/health` và các đường dẫn cơ sở vật chất như `/buildings`, `/rooms` và `/maintenance-requests` đến [máy chủ Python](backend/local_server.py) tại `127.0.0.1:3000`. Máy chủ gọi các handler dùng chung với Lambda và kết nối MySQL qua PyMySQL.
- **AWS** — [AWS Amplify Hosting](infra/frontend.md) phục vụ giao diện React và chuyển tiếp yêu cầu đến API Gateway để gọi Lambda. Backend xử lý qua các lớp Handler → Service → Repository rồi kết nối RDS qua VPC. Xem [thiết kế hệ thống](docs/architecture/design.md) và [sơ đồ dữ liệu](docs/architecture/erd.md).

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

Từ thư mục gốc, kích hoạt môi trường Python và cài các gói Frontend như hướng dẫn trên. Chạy các lệnh sau trong PowerShell. Tùy chọn `-rs` hiển thị lý do pytest bỏ qua từng bài.

```powershell
python -m pytest tests/ -q -rs
npm --prefix frontend test
npm --prefix frontend run build
```

Ngày 31/12/2026, [phiên bản `acbaf52` sau khi hợp nhất PR #30](evidence/week-04/README.md#kiểm-tra-sau-khi-hợp-nhất) có **142 bài pytest đạt, 13 bài bỏ qua** do chưa bật MySQL. Frontend đạt **11/11 bài** và build thành công. [Ảnh MySQL 98/98](evidence/week-04/testing/03-pytest-full-mysql-passed.png) thuộc nhánh kiểm thử chưa có 57 bài [định tuyến cục bộ](tests/test_local_routes.py).

### Bật kiểm thử tích hợp MySQL

Mặc định, các bài quản lý và thanh toán dùng SQLite trong bộ nhớ. Để chạy cả 13 bài còn lại, mở PowerShell riêng, chuẩn bị MySQL thử nghiệm và bật cả ba biến bên dưới. **Các bài tích hợp có ghi và xóa dữ liệu.** Kiểm tra `DB_HOST` và `DB_NAME` trước khi chạy. Không dùng RDS của buổi trình diễn.

| Kiểm thử tích hợp                         | Cách bật trong PowerShell           | Điều kiện                                                                                                                                                              |
| ----------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CRUD tòa nhà (1 bài)                      | `$env:RUN_MYSQL_INTEGRATION = "1"`  | Cấu hình `DB_*` trỏ đến MySQL thử nghiệm.                                                                                                                              |
| Cơ sở vật chất và phân quyền (8 bài)      | `$env:RUN_SEEDED_MYSQL_TESTS = "1"` | Cùng cơ sở dữ liệu thử nghiệm, mới nạp [seed.sql](database/seed.sql) một lần.                                                                                          |
| Duyệt đơn và thanh toán đồng thời (4 bài) | `$env:SDMS_TEST_MYSQL = "1"`        | Đặt `SDMS_TEST_USER`, `SDMS_TEST_PASSWORD` cho tài khoản có quyền tạo và xóa CSDL tạm `sdms_test_*` tại `127.0.0.1`. Xem [hướng dẫn](docs/management-api.md#kiểm-thử). |

Nếu dùng tên CSDL thử nghiệm khác, thay `dormitory_management` trong các câu `CREATE DATABASE` và `USE` ở bản sao của [schema](database/sdms_schema.sql) và [seed](database/seed.sql) trước khi chạy SQL. Đặt `DB_NAME` trùng tên đó. Chạy lại `python -m pytest tests/ -q -rs` rồi đóng cửa sổ để bỏ các biến tạm thời.

### Kiểm tra API thủ công

Để kiểm tra API thủ công, gửi email và mật khẩu qua `POST /api/auth/login`. Dùng `Authorization: Bearer <access_token>` cho những yêu cầu tiếp theo. Chỉ đăng nhập và `OPTIONS` được miễn xác thực. Với `ADMIN` hoặc `STAFF`, gọi `GET http://127.0.0.1:3000/health` và kiểm tra `database = CONNECTED`.

## Triển khai AWS

1. Khởi động AWS Learner Lab, kiểm tra [AWS CLI](docs/aws/aws-cli-setup.md) và phiên đăng nhập. Nhóm sử dụng `us-east-1`. Dùng ARN của `LabRole` có sẵn cho `LambdaExecutionRoleArn`.
2. Chuẩn bị VPC, hai subnet riêng, DB Subnet Group và RDS MySQL. Chỉ cho phép kết nối MySQL từ nhóm bảo mật Lambda qua cổng 3306. Đối chiếu phiên bản schema trên RDS trước khi triển khai API mới.
3. Làm theo [hướng dẫn AWS SAM](infra/README.md) để đóng gói, kiểm tra [template](infra/template.yaml) và triển khai. Truyền `DBPassword` và `JwtSecret` qua kênh bảo mật. Đặt `CorsOrigin` trùng với địa chỉ giao diện.
4. [Triển khai hoặc kiểm tra giao diện trên Amplify](infra/frontend.md). Nếu chạy React trên máy cá nhân, lấy `ApiUrl` có stage từ **CloudFormation → sdms-dev → Outputs** và đặt `VITE_API_BASE_URL` trước khi chạy Vite theo [hướng dẫn kết nối React với AWS](frontend/README.md#minh-chứng-trên-aws). Đăng nhập bằng `ADMIN` hoặc `STAFF`, mở **Thông tin cá nhân → Kiểm tra kết nối** và đối chiếu [trạng thái API và RDS](evidence/week-04/frontend/07-api-health.png).
5. Kiểm tra [CloudWatch](evidence/week-04/README.md#giám-sát-aws), thẻ tài nguyên, ngân sách và xử lý tài nguyên cuối buổi theo quy định của lab. Nhóm đã [đặt thời hạn lưu log 30 ngày](evidence/week-04/optimization/04-cloudwatch-retention-after.png) trên môi trường lab. Mẫu SAM chưa khai báo thời hạn này.

## Cấu trúc dự án

| Thư mục                | Nội dung                                                                  |
| ---------------------- | ------------------------------------------------------------------------- |
| [backend/](backend/)   | Cấu hình, Lambda handler, nghiệp vụ, truy cập dữ liệu và máy chủ cục bộ   |
| [frontend/](frontend/) | Giao diện React và cấu hình Vite                                          |
| [database/](database/) | Schema, tập lệnh nâng cấp, dữ liệu mẫu và truy vấn kiểm tra               |
| [infra/](infra/)       | Mẫu AWS SAM, tập lệnh build và [triển khai giao diện](infra/frontend.md)  |
| [scripts/](scripts/)   | Công cụ kiểm tra tài khoản RDS và API tòa nhà                             |
| [tests/](tests/)       | Kiểm thử đơn vị và tích hợp                                               |
| [docs/](docs/)         | Kiến trúc, kế hoạch, báo cáo và nhật ký công việc                         |
| [evidence/](evidence/) | Ảnh kiểm thử, triển khai và giám sát theo [từng tuần](#tiến-độ-theo-tuần) |
