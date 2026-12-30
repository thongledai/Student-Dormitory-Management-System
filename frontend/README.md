# SDMS • Giao diện React và API Python

[Bản thiết kế Figma](https://www.figma.com/design/Tl0erKxqkN6vOd4wRfC4OE/SDMS) · [Hướng dẫn backend](../docs/management-api.md)

## Triển khai online

[Mở SDMS trên AWS Amplify](https://dev.d36u7u9egxngnr.amplifyapp.com) · [Hướng dẫn cập nhật và kiểm tra website](../infra/frontend.md)

Frontend sử dụng API Gateway của stack `sdms-dev` qua tên miền Amplify. Trong Learner Lab, dùng `python infra/deploy_frontend.py --amplify --verify` để kiểm tra bản đang chạy.

## Chạy trên Windows

Dùng Python 3.13, Node.js 22.12+ và MySQL 8. Mở hai terminal tại thư mục gốc. Dừng bản local_api.py cũ nếu cổng 3000 đang bận. Dùng database thử nghiệm vì tạo, sửa và khóa tài khoản đều ghi thật.

### Terminal 1 • Backend

Dùng lại .env ở thư mục gốc với DB_HOST, DB_PORT, DB_NAME, DB_USER và DB_PASSWORD. Nếu chưa có môi trường ảo, chạy `python -m venv .venv`.

~~~powershell
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
python -m backend.local_server
~~~

Chờ dòng `MySQL OK`. Khi khởi động, máy chủ chỉ đọc dữ liệu để kiểm tra các bảng và view cần thiết. Nếu thiếu cột token_version hoặc view v_room_availability, đối chiếu [schema](../database/sdms_schema.sql) và sao lưu trước khi nâng cấp. Không nạp lại seed trên database đang có dữ liệu.

JWT_SECRET nhận 64 ký tự hex trong .env. Có thể tạo riêng một lần bằng `python -c "import secrets; print(secrets.token_hex(32))"`. Nếu để trống, máy chủ local dùng khóa ngẫu nhiên, cần đăng nhập lại sau khi khởi động lại Python. Không đưa khóa hoặc thông tin MySQL vào thư mục frontend.

### Terminal 2 • Frontend

~~~powershell
cd frontend
npm ci
npm run dev
~~~

Mở http://127.0.0.1:5173 và đăng nhập bằng tài khoản ACTIVE đã tạo từ backend. Với database mới chưa có ADMIN hoạt động, dùng `python -m backend.bootstrap_admin` tại thư mục gốc. Không dùng tài khoản demo cũ của React.

Vite chuyển các đường dẫn quản lý `/api/*`, cơ sở vật chất, điện nước, bảo trì và `/health` đến máy chủ phát triển tại `127.0.0.1:3000`. Khi muốn gọi trực tiếp API Gateway từ máy cá nhân, đặt `VITE_API_BASE_URL` bằng URL stage (có hoặc không có hậu tố `/api`) trước khi khởi động Vite. Đặt `CORS_ORIGIN` của backend đúng origin của frontend khi gọi chéo tên miền.

[Minh chứng tích hợp và triển khai giao diện tuần 4](../evidence/week-04/README.md#giao-diện-react)

## Kiểm tra nhanh

1. Đăng nhập ADMIN. Tổng quan lấy số phòng và số chỗ từ v_room_availability. Tỷ lệ lấp đầy bằng số sinh viên đang ở chia tổng sức chứa. Bộ lọc năm chỉ áp dụng cho lượt nhận phòng theo check_in_at.
2. Vào Tài khoản, tạo người dùng STUDENT với mật khẩu từ 12 đến 128 ký tự. Trong Sinh viên, chọn Thêm sinh viên và liên kết tài khoản đó. Chỉ tài khoản sinh viên đang hoạt động, chưa có hồ sơ mới xuất hiện trong danh sách này.
3. Đăng nhập sinh viên ở cửa sổ riêng. Kiểm tra phòng từ hợp đồng, thông báo của chính mình và chỉnh sửa họ tên, số điện thoại. Tải lại để kiểm tra dữ liệu đã lưu. STAFF có thể quản lý hồ sơ sinh viên nhưng không thấy trang quản lý tài khoản.
4. Khóa tài khoản thử bằng ADMIN. Ở cửa sổ sinh viên, truy vấn tiếp theo sẽ trả 401 và đưa người dùng về đăng nhập. Mở lại tài khoản nếu cần.

JWT được lưu trong sessionStorage của tab. Backend kiểm tra vai trò và trạng thái tài khoản trên từng yêu cầu. Đăng xuất xóa token trong tab. Khi token hết hạn sau 15 phút hoặc bị thu hồi, cần đăng nhập lại.

## Kiểm thử

Chạy `npm test` và `npm run build` trong thư mục `frontend`. Kiểm tra các đường dẫn local từ thư mục gốc bằng `python -m pytest tests/test_local_routes.py -q`.

Từ thư mục gốc chạy `python -m pytest tests/test_management.py -q`. Theo mặc định test sử dụng SQLite cô lập. Xem hướng dẫn backend để chạy kiểm thử MySQL với tài khoản riêng có quyền tạo database thử nghiệm và tạo view.

## Thanh toán giả lập

Sinh viên mở **Thanh toán** ở menu chính hoặc vào **Đơn đăng ký → Xem hóa đơn → Thanh toán**. Chọn kỳ, kiểm tra các khoản phí và xác nhận. [API thanh toán](../docs/architecture/payment-api.md) lấy toàn bộ số tiền từ hóa đơn và ghi dữ liệu vào cơ sở dữ liệu thử nghiệm. Không có chuyển tiền thật.

- Chỉ sinh viên sở hữu hóa đơn chưa thanh toán mới có thể xác nhận. Hóa đơn đã hủy, đã thanh toán hoặc có giao dịch đang xử lý sẽ không có nút xác nhận.
- Nếu mất phản hồi hoặc gặp lỗi 503, chọn **Thử lại** trong cùng tab. Giao diện giữ khóa `Idempotency-Key` theo tài khoản và hóa đơn. Sau kết quả `FAILED`, lần thanh toán mới dùng khóa mới.
- Trong **Lịch sử giao dịch**, tìm theo mã hóa đơn hoặc mã giao dịch, lọc trạng thái và nhấn vào mã để xem chi tiết. Giờ thanh toán hiển thị theo giờ Việt Nam. ADMIN và STAFF chỉ có quyền tra cứu trên trang này.

### Minh chứng trên AWS

1. Mở CloudFormation tại `us-east-1`, chọn stack `sdms-dev`. Lấy `ApiUrl` trong **Outputs** và kiểm tra `CorsOrigin` trong **Parameters**. Dùng đúng địa chỉ trang web đã cấu hình, kể cả tên máy và cổng.
2. Từ thư mục `frontend`, dừng Vite cũ. Trong PowerShell, chạy các lệnh dưới đây rồi dán nguyên `ApiUrl` có stage khi được hỏi. Với `CorsOrigin` là `http://localhost:5173`, thay lệnh cuối bằng `npm run dev -- --host localhost`. Với `http://127.0.0.1:5173`, giữ nguyên lệnh.

~~~powershell
npm ci
node --test
$env:VITE_API_BASE_URL = Read-Host "ApiUrl"
npm run dev
~~~

3. Đăng nhập bằng tài khoản sinh viên thử nghiệm. Mở **F12 → Network → Fetch/XHR**, bật **Preserve log** và lọc `payments`. Kiểm tra tên miền API Gateway và stage. Nếu yêu cầu đi đến `127.0.0.1:5173/api`, hãy kiểm tra lại biến môi trường và khởi động lại Vite.
4. Chọn hóa đơn chưa thanh toán. Chụp ảnh trước khi xác nhận vì thao tác thành công sẽ đổi trạng thái hóa đơn trên RDS. Nếu chưa có hóa đơn, ADMIN vào **Duyệt lưu trú → Xem hóa đơn → Lập hóa đơn** ở một hợp đồng đã nhận phòng và chọn kỳ chưa lập.
5. Ghi lại các bước dưới đây trên cùng một hóa đơn. Dùng dữ liệu thử, che thông tin cá nhân và không đưa JWT, mật khẩu, khóa chống trùng hay tệp HAR vào Git.

| Ảnh gợi ý | Nội dung cần thấy |
| --- | --- |
| `01-invoice-unpaid.png` | Kỳ, mã hóa đơn, tổng cộng và trạng thái Chưa thanh toán |
| `02-payment-confirm.png` | Hộp thoại xác nhận và phương thức giả lập |
| `03-payment-created.png` | Yêu cầu POST đến `/api/payments`, HTTP 201 và thẻ Response có `SUCCESS`, `invoice_id`, `amount`, `transaction_code` |
| `04-payment-receipt.png` | Mã hóa đơn và mã giao dịch trên thông báo thành công |
| `05-invoice-paid.png` | Tải lại trang, mở lại Thanh toán và chọn đúng kỳ. Hóa đơn đã thanh toán, có giao dịch trong lịch sử |
| `06-payment-review.png` | ADMIN hoặc STAFF tìm đúng mã giao dịch và mở chi tiết |
| `07-payment-replay.png` | Gửi lại chính POST vừa tạo với cùng tài khoản, cùng body và cùng `Idempotency-Key` trong công cụ kiểm thử API. HTTP 200 và mã giao dịch giống lần đầu |
| `08-payment-rds.png` | Kết quả truy vấn RDS bên dưới sau khi gửi lại |

Để kiểm tra ảnh 07 bằng Postman, dùng một yêu cầu cục bộ với phương thức `POST` và URL giống yêu cầu ở ảnh 03. Dùng Bearer token của sinh viên thử nghiệm còn hiệu lực. Thêm header `Idempotency-Key` với đúng giá trị trong Request Headers của lần đầu. Trong **Body → raw → JSON**, nhập `{"invoice_id": 5}` và thay `5` bằng số `invoice_id` thật trong Response. Không dùng ID hợp đồng thay cho ID hóa đơn. Chỉ chụp phần kết quả, không lưu hoặc chia sẻ thông tin xác thực.

Trong MySQL Workbench đang kết nối đúng cơ sở dữ liệu RDS của lab, thay `INV-...` bằng mã đầy đủ trên giao diện. Kết quả mong đợi là `PAID`, `success_count = 1`, mã giao dịch khớp và `paid_amount = total_amount`.

~~~sql
SELECT i.id, i.invoice_code, i.status, i.total_amount,
       COUNT(p.id) AS success_count,
       MAX(p.transaction_code) AS transaction_code,
       SUM(p.amount) AS paid_amount
FROM invoices AS i
LEFT JOIN payments AS p ON p.invoice_id = i.id AND p.status = 'SUCCESS'
WHERE i.invoice_code = 'INV-...'
GROUP BY i.id, i.invoice_code, i.status, i.total_amount;
~~~
