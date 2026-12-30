# Minh chứng thực hiện tuần 4 · Frontend

43 ảnh minh chứng việc tích hợp giao diện React với API và triển khai giao diện trên AWS Amplify. Cột **Commit** dẫn đến lần đầu từng ảnh được thêm vào kho mã.

## Công việc và kết quả chính

- **Thanh toán giả lập** — Theo dõi hóa đơn từ lúc chưa thanh toán đến khi ghi nhận giao dịch và đối soát trên Amazon RDS.
- **Kết nối và cơ sở vật chất** — API báo `UP`, cơ sở dữ liệu báo `CONNECTED`. Bộ ảnh ghi lại thao tác quản lý tòa nhà, loại phòng, phòng, giường và thống kê chỗ trống.
- **Hồ sơ sinh viên** — Nhập thông tin sinh viên và kiểm tra kết quả tạo hồ sơ.
- **Điện nước và hóa đơn** — Thiết lập đơn giá, ghi chỉ số điện, phân bổ chi phí theo hợp đồng và kiểm tra hóa đơn sau khi cập nhật.
- **Bảo trì và lưu trú** — Theo dõi yêu cầu từ lúc sinh viên gửi đến khi nhận kết quả, kiểm tra đăng nhập sau khi đổi mật khẩu và xác nhận trả phòng.
- **Triển khai trên AWS Amplify** — Kiểm tra trang đăng nhập, yêu cầu API từ bảng điều khiển và kết nối của backend với Amazon RDS.

## Thanh toán giả lập và đối soát

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Hóa đơn chưa thanh toán | [`01-invoice-unpaid.png`](01-invoice-unpaid.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Xác nhận thanh toán giả lập | [`02-payment-confirm.png`](02-payment-confirm.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Giao dịch vừa tạo | [`03-payment-created.png`](03-payment-created.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Hóa đơn sau khi thanh toán | [`04-invoice-paid.png`](04-invoice-paid.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Đối soát giao dịch trên giao diện | [`05-payment-review.png`](05-payment-review.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Kiểm tra dữ liệu thanh toán trên Amazon RDS | [`06-payment-rds.png`](06-payment-rds.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |

## Kết nối API và quản lý cơ sở vật chất

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Trạng thái API và kết nối cơ sở dữ liệu | [`07-api-health.png`](07-api-health.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin tòa nhà mới | [`08a-create-building-form.png`](08a-create-building-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi thêm tòa nhà | [`08b-building-created.png`](08b-building-created.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Chỉnh sửa thông tin tòa nhà | [`09a-update-building-form.png`](09a-update-building-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Kết quả cập nhật tòa nhà | [`09b-building-updated.png`](09b-building-updated.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Xác nhận xóa tòa nhà | [`10a-delete-building-confirmation.png`](10a-delete-building-confirmation.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi xóa tòa nhà | [`10b-building-deleted.png`](10b-building-deleted.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin loại phòng | [`11a-add-room-type-form.png`](11a-add-room-type-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi thêm loại phòng | [`11b-room-type-added.png`](11b-room-type-added.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin phòng mới | [`12a-add-room-form.png`](12a-add-room-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi thêm phòng | [`12b-room-added.png`](12b-room-added.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin giường và chọn phòng | [`13a-add-bed-to-room-form.png`](13a-add-bed-to-room-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách giường trong phòng | [`13b-bed-added-to-room.png`](13b-bed-added-to-room.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Thống kê tình trạng phòng và số chỗ trống | [`14a-room-status-and-vacancies.png`](14a-room-status-and-vacancies.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Đối chiếu số chỗ trống sau khi thêm giường | [`14b-room-status-and-vacancies.png`](14b-room-status-and-vacancies.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |

## Tạo hồ sơ sinh viên

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Nhập thông tin sinh viên | [`15a-add-student-form.png`](15a-add-student-form.png) | [`16dccb1`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/16dccb192307d352e2d5ad1c2fd174c441e88b8e) |
| Kết quả tạo hồ sơ sinh viên | [`15b-student-created.png`](15b-student-created.png) | [`16dccb1`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/16dccb192307d352e2d5ad1c2fd174c441e88b8e) |

## Điện nước và hóa đơn

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Nhập đơn giá điện nước | [`16a-add-utility-rate-form.png`](16a-add-utility-rate-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Kết quả thêm đơn giá | [`16b-utility-rate-added.png`](16b-utility-rate-added.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách đơn giá điện nước | [`16c-electricity-and-water-rates.jpg`](16c-electricity-and-water-rates.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập chỉ số tiêu thụ điện | [`17a-record-electricity-reading-form.png`](17a-record-electricity-reading-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Kết quả ghi chỉ số điện | [`17b-electricity-reading-recorded.png`](17b-electricity-reading-recorded.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách chỉ số điện theo phòng | [`17c-electricity-readings.jpg`](17c-electricity-readings.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Phân bổ tiền điện cho từng hợp đồng lưu trú | [`18-allocate-electricity-costs-by-contract.jpg`](18-allocate-electricity-costs-by-contract.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Hóa đơn tự động cập nhật sau khi phân bổ tiền điện | [`19-invoice-updated-after-electricity-allocation.jpg`](19-invoice-updated-after-electricity-allocation.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |

## Bảo trì, tài khoản và trả phòng

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Sinh viên gửi yêu cầu bảo trì | [`20-student-maintenance-request.jpg`](20-student-maintenance-request.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Quản trị viên tiếp nhận và xử lý yêu cầu bảo trì | [`21-admin-maintenance-resolution.jpg`](21-admin-maintenance-resolution.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Sinh viên xem kết quả xử lý bảo trì | [`22-student-maintenance-result.jpg`](22-student-maintenance-result.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Màn hình đăng nhập sau khi đổi mật khẩu | [`23-login-after-password-change.jpg`](23-login-after-password-change.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Xác nhận trả phòng và kết thúc hợp đồng lưu trú | [`24-checkout-and-contract-termination.jpg`](24-checkout-and-contract-termination.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |

## Triển khai giao diện trên AWS Amplify

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Kiểm tra kết quả triển khai trên AWS Amplify | [`25-amplify-verify.png`](25-amplify-verify.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Thông tin ứng dụng trên AWS Amplify | [`26-amplify-app.png`](26-amplify-app.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Trạng thái triển khai giao diện React | [`27-amplify-deployment.png`](27-amplify-deployment.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Quy tắc viết lại đường dẫn trên Amplify | [`28-amplify-rewrites.png`](28-amplify-rewrites.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Trang đăng nhập trên tên miền Amplify | [`29-frontend-online-login.png`](29-frontend-online-login.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Yêu cầu API từ bảng điều khiển trực tuyến | [`30-frontend-online-dashboard-api.png`](30-frontend-online-dashboard-api.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Kiểm tra trạng thái API và kết nối Amazon RDS | [`31-frontend-online-api-health.png`](31-frontend-online-api-health.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
