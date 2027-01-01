# Minh chứng thực hiện tuần 4

[Báo cáo tuần 4](../../docs/reports/week-04.md) · [Kịch bản trình diễn](../../docs/reports/week-04.md#kịch-bản-trình-diễn) · [Hướng dẫn kiểm thử](../../README.md#kiểm-thử)

Tuần 4 có **65 ảnh minh chứng** trong 5 thư mục. Cột **Commit** dẫn đến lần đầu từng ảnh được thêm vào kho mã.

## Công việc và kết quả chính

- [Giao diện React](#giao-diện-react) (43 ảnh) — 36 ảnh tích hợp API và kiểm tra nghiệp vụ, 7 ảnh [triển khai trên AWS Amplify](#triển-khai-giao-diện-trên-aws-amplify).
- [Kiểm thử với MySQL](#kiểm-thử-với-mysql) (3 ảnh) — Chạy bộ kiểm thử pytest với cơ sở dữ liệu MySQL riêng.
- [API thanh toán](#thanh-toán-qua-api-gateway) (7 ảnh) — Kiểm tra cách API xử lý yêu cầu gửi lại và đối chiếu giao dịch trên Amazon RDS.
- [Giám sát AWS](#giám-sát-aws) (3 ảnh) — Kiểm tra tài nguyên, nhật ký và chỉ số Lambda trên CloudWatch.
- [Tối ưu tài nguyên AWS](#tối-ưu-tài-nguyên-aws) (9 ảnh) — Rà soát cấu hình, điều chỉnh thời gian lưu nhật ký và dọn dẹp hàm Lambda không sử dụng.

### Đối chiếu ba hóa đơn

| Hợp đồng | Hóa đơn | Nội dung đối chiếu                                                                    | Kết quả                                                                                                                                     |
| -------- | ------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| #7       | #6      | [Thanh toán từ React](frontend/03-payment-created.png)                                | [RDS ghi nhận một giao dịch 610.000 đồng](frontend/06-payment-rds.png).                                                                     |
| #8       | #7      | [Phân bổ tiền điện phòng 409](frontend/18-allocate-electricity-costs-by-contract.jpg) | [Hóa đơn 700.000 đồng](frontend/19-invoice-updated-after-electricity-allocation.jpg) gồm 600.000 đồng tiền phòng và 100.000 đồng tiền điện. |
| #9       | #8      | [Gửi lại yêu cầu thanh toán](#thanh-toán-qua-api-gateway)                             | [RDS ghi nhận một giao dịch 350.000 đồng](payment/07-rds-idempotency-verification.png).                                                     |

## Giao diện React

[Hướng dẫn chạy React](../../frontend/README.md) · [Triển khai trên AWS Amplify](../../infra/frontend.md)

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

| Nội dung và kết quả | Đường dẫn ảnh | Commit |
|---|---|---|
| **Kết quả chạy pytest ban đầu** — 85 bài đạt, 13 bài cần bật kiểm thử MySQL. | [`01-pytest-baseline.png`](testing/01-pytest-baseline.png) | [`1d6d45d`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/1d6d45d676b1a9eed679754e9dde5d199378a71d) |
| **Dữ liệu mẫu trên MySQL** — Cơ sở dữ liệu thử nghiệm có 10 sinh viên, 5 phòng, 6 hợp đồng và 5 hóa đơn. | [`02-mysql-test-database.png`](testing/02-mysql-test-database.png) | [`1d6d45d`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/1d6d45d676b1a9eed679754e9dde5d199378a71d) |
| **Kiểm thử với MySQL** — 98/98 bài đạt trong 37,67 giây, gồm cả duyệt đơn và thanh toán đồng thời. | [`03-pytest-full-mysql-passed.png`](testing/03-pytest-full-mysql-passed.png) | [`1d6d45d`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/1d6d45d676b1a9eed679754e9dde5d199378a71d) |

### Kiểm tra sau khi hợp nhất

Ngày 31/12/2026, mã nguồn tại `acbaf52` gồm 98 bài trên và 57 bài [kiểm tra định tuyến](../../tests/test_local_routes.py) từ commit `943e168`. Bảng ghi kết quả chạy cục bộ với Python 3.13.6 và Node.js 24.16.0. Các kết quả này được ghi bằng văn bản, tách riêng với ba ảnh trên.

| Thư mục     | Lệnh                                                                 | Kết quả                                                      |
| ----------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| Gốc         | `python -m pytest tests/ -q -rs`                                     | 142 đạt, 13 bỏ qua do chưa bật MySQL, 0 thất bại.            |
| Gốc         | `python -m pytest tests/test_local_routes.py -q -p no:cacheprovider` | 57/57 đạt. Các bài này đã nằm trong lần chạy toàn bộ ở trên. |
| `frontend/` | `npm test`                                                           | 11/11 đạt.                                                   |
| `frontend/` | `npm run build`                                                      | Vite tạo thành công bản build trong `dist/`.                 |

## Thanh toán qua API Gateway

| Nội dung và kết quả | Đường dẫn ảnh | Commit |
|---|---|---|
| **Hồ sơ sinh viên** — Tạo hồ sơ thử nghiệm để kiểm tra quyền sở hữu hóa đơn. | [`01-create-test-student.png`](payment/01-create-test-student.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| **Đăng nhập** — Tài khoản sinh viên thử nghiệm đăng nhập thành công. | [`02-test-student-login-success.png`](payment/02-test-student-login-success.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| **Tạo hóa đơn thử nghiệm** — Hóa đơn #8 ở trạng thái `UNPAID`, tổng tiền 350.000 đồng. | [`03-create-test-invoice.png`](payment/03-create-test-invoice.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| **Thanh toán lần đầu** — HTTP 201, giao dịch #6 có trạng thái `SUCCESS`. | [`04-payment-created-201.png`](payment/04-payment-created-201.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| **Gửi lại cùng khóa** — HTTP 200, hai lần trả về cùng mã giao dịch. | [`05-payment-replay-200.png`](payment/05-payment-replay-200.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| **Gửi khóa khác** — HTTP 409 vì hóa đơn đã thanh toán. | [`06-payment-duplicate-409.png`](payment/06-payment-duplicate-409.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |
| **Đối soát trên RDS** — Hóa đơn `PAID`, `success_count = 1`, số tiền đã trả khớp tổng hóa đơn. | [`07-rds-idempotency-verification.png`](payment/07-rds-idempotency-verification.png) | [`acf8e96`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/acf8e96f3fa8f99a3ef800ad98043ce276fb99c8) |

## Giám sát AWS

| Nội dung và kết quả | Đường dẫn ảnh | Commit |
|---|---|---|
| **Xác minh tài nguyên đã triển khai trên AWS** — Đầu ra CloudFormation của `sdms-dev` và danh sách hàm Lambda tại `us-east-1` trước khi dọn dẹp. | [`01-aws-resource-verification.png`](aws/01-aws-resource-verification.png) | [`567e770`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/567e770bdf22d5517851e915772bb5eb4cbb1f6d) |
| **Xem nhật ký của dịch vụ quản lý trên CloudWatch Logs** — Đối chiếu mã yêu cầu, thời gian chạy, khởi tạo và bộ nhớ sử dụng. | [`02-cloudwatch-management-logs.png`](aws/02-cloudwatch-management-logs.png) | [`567e770`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/567e770bdf22d5517851e915772bb5eb4cbb1f6d) |
| **Theo dõi chỉ số Lambda trên CloudWatch** — 48 lượt gọi, trung bình 461 ms, tối đa 3 lượt thực thi đồng thời. Trong khoảng quan sát, `Errors` và `Throttles` đều bằng 0. | [`03-cloudwatch-lambda-metrics.png`](aws/03-cloudwatch-lambda-metrics.png) | [`567e770`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/567e770bdf22d5517851e915772bb5eb4cbb1f6d) |

## Tối ưu tài nguyên AWS

| Nội dung và kết quả | Đường dẫn ảnh | Commit |
|---|---|---|
| **Kiểm tra cấu hình Amazon RDS** — `db.t3.micro`, 20 GB `gp3`, Single-AZ, lưu bản sao lưu tự động 7 ngày. | [`01-rds-configuration.png`](optimization/01-rds-configuration.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Kiểm tra cấu hình AWS Lambda** — 7 hàm của ứng dụng có 256 MB bộ nhớ và thời gian chờ 30 giây. Hàm khởi tạo có thời gian chờ 120 giây. | [`02-lambda-configuration.png`](optimization/02-lambda-configuration.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Thời gian lưu nhật ký CloudWatch trước khi điều chỉnh** — 8 nhóm log SDMS chưa đặt thời hạn lưu. | [`03-cloudwatch-retention-before.png`](optimization/03-cloudwatch-retention-before.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Thời gian lưu nhật ký CloudWatch sau khi điều chỉnh** — Cả 8 nhóm log có `RetentionDays = 30`. | [`04-cloudwatch-retention-after.png`](optimization/04-cloudwatch-retention-after.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Rà soát các bản chụp nhanh của Amazon RDS** — Hai snapshot thủ công có trạng thái `available`. | [`05-rds-snapshot-audit.png`](optimization/05-rds-snapshot-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Kiểm tra NAT Gateway** — Ảnh chỉ hiển thị lệnh lọc theo VPC, chưa đủ để xác nhận số NAT Gateway. | [`06-nat-gateway-audit.png`](optimization/06-nat-gateway-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Rà soát tài nguyên do CloudFormation quản lý** — Stack `sdms-dev` quản lý 7 hàm Lambda. | [`07-cloudformation-resource-audit.png`](optimization/07-cloudformation-resource-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Kiểm tra hàm Lambda khởi tạo cơ sở dữ liệu** — Hàm nằm ngoài danh sách ở ảnh 07, danh sách `EventSourceMappings` rỗng. | [`08-db-init-lambda-audit.png`](optimization/08-db-init-lambda-audit.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
| **Dọn dẹp hàm Lambda không còn sử dụng** — Thao tác xóa trả HTTP 204. Danh sách còn 7 hàm có tiền tố `sdms-`. | [`09-unused-lambda-cleanup.png`](optimization/09-unused-lambda-cleanup.png) | [`abcb12c`](https://github.com/thongledai/Student-Dormitory-Management-System/commit/abcb12c4a251a4d065925bcec840f96feb36b3ec) |
