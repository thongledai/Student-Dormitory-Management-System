# Tuần 4 · Kiểm tra giao diện với API trên AWS

## Nhiệm vụ 1 · Tích hợp API

Các ảnh 07 trở đi dưới đây là **danh sách cần chụp**. Dùng tài khoản và dữ liệu thử nghiệm. Giữ cùng một phòng, sinh viên, hợp đồng và tháng trong suốt quá trình để đối chiếu được kết quả.

### Chuẩn bị

1. Mở AWS CloudFormation tại `us-east-1`, chọn stack của nhóm (thường là `sdms-dev`). Sao chép **Outputs → ApiUrl** gồm cả stage, kiểm tra **Parameters → CorsOrigin**. Dùng URL gốc của stage, tránh dán URL kết thúc bằng `/health`.
2. Mở PowerShell tại thư mục gốc của dự án trên nhánh tích hợp. Ví dụ dưới đây dành cho `CorsOrigin` bằng `http://localhost:5173`. Nếu cấu hình là `http://127.0.0.1:5173`, thay lệnh cuối bằng `npm run dev` và mở đúng địa chỉ đó.

```powershell
git branch --show-current
git log -1 --oneline
cd frontend
npm ci
npm test
npm run build
$env:VITE_API_BASE_URL = Read-Host "ApiUrl"
npm run dev -- --host localhost
```

3. Mở ba phiên trình duyệt riêng cho ADMIN, STAFF, STUDENT. Có thể dùng Edge, Edge InPrivate và Chrome. Đăng nhập trước khi mở **F12 → Network → Fetch/XHR**. Bật **Preserve log**, thêm các cột **Domain**, **Method**, **Status** nếu thiếu. Kiểm tra miền `execute-api.us-east-1.amazonaws.com`. Nếu thấy request đi tới Vite, dừng Vite rồi chạy lại trong cùng PowerShell đã đặt biến.
4. Trước mỗi thao tác, xóa các dòng cũ trong Network. Sau khi thao tác, chọn đúng dòng GET, POST, PATCH hoặc PUT và mở **Response** hoặc **Preview**. Dùng **Win + Shift + S** để lấy cả kết quả trên giao diện và phản hồi. Với DELETE 204, chụp trạng thái cùng danh sách đã tải lại. Không chụp mật khẩu, nội dung đăng nhập, JWT, khóa chống trùng, dữ liệu cá nhân thật hoặc xuất HAR lên Git.

### Các ảnh đề xuất

Lưu vào thư mục `evidence/week-04/frontend/`. Các mã HTTP dưới đây là kết quả mong đợi khi thao tác thành công.

| Tên ảnh | Vai trò và thao tác | Nội dung cần thấy |
| --- | --- | --- |
| `07-api-health.png` | ADMIN → Thông tin cá nhân → Kiểm tra kết nối | GET `/health` 200, `UP`, `CONNECTED` và miền API Gateway |
| `08-student.png` | ADMIN → Tài khoản → tạo STUDENT, vào Sinh viên → thêm hồ sơ và chọn tài khoản vừa tạo | POST `/api/students` 201, mã sinh viên thử nghiệm |
| `09-room-summary.png` | ADMIN → Cơ sở vật chất → Phòng. Chọn phòng thử có giường hoạt động, giới tính phù hợp và còn chỗ | GET `/rooms/summary` 200, số chỗ và danh sách phòng |
| `10-registration.png` | STUDENT → Tra cứu phòng → Đăng ký → Gửi đơn đăng ký. Chọn ngày bắt đầu thuộc tháng hiện tại và ngày kết thúc ở tháng sau | POST `/api/registrations` 201, mã đơn và `PENDING` |
| `11-reservation.png` | STAFF → Duyệt lưu trú → Duyệt và phân giường → Xác nhận | PATCH `/api/registrations/{id}` 200, trạng thái đã duyệt, giường và hợp đồng đã giữ chỗ |
| `12-checkin.png` | STAFF → Xác nhận nhận phòng → Xác nhận | PATCH `/api/contracts/{id}` 200, `ACTIVE` và `check_in_at` |
| `13-invoice.png` | STAFF → Xem hóa đơn → Lập hóa đơn tháng hiện tại, để trống điện nước | POST `/api/invoices` 201, mã hóa đơn, `UNPAID` và tổng ban đầu |
| `14-reading.png` | STAFF → Điện nước → kiểm tra đơn giá có hiệu lực, vào Chỉ số và phân bổ → Thêm chỉ số cho phòng và tháng vừa chọn | POST `/utility-readings` 201, chỉ số, đơn giá và tổng tiền phòng cho dịch vụ đó |
| `15-allocation.png` | STAFF → Phân bổ → Chia đều → Lưu phân bổ | PUT `/utility-readings/{id}/allocations` 200, mã hợp đồng và số tiền được chia |
| `16-invoice-updated.png` | STUDENT → Đơn đăng ký → Xem hóa đơn → Chi tiết hóa đơn | GET `/api/invoices/{id}` 200, cùng mã ở ảnh 13, khoản điện hoặc nước và tổng sau phân bổ |
| `17-maintenance.png` | STUDENT → Bảo trì → Thêm yêu cầu bảo trì → Gửi yêu cầu | POST `/maintenance-requests` 201, mã phiếu và `OPEN` |
| `18-resolved.png` | STAFF → Bảo trì → sửa đúng phiếu → Tôi nhận xử lý → Đã xử lý → nhập kết quả → Lưu thay đổi | PATCH `/maintenance-requests/{id}` 200, `RESOLVED` và kết quả |
| `19-student-result.png` | STUDENT → Bảo trì → Làm mới → nhấn tiêu đề phiếu | GET `/maintenance-requests/{id}` 200, cùng kết quả với ảnh 18, chỉ có quyền xem |

Chọn phòng thử chưa có chỉ số tháng này. Nếu chưa có đơn giá phù hợp, thêm đơn giá có hiệu lực từ tháng này. Nếu có kỳ trước, chỉ số cũ phải bằng chỉ số mới của kỳ đó. Khi thử với một hợp đồng, có thể dùng 10 kWh và đơn giá 2.000 đ/kWh để đối chiếu mức tăng 20.000 đ. Nếu có nhiều hợp đồng, đối chiếu phần của từng hợp đồng. **Phân bổ thay toàn bộ danh sách cho chỉ số đang chọn**. Không dùng kỳ đã thanh toán hoặc đang xử lý thanh toán. Chỉ trả phòng sau khi đã chụp phần báo hỏng.

Có thể bổ sung ảnh ADMIN tạo một tòa nhà thử chưa liên kết với phòng, đổi tên bằng **Lưu thay đổi** (PATCH), đổi địa chỉ bằng **Lưu toàn bộ** (PUT) rồi xóa đúng tòa thử (DELETE 204). Không xóa dữ liệu dùng chung.

## Nhiệm vụ 2 · Thanh toán giả lập

Các ảnh thanh toán đã có trên nhánh `payment-frontend` được giữ nguyên.

[01 · Hóa đơn chưa thanh toán](01-invoice-unpaid.png) · [02 · Xác nhận](02-payment-confirm.png) · [03 · Tạo giao dịch](03-payment-created.png) · [04 · Hóa đơn đã trả](04-invoice-paid.png) · [05 · Đối soát](05-payment-review.png) · [06 · Kiểm tra RDS](06-payment-rds.png)
