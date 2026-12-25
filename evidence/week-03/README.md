# Minh chứng thực hiện tuần 3

[Báo cáo tuần 3](../../docs/reports/week-03.md) · 60 ảnh minh chứng từ ngày 21/12 đến 25/12/2026.

## Công việc và kết quả chính

- **Build và triển khai AWS** — Build AWS SAM bằng Docker thành công với Python 3.13 (`x86_64`). Template vượt qua `sam validate --lint`. Stack `sdms-dev` tại `us-east-1` đạt trạng thái `UPDATE_COMPLETE` và quản lý 7 hàm Lambda. [SAM template](../../infra/template.yaml)
- **Kiểm tra MySQL trên Amazon RDS** — Cơ sở dữ liệu `dormitory_management` có 17 bảng và view `v_room_availability` để theo dõi số chỗ đã sử dụng, đã giữ và còn trống. Đã kiểm tra cột `users.token_version`. [Schema](../../database/sdms_schema.sql)
- **Kiểm thử API bằng Postman** — `GET /dev/health` trả về `200 OK`, `UP` và `CONNECTED`. Các API đọc Facilities và Management trong bộ ảnh trả về `200 OK`. API danh sách tài khoản trả về `401 Unauthorized` khi thiếu JWT. API đơn giá điện nước trả về danh sách rỗng. Các mã HTTP này phản ánh phản hồi API, trong khi một số ảnh Postman ghi nhận `Test Results 2/3`.
- **Tích hợp React với API Gateway** — Giao diện gọi API Management và Facilities trên stage `dev`. Sinh viên có thể lọc phòng còn chỗ, xem trạng thái từng giường, gửi đơn lưu trú và theo dõi trạng thái. [Cấu hình API](../../frontend/src/api.js)
- **Xử lý đăng ký và nhận phòng** — Sinh viên gửi đơn #11 cho phòng 102, tòa A. Quản trị viên duyệt đơn, phân giường 2 và xác nhận nhận phòng. Hợp đồng #7 chuyển từ **Đã giữ chỗ** sang **Đang lưu trú**.
- **Lập và đối chiếu hóa đơn** — Hóa đơn tháng 12/2026 của hợp đồng #7 có tổng tiền **610.000 đồng**, hạn thanh toán **31/12/2026** và trạng thái **Chưa thanh toán**. Sinh viên xem được cùng hóa đơn. Giao diện cảnh báo khi quản trị viên chọn lại tháng đã lập hóa đơn.
- **Theo dõi AWS Lambda** — Kiểm tra các nhóm log của SDMS trên CloudWatch và xem nhật ký thực thi, thời gian chạy, mức sử dụng bộ nhớ của `ManagementFunction`.

## Ảnh AWS và Postman

| Nội dung | Đường dẫn ảnh |
|---|---|
| Build AWS SAM bằng Docker | [`aws/00-sam-build-success.png`](aws/00-sam-build-success.png) |
| Kiểm tra 17 bảng và cột token_version | [`aws/01-rds-schema-verification.png`](aws/01-rds-schema-verification.png) |
| Dữ liệu và số chỗ trống theo phòng | [`aws/02-rds-data-verification.png`](aws/02-rds-data-verification.png) |
| Stack sdms-dev ở trạng thái UPDATE_COMPLETE | [`aws/03-sam-stack-deployed.png`](aws/03-sam-stack-deployed.png) |
| Các hàm Lambda của SDMS | [`aws/04-lambda-functions.png`](aws/04-lambda-functions.png) |
| API Health trả về UP và CONNECTED | [`aws/05-api-rds-health.png`](aws/05-api-rds-health.png) |
| Danh sách tòa nhà | [`aws/06-facilities-buildings.png`](aws/06-facilities-buildings.png) |
| Danh sách giường và trạng thái sử dụng | [`aws/07-facilities-beds.png`](aws/07-facilities-beds.png) |
| Danh sách loại phòng | [`aws/08-facilities-room-types.png`](aws/08-facilities-room-types.png) |
| Danh sách yêu cầu bảo trì | [`aws/09-facilities-maintenance-requests.png`](aws/09-facilities-maintenance-requests.png) |
| Danh sách phòng và số chỗ trống | [`aws/10-facilities-rooms.png`](aws/10-facilities-rooms.png) |
| Danh sách đơn giá điện nước | [`aws/11-facilities-utility-rates.png`](aws/11-facilities-utility-rates.png) |
| Thống kê trên Dashboard | [`aws/12-management-dashboard.png`](aws/12-management-dashboard.png) |
| Danh sách tài khoản | [`aws/13-management-users.png`](aws/13-management-users.png) |
| Danh sách sinh viên | [`aws/14-management-students.png`](aws/14-management-students.png) |
| Danh sách đơn đăng ký lưu trú | [`aws/15-management-registrations.png`](aws/15-management-registrations.png) |
| Danh sách hợp đồng | [`aws/16-management-contracts.png`](aws/16-management-contracts.png) |
| Danh sách hóa đơn | [`aws/17-management-invoices.png`](aws/17-management-invoices.png) |
| Truy cập danh sách tài khoản khi thiếu JWT | [`aws/18-management-unauthorized.png`](aws/18-management-unauthorized.png) |
| SAM Validate và bảy thư mục Lambda | [`aws/19-sam-validate-template.png`](aws/19-sam-validate-template.png) |
| Các nhóm nhật ký Lambda và RDS trong CloudWatch | [`aws/20-cloudwatch-lambda-log-groups.png`](aws/20-cloudwatch-lambda-log-groups.png) |
| Các sự kiện START, END và REPORT của ManagementFunction | [`aws/21-cloudwatch-management-execution.png`](aws/21-cloudwatch-management-execution.png) |

## Ảnh giao diện React

| Nội dung | Đường dẫn ảnh |
|---|---|
| Tổng quan sau khi đăng nhập và phản hồi của API Management | [`frontend/00-react-management-api.png`](frontend/00-react-management-api.png) |
| React lấy danh sách giường từ API Facilities | [`frontend/01-react-facilities-api.png`](frontend/01-react-facilities-api.png) |
| Danh sách phòng, giá thuê và số chỗ trống | [`frontend/02-react-room-list.png`](frontend/02-react-room-list.png) |
| Lọc phòng còn chỗ tại tòa A | [`frontend/03-react-room-filter.png`](frontend/03-react-room-filter.png) |
| Tình trạng từng giường tại phòng 102, tòa A | [`frontend/04-react-bed-availability.png`](frontend/04-react-bed-availability.png) |
| Tra cứu giường theo phòng tại tòa B | [`frontend/05-react-room-beds-api.png`](frontend/05-react-room-beds-api.png) |
| Thông tin đăng ký lưu trú tại phòng 102, tòa A | [`frontend/06-react-registration-form.png`](frontend/06-react-registration-form.png) |
| Thông báo gửi đơn thành công | [`frontend/07-react-registration-success.png`](frontend/07-react-registration-success.png) |
| Đơn #11 đang chờ duyệt trong tài khoản sinh viên | [`frontend/08-react-registration-pending.png`](frontend/08-react-registration-pending.png) |
| Danh sách đơn chờ duyệt của quản trị viên | [`frontend/09-react-admin-registration-list.png`](frontend/09-react-admin-registration-list.png) |
| Đơn #11 đã duyệt và giường 2 được giữ chỗ | [`frontend/10-react-registration-approval.png`](frontend/10-react-registration-approval.png) |
| Hợp đồng #7 sau khi phân giường trong danh sách đơn | [`frontend/11-react-bed-assignment-contract.png`](frontend/11-react-bed-assignment-contract.png) |
| Hợp đồng #7 chuyển sang trạng thái đang lưu trú | [`frontend/12-react-contract-check-in.png`](frontend/12-react-contract-check-in.png) |
| Hóa đơn tháng 12/2026 trên giao diện quản trị | [`frontend/13-react-invoice-created.png`](frontend/13-react-invoice-created.png) |
| Cảnh báo khi chọn lại tháng đã lập hóa đơn | [`frontend/14-react-duplicate-invoice-validation.png`](frontend/14-react-duplicate-invoice-validation.png) |
| Sinh viên xem hóa đơn của hợp đồng #7 | [`frontend/15-react-student-invoice.png`](frontend/15-react-student-invoice.png) |
| Màn hình đăng nhập của sinh viên | [`frontend/16-react-student-login.png`](frontend/16-react-student-login.png) |
| Đăng nhập thành công qua backend AWS | [`frontend/17-react-login-aws-success.png`](frontend/17-react-login-aws-success.png) |

## Kiểm thử tích hợp MySQL

| Nội dung | Minh chứng |
| --- | --- |
| Chuẩn bị tài khoản thử nghiệm | [Kết nối cục bộ](testing/01-mysql-local-connection.png), [quyền đã cấp](testing/02-mysql-testing-user-grants.png), [kiểm tra quyền](testing/03-mysql-testing-permission-check.png) |
| Hai đơn cùng được xét duyệt khi phòng chỉ còn một chỗ | [Kết quả duyệt đồng thời](testing/04-concurrent-approval-passed.png) |
| Kiểm thử API tòa nhà | [Cơ sở dữ liệu thử nghiệm](testing/05-mysql-test-database.png), [cấu trúc bảng](testing/06-mysql-test-schema.png), [kết quả tích hợp](testing/07-building-integration-passed.png) |

## Thanh toán giả lập

| Nội dung | Minh chứng |
| --- | --- |
| Kiểm tra dữ liệu cục bộ | [Hóa đơn](payment/01-payment-invoice-schema.png), [giao dịch](payment/02-payment-schema.png), [dữ liệu mẫu](payment/03-payment-seed-data.png), [chỉ mục duy nhất](payment/04-payment-unique-indexes.png) |
| Kiểm thử thanh toán | [SQLite – 6 đạt, 3 bỏ qua](payment/05-payment-pytest.png), [MySQL – 9 đạt](payment/06-payment-mysql-concurrency.png) |
| Kiểm thử hồi quy toàn dự án | [89 đạt, 9 bỏ qua](payment/07-payment-regression-test.png) |
| Đối chiếu cấu trúc trên Amazon RDS | [Bảng invoices](payment/08-aws-rds-invoice-schema.png), [bảng payments](payment/09-aws-rds-payment-schema.png), [chỉ mục chống trùng](payment/10-aws-rds-payment-indexes.png) |
| Cập nhật stack trên AWS | [Đóng gói](payment/11-payment-sam-build.png), [kiểm tra mẫu SAM](payment/12-payment-sam-validate.png), [triển khai thành công](payment/13-payment-sam-deploy.png) |
