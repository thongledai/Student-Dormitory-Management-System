# Minh chứng thực hiện tuần 4

Tuần 4 có 65 ảnh minh chứng trong 5 thư mục. Cột **Commit** dẫn đến lần đầu từng ảnh được thêm vào kho mã.

## Công việc và kết quả chính

- [Giao diện React](#giao-diện-react) (43 ảnh) — Tích hợp API, kiểm tra các nghiệp vụ quản lý ký túc xá và triển khai trên AWS Amplify.
- [Kiểm thử với MySQL](#kiểm-thử-với-mysql) (3 ảnh) — Chạy bộ kiểm thử pytest với cơ sở dữ liệu MySQL riêng.
- [API thanh toán](#api-thanh-toán) (7 ảnh) — Kiểm tra cách API xử lý yêu cầu gửi lại và đối chiếu giao dịch trên Amazon RDS.
- [Giám sát AWS](#giám-sát-aws) (3 ảnh) — Kiểm tra tài nguyên, nhật ký và chỉ số Lambda trên CloudWatch.
- [Tối ưu tài nguyên AWS](#tối-ưu-tài-nguyên-aws) (9 ảnh) — Rà soát cấu hình, điều chỉnh thời gian lưu nhật ký và dọn dẹp hàm Lambda không sử dụng.

## Giao diện React

### Thanh toán giả lập và đối soát

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Hóa đơn chưa thanh toán | [`01-invoice-unpaid.png`](frontend/01-invoice-unpaid.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Xác nhận thanh toán giả lập | [`02-payment-confirm.png`](frontend/02-payment-confirm.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Giao dịch vừa tạo | [`03-payment-created.png`](frontend/03-payment-created.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Hóa đơn sau khi thanh toán | [`04-invoice-paid.png`](frontend/04-invoice-paid.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Đối soát giao dịch trên giao diện | [`05-payment-review.png`](frontend/05-payment-review.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |
| Kiểm tra dữ liệu thanh toán trên Amazon RDS | [`06-payment-rds.png`](frontend/06-payment-rds.png) | [`ffc29fb`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/ffc29fb0e999e4c0370950a40c88316fa3a8cd30) |

### Kết nối API và quản lý cơ sở vật chất

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Trạng thái API và kết nối cơ sở dữ liệu | [`07-api-health.png`](frontend/07-api-health.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin tòa nhà mới | [`08a-create-building-form.png`](frontend/08a-create-building-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi thêm tòa nhà | [`08b-building-created.png`](frontend/08b-building-created.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Chỉnh sửa thông tin tòa nhà | [`09a-update-building-form.png`](frontend/09a-update-building-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Kết quả cập nhật tòa nhà | [`09b-building-updated.png`](frontend/09b-building-updated.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Xác nhận xóa tòa nhà | [`10a-delete-building-confirmation.png`](frontend/10a-delete-building-confirmation.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi xóa tòa nhà | [`10b-building-deleted.png`](frontend/10b-building-deleted.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin loại phòng | [`11a-add-room-type-form.png`](frontend/11a-add-room-type-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi thêm loại phòng | [`11b-room-type-added.png`](frontend/11b-room-type-added.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin phòng mới | [`12a-add-room-form.png`](frontend/12a-add-room-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách sau khi thêm phòng | [`12b-room-added.png`](frontend/12b-room-added.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập thông tin giường và chọn phòng | [`13a-add-bed-to-room-form.png`](frontend/13a-add-bed-to-room-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách giường trong phòng | [`13b-bed-added-to-room.png`](frontend/13b-bed-added-to-room.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Thống kê tình trạng phòng và số chỗ trống | [`14a-room-status-and-vacancies.png`](frontend/14a-room-status-and-vacancies.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Đối chiếu số chỗ trống sau khi thêm giường | [`14b-room-status-and-vacancies.png`](frontend/14b-room-status-and-vacancies.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |

### Tạo hồ sơ sinh viên

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Nhập thông tin sinh viên | [`15a-add-student-form.png`](frontend/15a-add-student-form.png) | [`16dccb1`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/16dccb192307d352e2d5ad1c2fd174c441e88b8e) |
| Kết quả tạo hồ sơ sinh viên | [`15b-student-created.png`](frontend/15b-student-created.png) | [`16dccb1`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/16dccb192307d352e2d5ad1c2fd174c441e88b8e) |

### Điện nước và hóa đơn

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Nhập đơn giá điện nước | [`16a-add-utility-rate-form.png`](frontend/16a-add-utility-rate-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Kết quả thêm đơn giá | [`16b-utility-rate-added.png`](frontend/16b-utility-rate-added.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách đơn giá điện nước | [`16c-electricity-and-water-rates.jpg`](frontend/16c-electricity-and-water-rates.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Nhập chỉ số tiêu thụ điện | [`17a-record-electricity-reading-form.png`](frontend/17a-record-electricity-reading-form.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Kết quả ghi chỉ số điện | [`17b-electricity-reading-recorded.png`](frontend/17b-electricity-reading-recorded.png) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Danh sách chỉ số điện theo phòng | [`17c-electricity-readings.jpg`](frontend/17c-electricity-readings.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Phân bổ tiền điện cho từng hợp đồng lưu trú | [`18-allocate-electricity-costs-by-contract.jpg`](frontend/18-allocate-electricity-costs-by-contract.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Hóa đơn tự động cập nhật sau khi phân bổ tiền điện | [`19-invoice-updated-after-electricity-allocation.jpg`](frontend/19-invoice-updated-after-electricity-allocation.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |

### Bảo trì, tài khoản và trả phòng

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Sinh viên gửi yêu cầu bảo trì | [`20-student-maintenance-request.jpg`](frontend/20-student-maintenance-request.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Quản trị viên tiếp nhận và xử lý yêu cầu bảo trì | [`21-admin-maintenance-resolution.jpg`](frontend/21-admin-maintenance-resolution.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Sinh viên xem kết quả xử lý bảo trì | [`22-student-maintenance-result.jpg`](frontend/22-student-maintenance-result.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Màn hình đăng nhập sau khi đổi mật khẩu | [`23-login-after-password-change.jpg`](frontend/23-login-after-password-change.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |
| Xác nhận trả phòng và kết thúc hợp đồng lưu trú | [`24-checkout-and-contract-termination.jpg`](frontend/24-checkout-and-contract-termination.jpg) | [`495ddd7`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/495ddd7ca5fe5574409e8644d37a23adf98132fc) |

### Triển khai giao diện trên AWS Amplify

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Kiểm tra kết quả triển khai trên AWS Amplify | [`25-amplify-verify.png`](frontend/25-amplify-verify.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Thông tin ứng dụng trên AWS Amplify | [`26-amplify-app.png`](frontend/26-amplify-app.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Trạng thái triển khai giao diện React | [`27-amplify-deployment.png`](frontend/27-amplify-deployment.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Quy tắc viết lại đường dẫn trên Amplify | [`28-amplify-rewrites.png`](frontend/28-amplify-rewrites.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Trang đăng nhập trên tên miền Amplify | [`29-frontend-online-login.png`](frontend/29-frontend-online-login.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Yêu cầu API từ bảng điều khiển trực tuyến | [`30-frontend-online-dashboard-api.png`](frontend/30-frontend-online-dashboard-api.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |
| Kiểm tra trạng thái API và kết nối Amazon RDS | [`31-frontend-online-api-health.png`](frontend/31-frontend-online-api-health.png) | [`e5c9797`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/e5c9797c3069c541fa20f77add0aa790e41a9a38) |

## Kiểm thử với MySQL

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Kết quả chạy pytest ban đầu | [`01-pytest-baseline.png`](testing/01-pytest-baseline.png) | [`1d6d45d`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/1d6d45d676b1a9eed679754e9dde5d199378a71d) |
| Cơ sở dữ liệu MySQL dành cho kiểm thử | [`02-mysql-test-database.png`](testing/02-mysql-test-database.png) | [`1d6d45d`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/1d6d45d676b1a9eed679754e9dde5d199378a71d) |
| Tất cả kiểm thử pytest với MySQL đều đạt | [`03-pytest-full-mysql-passed.png`](testing/03-pytest-full-mysql-passed.png) | [`1d6d45d`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/1d6d45d676b1a9eed679754e9dde5d199378a71d) |

## API thanh toán

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Tạo hồ sơ sinh viên thử nghiệm | [`01-create-test-student.png`](payment/01-create-test-student.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| Đăng nhập thành công bằng tài khoản sinh viên thử nghiệm | [`02-test-student-login-success.png`](payment/02-test-student-login-success.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| Tạo hóa đơn thử nghiệm | [`03-create-test-invoice.png`](payment/03-create-test-invoice.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| Tạo giao dịch thanh toán (HTTP 201) | [`04-payment-created-201.png`](payment/04-payment-created-201.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| Gửi lại yêu cầu và nhận kết quả giao dịch đã tạo (HTTP 200) | [`05-payment-replay-200.png`](payment/05-payment-replay-200.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| Từ chối thanh toán trùng (HTTP 409) | [`06-payment-duplicate-409.png`](payment/06-payment-duplicate-409.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| Đối chiếu dữ liệu trên Amazon RDS để xác nhận giao dịch chỉ được ghi một lần | [`07-rds-idempotency-verification.png`](payment/07-rds-idempotency-verification.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |

## Giám sát AWS

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Xác minh tài nguyên đã triển khai trên AWS | [`01-aws-resource-verification.png`](aws/01-aws-resource-verification.png) | [`567e770`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/567e770bdf22d5517851e915772bb5eb4cbb1f6d) |
| Xem nhật ký của dịch vụ quản lý trên CloudWatch Logs | [`02-cloudwatch-management-logs.png`](aws/02-cloudwatch-management-logs.png) | [`567e770`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/567e770bdf22d5517851e915772bb5eb4cbb1f6d) |
| Theo dõi chỉ số Lambda trên CloudWatch | [`03-cloudwatch-lambda-metrics.png`](aws/03-cloudwatch-lambda-metrics.png) | [`567e770`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/567e770bdf22d5517851e915772bb5eb4cbb1f6d) |

## Tối ưu tài nguyên AWS

| Nội dung | Đường dẫn ảnh | Commit |
|---|---|---|
| Kiểm tra cấu hình Amazon RDS | [`01-rds-configuration.png`](optimization/01-rds-configuration.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Kiểm tra cấu hình AWS Lambda | [`02-lambda-configuration.png`](optimization/02-lambda-configuration.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Thời gian lưu nhật ký CloudWatch trước khi điều chỉnh | [`03-cloudwatch-retention-before.png`](optimization/03-cloudwatch-retention-before.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Thời gian lưu nhật ký CloudWatch sau khi điều chỉnh | [`04-cloudwatch-retention-after.png`](optimization/04-cloudwatch-retention-after.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Rà soát các bản chụp nhanh của Amazon RDS | [`05-rds-snapshot-audit.png`](optimization/05-rds-snapshot-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Kiểm tra NAT Gateway | [`06-nat-gateway-audit.png`](optimization/06-nat-gateway-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Rà soát tài nguyên do CloudFormation quản lý | [`07-cloudformation-resource-audit.png`](optimization/07-cloudformation-resource-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Kiểm tra hàm Lambda khởi tạo cơ sở dữ liệu | [`08-db-init-lambda-audit.png`](optimization/08-db-init-lambda-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| Dọn dẹp hàm Lambda không còn sử dụng | [`09-unused-lambda-cleanup.png`](optimization/09-unused-lambda-cleanup.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
