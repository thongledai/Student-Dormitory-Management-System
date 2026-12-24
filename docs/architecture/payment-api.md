# Payment API – thanh toán giả lập

## Phạm vi

Sử dụng ManagementFunction đã có và MySQL/InnoDB. Không gửi tiền thật, không gọi cổng thanh toán.
Schema hiện tại đã có khóa UNIQUE cho `idempotency_key`, mã giao dịch và
`successful_invoice_id`; không cần thêm bảng/cột.

## API

Base local: `http://127.0.0.1:3000/api`. Trên AWS dùng ApiUrl theo stage, nối `/api`.

| Method | Path | Quyền |
|---|---|---|
| POST | /payments | STUDENT, hóa đơn của chính mình |
| GET | /payments | STUDENT chỉ giao dịch của mình, ADMIN/STAFF xem toàn bộ |
| GET | /payments/{id} | Phạm vi sở hữu tương tự |

Mọi request yêu cầu JWT Bearer trừ OPTIONS. POST yêu cầu header
`Idempotency-Key` dài 1–64 ký tự ASCII (chữ, số, dấu chấm, gạch ngang,
gạch dưới hoặc dấu hai chấm). Client nên dùng UUID và giữ nguyên key khi retry.
Không đổi hoa/thường của key; MySQL collation có thể coi các biến thể là trùng.
Body chỉ nhận `{"invoice_id": 5}`. Số tiền lấy từ `invoices.total_amount`,
không nhận số tiền do client cung cấp.

- 201: tạo payment SUCCESS và đổi invoice thành PAID.
- 200: key đã dùng với cùng hóa đơn; trả đúng giao dịch cũ, kể cả FAILED hoặc
  PENDING. Không tạo bản ghi mới. Muốn thử lại sau FAILED, dùng key mới.
- 400: thiếu/sai key hoặc body.
- 401: JWT thiếu hoặc không hợp lệ; 403: vai trò không được POST.
- 404: không tìm thấy tài nguyên trong phạm vi được phép.
- 409: key xung đột, invoice không UNPAID, hoặc đã có payment PENDING/SUCCESS.
- 503: DB không sẵn sàng; client retry với chính key cũ.

Không trả idempotency_key trong API. GET hỗ trợ limit/offset theo Management API.
Không hỗ trợ sửa/xóa giao dịch, thanh toán từng phần hoặc xử lý PENDING thành
SUCCESS; đây là thanh toán giả lập thành công ngay trong một transaction.

## Đồng thời và nhất quán

1. Xác thực và khóa invoice bằng SELECT FOR UPDATE, kiểm tra sở hữu.
2. Đọc payment theo key bằng locking read để thấy lần ghi đã commit trong lúc chờ.
3. Replay trước khi kiểm tra trạng thái PAID.
4. Chỉ khi hợp lệ mới INSERT payment SUCCESS và UPDATE invoice PAID.
5. Commit cùng nhau, rollback nếu lỗi. Unique constraints bảo vệ cuối cùng.
6. Nếu InnoDB báo deadlock (1213), retry toàn transaction tối đa hai lần;
   nếu vẫn lỗi trả 503.

## Kiểm thử

`python -m pytest tests/test_payment.py -v` chạy các ca chức năng trên fixture
SQLite cách ly của test_management (không phải bằng chứng row lock MySQL).

Đặt SDMS_TEST_MYSQL=1, SDMS_TEST_USER, SDMS_TEST_PASSWORD, SDMS_TEST_PORT
để dùng fixture MySQL tạo và xóa database kiểm thử riêng. Tài khoản test phải
có quyền tạo/xóa database kiểm thử tạm. Không chạy bằng tài khoản production/RDS.

Chạy lại `python -m pytest tests/test_payment.py -v` để kiểm tra đồng thời
cùng key, khác key cùng hóa đơn, và cùng key khác hóa đơn trên MySQL thật.
