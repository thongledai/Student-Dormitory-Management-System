# API quản lý ký túc xá

## Khởi tạo

1. Từ thư mục gốc, kích hoạt môi trường Python và chạy `python -m pip install -r backend/requirements.txt`. Cấu hình MySQL trong `.env` theo README.
2. Cài mới hoặc nâng cấp bằng `database/sdms_schema.sql` theo [hướng dẫn](../README.md). Sao lưu trước khi nâng cấp. Nếu đã có đủ 17 bảng và chỉ thiếu `users.token_version`, có thể chạy riêng `database/migrations/001_token_version.sql` đúng một lần thay cho schema. Không chạy cả hai hoặc nạp seed trên dữ liệu thật.
3. Sinh khóa riêng cho từng môi trường bằng `python -c "import secrets; print(secrets.token_hex(32))"`. Đặt giá trị 64 ký tự hex vào JWT_SECRET trong .env cục bộ. Khi triển khai truyền tham số SAM JwtSecret qua kênh quản lý bí mật, không lưu vào Git, frontend hoặc samconfig.toml. Dùng `infra/build.ps1` để chuẩn bị .sam-src và build.
4. Trên máy kết nối được database đích, chạy `python -m backend.bootstrap_admin`. Nhập email mới và mật khẩu 12–128 ký tự. Lệnh chỉ cho tạo khi chưa có ADMIN đang hoạt động. Tài khoản seed bị khóa và chưa có mật khẩu hợp lệ. Admin có thể đặt password mới và status ACTIVE cho tài khoản mẫu bằng PATCH.
5. Đặt `CORS_ORIGIN` trong môi trường local và tham số SAM `CorsOrigin` bằng origin của frontend, gồm giao thức, tên miền và cổng nếu có. Mặc định `http://localhost:5173`. Mỗi môi trường chỉ cho phép một origin. Khi đổi cấu hình hãy triển khai lại cả API Gateway và Lambda.

## Quyền truy cập chung

Chỉ `POST /api/auth/login` và OPTIONS không cần token. Các URL khác dùng `Authorization: Bearer <access_token>`. Mã 401 báo phiên không hợp lệ, 403 báo thiếu quyền. CORS cho phép Authorization và Content-Type. Trình duyệt chỉ cho phép origin đã cấu hình đọc phản hồi.

| Nhóm | Quyền |
|---|---|
| ADMIN | Quản lý tài khoản và toàn bộ nghiệp vụ, bao gồm xóa cơ sở vật chất |
| STAFF | Xem và cập nhật nghiệp vụ, không quản lý tài khoản hoặc DELETE |
| STUDENT | Xem tòa nhà, loại phòng, phòng, giường, đơn giá và thống kê phòng. Xem và tạo phiếu bảo trì của chính mình cho vị trí thuộc hợp đồng ACTIVE. Chỉ xem dữ liệu cư trú cá nhân theo bảng bên dưới |
| /health | ADMIN và STAFF |

Khi sinh viên tạo phiếu, chỉ gửi building_id, category, title, description và tùy chọn room_id, bed_id, contract_id. Không gửi reported_by hoặc thông tin xử lý. Máy chủ lấy danh tính từ JWT.

## Đăng nhập

Gửi JSON qua POST /api/auth/login với email và password. Dùng access_token trong header `Authorization: Bearer <access_token>`. Token hết hạn sau 900 giây. Đăng nhập lại khi nhận 401. Mỗi request kiểm tra trạng thái và phiên bản tài khoản trong MySQL. Mọi thay đổi tài khoản đều thu hồi token trước đó.

| Route | Quyền và thao tác |
|---|---|
| GET /auth/me | Thông tin tài khoản hiện tại |
| POST /auth/change-password | current_password, new_password. Đăng nhập lại sau khi đổi |
| /users | ADMIN quản lý email, full_name, phone, password, role và status. Khóa bằng LOCKED, mở bằng ACTIVE |
| /students | ADMIN, STAFF tạo và sửa hồ sơ. STUDENT chỉ xem hồ sơ của mình |
| /registrations | ADMIN, STAFF tạo thay sinh viên, duyệt, từ chối hoặc hủy. STUDENT tạo, xem và hủy đơn chờ của mình |
| /contracts | ADMIN, STAFF tạo từ đơn đã duyệt và cập nhật trạng thái. STUDENT chỉ đọc hợp đồng của mình |
| /invoices | ADMIN, STAFF lập, điều chỉnh, hủy hóa đơn chưa thanh toán. STUDENT chỉ đọc hóa đơn của mình |

Năm tài nguyên hỗ trợ GET danh sách với limit từ 1 đến 100 (mặc định 50), offset mặc định 0, GET /{id}, POST tạo và PATCH /{id}. Không xóa cứng. Lỗi 400 do dữ liệu, 401 do xác thực, 403 do quyền, 404 nếu thiếu bản ghi hoặc ngoài phạm vi cá nhân, 409 khi xung đột, 503 khi database tạm thời không sẵn sàng.

## Ví dụ nghiệp vụ

Thay các ID mẫu bằng ID nhận từ API và room_id có sẵn trong MySQL.

| Phương thức và đường dẫn sau /api | JSON |
|---|---|
| POST /users | `{"email":"lan@example.org","password":"<mat-khau-rieng>","role":"STUDENT","full_name":"Lan"}` |
| POST /students | `{"user_id":11,"student_code":"SV11","gender":"FEMALE"}` |
| POST /registrations với token sinh viên | `{"room_id":2,"requested_start":"2027-01-01","requested_end":"2027-06-30"}` |
| PATCH /registrations/5 để từ chối | `{"status":"REJECTED","rejection_reason":"Thiếu giấy tờ"}` |
| PATCH /registrations/5 để duyệt thay vì từ chối | `{"status":"APPROVED"}` |
| POST /contracts chỉ cho đơn cũ đã duyệt chưa có hợp đồng | `{"registration_id":7}` |
| PATCH /contracts/3 | `{"status":"ACTIVE"}` |
| POST /invoices | `{"contract_id":3,"billing_month":"2027-01-01","due_date":"2027-01-10","electricity_fee":50000,"water_fee":25000}` |
| PATCH /invoices/9 | `{"other_fee":10000}` |

Khi nhân viên tạo đơn hộ, thêm student_id. Khi sinh viên tự tạo, hệ thống suy ra sinh viên từ tài khoản. Duyệt đơn tự tạo hợp đồng RESERVED trong cùng giao dịch. Cần có giường ACTIVE còn trống. Hệ thống ưu tiên giường đã ghi trên đơn, nếu đơn không ghi giường thì chọn giường trống có ID nhỏ nhất. Nếu hết chỗ, đơn vẫn PENDING. Hợp đồng RESERVED cho phép chuyển sang ACTIVE hoặc CANCELLED, ACTIVE sang COMPLETED. Thời điểm nhận và trả phòng theo UTC.

Hóa đơn dùng số nguyên VND, tiền phòng mặc định lấy từ hợp đồng. Mỗi hợp đồng chỉ có một hóa đơn mỗi tháng, kể cả khi đã hủy. Chỉ sửa hoặc hủy hóa đơn UNPAID chưa có giao dịch PENDING hoặc SUCCESS. Trạng thái PAID dành cho luồng thanh toán riêng.

POST và PATCH hóa đơn tự lấy từng khoản điện, nước từ [phân bổ của phòng](architecture/facilities-api.md) theo hợp đồng và tháng. Có thể bỏ qua `electricity_fee` và `water_fee`. Nếu dịch vụ đã phân bổ, gửi số tiền khác phần chia sẽ trả 409. Nếu chưa phân bổ, vẫn có thể nhập tay. Lần phân bổ sau sẽ thay thế khoản nhập tay trên hóa đơn còn được phép sửa.

## Kiểm thử

`python -m pytest tests/test_management.py -q` chạy trên SQLite trong bộ nhớ với DDL chuyển từ schema dự án. Không kiểm chứng khóa dòng, ENUM hay hành vi riêng của MySQL.

Để chạy cùng bộ test và kiểm tra hai lượt duyệt đồng thời, dùng MySQL 8 cục bộ tại 127.0.0.1:3306 với tài khoản test riêng có quyền tạo và xóa database thử nghiệm sdms_test_*. Bộ test tự tạo schema ngẫu nhiên và dọn sau từng ca, không đọc DB_HOST của ứng dụng.

~~~powershell
$env:SDMS_TEST_MYSQL = "1"
$env:SDMS_TEST_USER = "sdms_test"
$env:SDMS_TEST_PASSWORD = (Get-Credential -UserName sdms_test -Message "MySQL local").GetNetworkCredential().Password
try {
    python -m pytest tests/test_management.py -v
} finally {
    Remove-Item Env:SDMS_TEST_MYSQL, Env:SDMS_TEST_USER, Env:SDMS_TEST_PASSWORD
}
~~~
