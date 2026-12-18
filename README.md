# Student Dormitory Management System (SDMS)

Đồ án cuối kỳ môn Cloud Computing — Phase 1: hệ thống quản lý ký túc xá sinh viên trên AWS Learner Lab, sử dụng dữ liệu giả lập.

## Phạm vi chức năng

- [API quản lý tòa nhà, loại phòng, phòng, giường, điện nước và bảo trì](docs/architecture/facilities-api.md).
- Đăng ký cư trú, duyệt đăng ký, quản lý hợp đồng.
- Hóa đơn và thanh toán giả lập.
- Báo cáo hư hỏng, lưu hình ảnh trên Amazon S3.
- Thông báo qua Amazon SNS và thống kê tỷ lệ lấp đầy.

## Công nghệ và kiến trúc dự kiến

Python 3.13, PyMySQL, MySQL 8.0, AWS Lambda, Amazon API Gateway (REST API), Amazon RDS, S3, SNS, CloudWatch, VPC và AWS SAM.

Luồng xử lý Backend: API Gateway → Lambda Handler → Service → Repository → MySQL/RDS. RDS nằm trong mạng riêng; Lambda kết nối qua VPC và Security Group.

## Cấu trúc dự án

| Thư mục | Nội dung |
|---|---|
| backend/config | Cấu hình ứng dụng và kết nối MySQL |
| backend/handlers | Lambda handlers |
| backend/services | Kiểm tra dữ liệu và nghiệp vụ |
| backend/repositories | Truy cập dữ liệu |
| database | SQL schema và dữ liệu giả lập |
| tests | Unit Test và Integration Test |
| infra | SAM template và công cụ build |
| docs | Thiết kế, kế hoạch, báo cáo, worklog |
| evidence | Minh chứng thực hiện |
| monitoring | Tài liệu giám sát |

## Thiết lập môi trường Local (Windows PowerShell)

```powershell
git clone https://github.com/thongledai/Student-Dormitory-Management-System.git
cd Student-Dormitory-Management-System
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
Copy-Item .env.example .env
```

Nếu đã có file .env, không sao chép đè lên file đó. Yêu cầu MySQL 8.0 hỗ trợ collation utf8mb4_0900_ai_ci và CHECK constraints (từ 8.0.16).

Mở MySQL Workbench với tài khoản quản trị có quyền tạo, gọi và xóa thủ tục. Chạy toàn bộ [sdms_schema.sql](database/sdms_schema.sql) với tùy chọn dừng khi gặp lỗi. File tự nhận diện CSDL trống hoặc schema cũ 13 bảng. Nếu đã có dữ liệu, đọc phần nâng cấp bên dưới trước khi chạy. Với bản cài mới, tạo tài khoản ứng dụng và cấp quyền tối thiểu (thay mật khẩu mẫu bằng mật khẩu riêng):

```sql
CREATE USER 'dormitory_app'@'localhost' IDENTIFIED BY 'REPLACE_WITH_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON dormitory_management.* TO 'dormitory_app'@'localhost';
```

Cập nhật .env với DB_HOST=localhost, DB_PORT=3306, DB_NAME=dormitory_management, DB_USER=dormitory_app và mật khẩu tương ứng. Không commit .env hoặc thông tin xác thực AWS.

## Nâng cấp CSDL cũ

Nếu đã dùng schema 13 bảng, sao lưu và tạm dừng ghi trước khi chạy `database/sdms_schema.sql`. MySQL tự commit DDL. Nếu có lỗi, kiểm tra trạng thái và khôi phục bản sao trước khi chạy lại. Thủ tục `sdms_setup_facilities` được xóa khi chạy thành công. Nếu quá trình bị ngắt, kiểm tra và xóa thủ tục còn sót của lần chạy đó trước khi thử lại.

Migration tạo giường theo sức chứa và tạm gán cho hợp đồng ACTIVE, RESERVED theo ID tăng dần trong phòng. Đối chiếu số giường thực tế trước khi mở đăng ký. Hóa đơn cũ giữ nguyên phí, không tự tạo chỉ số hay phân bổ từ số tiền đã thu. Truy vấn đối soát phân bổ có thể báo các hóa đơn cũ này.

## Dữ liệu mẫu và ERD

Với CSDL mới, chạy `database/seed.sql` đúng một lần trên schema mới chỉ có dữ liệu roles. Các ID mẫu được gán cố định; không chạy trên dữ liệu thật hoặc schema đã có dữ liệu nghiệp vụ. Nếu phát sinh lỗi, rollback và kiểm tra trạng thái dữ liệu trước khi thử lại.

Chạy `database/test_queries.sql` để kiểm tra sức chứa, tỷ lệ lấp đầy và tính nhất quán hóa đơn. ERD dạng Mermaid nằm tại `docs/architecture/erd.md` và có thể xem trên GitHub sau khi merge. Tài khoản seed bị khóa; metadata ảnh chỉ là giả lập, không phải đối tượng S3 thật.

## Kiểm thử

```powershell
python -m backend.config.database
python -m backend.handlers.health
python -m pytest tests/test_database.py tests/test_health.py -v
```

Health Check phải trả 200 khi MySQL kết nối được. Unit Test sử dụng mock, không thay thế kiểm thử MySQL thực tế.

Chạy unit test trước. Chỉ bật hai biến kiểm thử tích hợp khi `.env` trỏ tới MySQL thử nghiệm đã nạp `database/seed.sql`.

```powershell
python -m pytest tests/ -v
$env:RUN_MYSQL_INTEGRATION = "1"
$env:RUN_SEEDED_MYSQL_TESTS = "1"
try {
    python -m pytest tests/ -v
} finally {
    Remove-Item Env:RUN_MYSQL_INTEGRATION, Env:RUN_SEEDED_MYSQL_TESTS
}
```

Integration Test thực hiện CRUD trên database phát triển; không chạy trên dữ liệu thật.

## Triển khai AWS Learner Lab

- Chỉ sử dụng us-east-1 hoặc us-west-2; thống nhất một Region trong nhóm.
- Sử dụng LabRole/LabInstanceProfile có sẵn, không tạo IAM user/role.
- Chuẩn bị VPC, private subnets, Security Group, DB Subnet Group, RDS MySQL và S3. RDS không mở cổng 3306 ra Internet.
- Gắn tags Project và Owner cho tài nguyên; kiểm tra ngân sách, dừng/xóa tài nguyên sau mỗi buổi theo quy định.
- SAM template hiện có tại `infra/template.yaml`; yêu cầu RDS endpoint, subnet IDs và Lambda Security Group ID. Cần chỉnh Role của Lambda sang LabRole có sẵn, kiểm tra tags, quyền triển khai và tích hợp S3/SNS trước khi deploy.
- Các route ngoài `/api` yêu cầu ký SigV4. Xem hướng dẫn JWT bên dưới cho nhóm `/api`.

Minh chứng hiện có: SAM Validate và Build được ghi tại `evidence/week-01/README.md`. Build không chứng minh triển khai AWS thành công.

## Làm việc nhóm

Tạo nhánh riêng theo nhiệm vụ, commit theo nhóm thay đổi, tạo Pull Request để thành viên còn lại review trước khi merge vào main.

## Tiến độ

Week 1: nghiên cứu dịch vụ, thiết kế, cơ sở hạ tầng nền tảng, Database và kiểm thử ban đầu. Week 2: nghiệp vụ chính. Week 3: tích hợp, bảo mật, giám sát và IaC. Week 4: kiểm thử tổng thể, tối ưu chi phí, báo cáo và demo.

Ghi worklog thực tế tối thiểu 8 giờ/sinh viên/tuần. Lưu minh chứng AWS có Account ID, Region và thời gian, không để lộ secrets. Ghi rõ phần AI hỗ trợ (Repository, seed, ERD và bản README này); thành viên cần review, chạy thử và giải thích được mã nguồn trước khi nộp.

## API quản lý ký túc xá

Xem [hướng dẫn JWT, phân quyền, migration và kiểm thử](docs/management-api.md).
Các route mới dưới `/api` dùng Bearer JWT. Các route ngoài `/api`, gồm `/health` và các API cơ sở vật chất, tiếp tục dùng AWS IAM.
