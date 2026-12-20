# Tuần 3 — Triển khai và kiểm chứng luồng AWS

> Tài liệu là **checklist chưa nghiệm thu**. Không được đánh dấu hoàn thành hoặc thêm ảnh minh chứng khi chưa thực sự chạy trên AWS Learner Lab. Ảnh không chứa JWT, mật khẩu DB, khóa bí mật hay access key.

## 1. Kiểm tra nền tảng trước triển khai

- Khởi động Learner Lab, chọn `us-east-1`, kiểm tra tài khoản bằng `aws sts get-caller-identity`.
- Kiểm tra RDS `sdms-mysql-db`, VPC, subnet riêng, security group Lambda, LabRole và ngân sách lab.
- Đối chiếu schema RDS với `database/sdms_schema.sql`: đặc biệt bảng `payments`, `beds`, `contracts`, `users.token_version`.
- Kiểm tra có tài khoản ADMIN đang hoạt động cho **môi trường thử nghiệm**, không chia sẻ mật khẩu trong ảnh/commit.
- Xác minh stack trước đó và cấu hình thật bằng `aws cloudformation describe-stacks --stack-name sdms-dev --region us-east-1`.
- Không nạp seed lại vào DB đang dùng; sao lưu trước bất kỳ migration nào.

## 2. Triển khai các hàm nghiệp vụ

Từ thư mục gốc, dùng AWS CLI + SAM CLI + Docker:

```powershell
aws sts get-caller-identity
aws rds describe-db-instances --db-instance-identifier sdms-mysql-db --region us-east-1 --query "DBInstances[0].{Status:DBInstanceStatus,Endpoint:Endpoint.Address}"
.\infra\build.ps1
sam validate --lint --template-file infra/template.yaml --region us-east-1
sam deploy --template-file .aws-sam/build/template.yaml --config-file infra/samconfig.toml --guided --region us-east-1
```

Ở bước tham số, dùng giá trị VPC/subnet/SG/role/DB **thực tế**. Nhập `JwtSecret` và `DBPassword` thông qua đầu vào bảo mật của phiên triển khai, không đưa vào shell history, ảnh, Git hay command-line thuần. Nếu cấu hình triển khai lưu lại tham số nhạy cảm, loại bỏ khỏi file trước commit. `CorsOrigin` phải là origin chính xác của trang React, gồm giao thức và tên miền.

Đối chiếu CloudFormation Outputs `ApiUrl`; xác minh 7 Lambda tương ứng: Health, Building, Room, Bed, Utility, Maintenance, Management. Không coi trạng thái `UPDATE_COMPLETE` là đủ để khẳng định API hoạt động.

## 3. Test HTTP thật qua API Gateway + RDS

Các đường dẫn nghiệp vụ nằm dưới `$ApiUrl/api/`; các API cơ sở vật chất ở ngay `$ApiUrl/`:

1. `GET $ApiUrl/health` bằng token ADMIN/STAFF: HTTP 200, `database=CONNECTED`.
2. `POST $ApiUrl/api/auth/login` bằng tài khoản test: HTTP 200, có token; dùng `Authorization: Bearer ...` cho các lệnh sau.
3. `GET $ApiUrl/rooms`, `GET $ApiUrl/beds`, `GET $ApiUrl/room-types`, `GET $ApiUrl/utility-rates`, `GET $ApiUrl/maintenance-requests` và `GET $ApiUrl/api/dashboard`.
4. Với STUDENT: `POST /api/registrations` tạo `PENDING`; với STAFF/ADMIN: `PATCH /api/registrations/{id}` sang `APPROVED`, xác nhận giường không bị trùng và hợp đồng tự tạo `RESERVED`.
5. Xác nhận nhận phòng bằng `PATCH /api/contracts/{id}` thành `ACTIVE`, rồi `POST /api/invoices` để lập hóa đơn `UNPAID`.
6. Đối chiếu dữ liệu sau mỗi bước bằng các `GET` tương ứng và truy vấn MySQL nếu có đường kết nối hợp lệ. Kiểm tra HTTP 401 (không token), 403 (sai vai trò) và 409 (xung đột).
7. Nếu lỗi, lưu request ID không nhạy cảm, HTTP status và CloudWatch Logs có dấu thời gian; không lưu token/raw request chứa mật khẩu.

## 4. Xác nhận giao diện React kết nối AWS

- Kiểm tra giao diện đã có **đầy đủ màn hình** gửi đơn, duyệt, phân giường, nhận phòng và lập hóa đơn. Không khẳng định end-to-end nếu chỉ chạy giao diện đăng nhập.
- Dùng `VITE_API_BASE_URL=$ApiUrl/api` ở thời điểm build Vite, **không** dùng địa chỉ localhost trên bản phát hành. Địa chỉ API này là công khai, không chứa bí mật.
- Triển khai bản build React qua dịch vụ static hosting được Learner Lab cho phép. Nếu dùng S3 website public, chỉ chứa file build công khai; tránh public hóa bucket dữ liệu nghiệp vụ và kiểm tra CORS origin.
- Tại tab Network của trình duyệt, chứng minh request React gọi endpoint API Gateway trên AWS và RDS lưu trạng thái thực tế.
- Thử hai phiên trình duyệt với tài khoản sinh viên và quản trị/nhân viên, chỉ dùng dữ liệu demo.

## 5. Quy tắc ảnh và commit

Lưu ảnh trong `evidence/week-03/aws/` và `evidence/week-03/frontend/`. Ví dụ:

| Ảnh | Nội dung thật cần thấy |
| --- | --- |
| `aws/01-sam-stack-deployed.png` | CloudFormation stack và tài nguyên |
| `aws/02-lambda-functions.png` | Danh sách các Lambda |
| `aws/03-api-rds-health.png` | HTTP health và DB CONNECTED |
| `aws/04-facilities-api.png` | HTTP 200 + endpoint room/beds |
| `aws/05-management-login.png` | HTTP login thành công, **che token** |
| `frontend/06-student-registration.png` | Giao diện gửi đơn PENDING |
| `frontend/07-staff-approval.png` | Giao diện duyệt APPROVED |
| `frontend/08-reserved-bed.png` | Giường và hợp đồng RESERVED |
| `frontend/09-check-in.png` | Hợp đồng ACTIVE |
| `frontend/10-create-invoice.png` | Hóa đơn UNPAID |
| `frontend/11-network-api-gateway.png` | Network request từ React tới API Gateway |

Khi hoàn tất từng việc, ghi ngày giờ, AWS region, môi trường, kết quả quan sát, ảnh thực và `git rev-parse HEAD` dưới phần nghiệm thu; hash phải trỏ tới commit có nội dung tương ứng.

## 6. Hai kiểm thử MySQL chưa nghiệm thu

Không chạy hai bài kiểm thử trên RDS có dữ liệu thật.

**CRUD tòa nhà**: `RUN_MYSQL_INTEGRATION=1` dùng các biến kết nối MySQL của ứng dụng, tạo/xóa một tòa nhà test. Cấu hình vào DB thử nghiệm, không phải RDS chính.

**Duyệt đồng thời**: `SDMS_TEST_MYSQL=1` cùng `SDMS_TEST_USER`, `SDMS_TEST_PASSWORD`, `SDMS_TEST_PORT` (mặc định 3306). Test tạo rồi xóa database ngẫu nhiên `sdms_test_*`; tài khoản phải có quyền CREATE/DROP DATABASE. Test mong đợi **một HTTP 200, một HTTP 409**, đúng một hợp đồng, đơn còn lại PENDING.

```powershell
$env:RUN_MYSQL_INTEGRATION = "1"
python -m pytest tests/test_building_integration.py -v
Remove-Item Env:RUN_MYSQL_INTEGRATION

$env:SDMS_TEST_MYSQL = "1"
$env:SDMS_TEST_USER = "sdms_test"
$env:SDMS_TEST_PASSWORD = (Get-Credential -UserName sdms_test).GetNetworkCredential().Password
try {
  python -m pytest tests/test_management.py::test_concurrent_approval -v
} finally {
  Remove-Item Env:SDMS_TEST_MYSQL, Env:SDMS_TEST_USER, Env:SDMS_TEST_PASSWORD
}
```

Chỉ ghi `passed` khi thu được log pytest thực tế; che đường dẫn hoặc mật khẩu nếu cần.

## 7. Thanh toán giả lập

Hệ thống có sẵn bảng `payments` chứa `idempotency_key` duy nhất và cột duy nhất cho một giao dịch `SUCCESS` mỗi hóa đơn. Cần bổ sung route và service với các điều kiện bắt buộc:

- Chỉ thanh toán hóa đơn `UNPAID`, số tiền đúng `total_amount`, giao dịch do chủ hóa đơn hoặc quản trị viên/nhân viên hợp lệ thực hiện.
- Một khóa idempotency ứng với một hóa đơn, số tiền và yêu cầu; gửi lại cùng khóa và payload trả về **cùng giao dịch**, không tạo bản ghi mới.
- Gửi lại cùng khóa với payload khác phải nhận 409; dùng khóa mới cho hóa đơn đã trả phải không tạo giao dịch thành công thứ hai.
- Khóa dòng hóa đơn bằng `SELECT ... FOR UPDATE`, đảm bảo insert payment và cập nhật invoice thành `PAID` trong **cùng transaction**. MySQL UNIQUE và `uq_successful_invoice` là tuyến bảo vệ cuối.
- Kiểm thử gửi lặp tuần tự và song song trên MySQL; kiểm tra `COUNT(*)` trong bảng payments và tổng tiền/ trạng thái invoice. Không tích hợp cổng thanh toán thật.

**Trạng thái hiện tại**: checklist tạo từ mã nguồn tại commit `014b703bd84ba5fb0885ecf6aaa15e3dfce1b74a`; chưa có chứng cứ mới về chạy AWS hoặc pytest.
