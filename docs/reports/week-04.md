# BÁO CÁO TIẾN ĐỘ ĐỒ ÁN – TUẦN 04

**Sinh viên thực hiện**

| Họ và tên     | Mã số sinh viên |
| ------------- | --------------- |
| Lê Châu Dưỡng | 24110189        |
| Lê Đại Thông  | 24110344        |

**Môn học:** Điện toán đám mây

**Đề tài:** Student Dormitory Management System – Hệ thống quản lý ký túc xá sinh viên trên AWS

**Thời gian báo cáo:** 28/12/2026 – 31/12/2026

**Repository:** https://github.com/thongledai/Student-Dormitory-Management-System

## 1. Mục tiêu tuần 4

Theo [kế hoạch cuối tuần 3](week-03.md#6-kế-hoạch-tuần-4), nhóm tập trung vào bốn mục tiêu sau.

- Tích hợp toàn bộ API nghiệp vụ vào giao diện React theo quyền của quản trị viên, nhân viên và sinh viên.
- Hoàn thiện giao diện thanh toán giả lập, kiểm tra yêu cầu thanh toán gửi lại và đối chiếu giao dịch trên Amazon RDS.
- Chạy lại các bài kiểm thử cần MySQL, theo dõi hoạt động của Lambda trên CloudWatch và rà soát tài nguyên AWS.
- Triển khai Frontend trên AWS Amplify Hosting và biên soạn tài liệu sử dụng hệ thống cho từng vai trò.

## 2. Công việc đã thực hiện

### 2.1. Kiểm tra và tối ưu tài nguyên trên AWS

Nhóm kiểm tra [tài nguyên của stack `sdms-dev`](../../evidence/week-04/aws/01-aws-resource-verification.png) tại `us-east-1` và đối chiếu [nhật ký thực thi](../../evidence/week-04/aws/02-cloudwatch-management-logs.png) với [các chỉ số trên CloudWatch](../../evidence/week-04/aws/03-cloudwatch-lambda-metrics.png). Trong khoảng thời gian theo dõi, `ManagementFunction` nhận 48 lượt gọi, thời gian chạy trung bình 461 ms. CloudWatch không ghi nhận lỗi thực thi hoặc lượt gọi bị giới hạn.

| Hạng mục         | Kết quả kiểm tra                                                                                                                                                                                                                                                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AWS Lambda       | Nhóm đối chiếu [7 hàm do CloudFormation quản lý](../../evidence/week-04/optimization/07-cloudformation-resource-audit.png) với [hàm khởi tạo `sdms-db-init`](../../evidence/week-04/optimization/08-db-init-lambda-audit.png) nằm ngoài stack. Sau khi [xóa hàm khởi tạo](../../evidence/week-04/optimization/09-unused-lambda-cleanup.png), ứng dụng còn 7 hàm Lambda. |
| Amazon RDS MySQL | [Cơ sở dữ liệu](../../evidence/week-04/optimization/01-rds-configuration.png) sử dụng `db.t3.micro`, Single-AZ, 20 GB `gp3` và lưu bản sao lưu tự động trong 7 ngày. Nhóm ghi nhận [hai bản chụp nhanh thủ công](../../evidence/week-04/optimization/05-rds-snapshot-audit.png).                                                                                        |
| CloudWatch Logs  | Nhóm điều chỉnh thời hạn lưu của 8 nhóm nhật ký Lambda từ [không giới hạn](../../evidence/week-04/optimization/03-cloudwatch-retention-before.png) thành [30 ngày](../../evidence/week-04/optimization/04-cloudwatch-retention-after.png).                                                                                                                              |

### 2.2. Tích hợp các API nghiệp vụ vào giao diện React

Nhóm cập nhật [cấu hình React](../../frontend/src/api.js) để gọi các API quản lý nghiệp vụ và cơ sở vật chất theo từng vai trò. Sau khi [kiểm tra kết nối với AWS](../../evidence/week-04/frontend/07-api-health.png), quản trị viên [thêm](../../evidence/week-04/frontend/08b-building-created.png), [cập nhật](../../evidence/week-04/frontend/09b-building-updated.png) và [xóa tòa nhà](../../evidence/week-04/frontend/10b-building-deleted.png) thử nghiệm. Nhóm tiếp tục tạo [loại phòng](../../evidence/week-04/frontend/11b-room-type-added.png), [phòng](../../evidence/week-04/frontend/12b-room-added.png), [giường](../../evidence/week-04/frontend/13b-bed-added-to-room.png) và [hồ sơ sinh viên](../../evidence/week-04/frontend/15b-student-created.png). [Bảng thống kê](../../evidence/week-04/frontend/14b-room-status-and-vacancies.png) hiển thị 7 phòng và 10 chỗ còn nhận đăng ký.

Tại phòng 409, tòa A, quản trị viên nhập [đơn giá điện nước](../../evidence/week-04/frontend/16c-electricity-and-water-rates.jpg), ghi [chỉ số điện](../../evidence/week-04/frontend/17c-electricity-readings.jpg) và [phân bổ tiền điện cho hợp đồng #8](../../evidence/week-04/frontend/18-allocate-electricity-costs-by-contract.jpg). [Hóa đơn #7 phía sinh viên](../../evidence/week-04/frontend/19-invoice-updated-after-electricity-allocation.jpg) hiển thị **700.000 đồng**, gồm 600.000 đồng tiền phòng và 100.000 đồng tiền điện. Sinh viên [gửi phiếu bảo trì #5](../../evidence/week-04/frontend/20-student-maintenance-request.jpg) và [xem kết quả](../../evidence/week-04/frontend/22-student-maintenance-result.jpg) sau khi quản trị viên [ghi nhận việc thay bóng đèn](../../evidence/week-04/frontend/21-admin-maintenance-resolution.jpg). Khi [trả phòng](../../evidence/week-04/frontend/24-checkout-and-contract-termination.jpg), hợp đồng #8 chuyển sang **Đã kết thúc**.

### 2.3. Kiểm thử quy trình thanh toán giả lập trên React

Nhóm bổ sung giao diện thanh toán và tra cứu lịch sử giao dịch cho sinh viên. Để kiểm tra tiếp quy trình lưu trú từ tuần 3, nhóm sử dụng [hóa đơn tháng 12/2026](../../evidence/week-03/frontend/15-react-student-invoice.png) của hợp đồng #7, phát sinh từ đơn đăng ký #11 tại phòng 102, tòa A.

| Bước                 | Thao tác và kết quả                                                                                                           | Minh chứng                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1. Chọn hóa đơn      | Sinh viên mở hóa đơn #6 của hợp đồng #7. Hóa đơn có tổng tiền 610.000 đồng và trạng thái **Chưa thanh toán**.                 | [Chi tiết hóa đơn](../../evidence/week-04/frontend/01-invoice-unpaid.png)     |
| 2. Xác nhận          | Sinh viên kiểm tra số tiền và xác nhận thanh toán giả lập.                                                                    | [Hộp thoại xác nhận](../../evidence/week-04/frontend/02-payment-confirm.png)  |
| 3. Thanh toán        | React gửi `POST /dev/api/payments` qua API Gateway và nhận HTTP 201. Biên nhận hiển thị mã giao dịch và thời điểm thanh toán. | [Biên nhận](../../evidence/week-04/frontend/03-payment-created.png)           |
| 4. Xem hóa đơn       | Sinh viên mở lại hóa đơn #6 và kiểm tra trạng thái **Đã thanh toán**.                                                         | [Hóa đơn sau thanh toán](../../evidence/week-04/frontend/04-invoice-paid.png) |
| 5. Tra cứu giao dịch | Nhóm tìm lại giao dịch trong lịch sử và đối chiếu mã giao dịch với biên nhận.                                                 | [Chi tiết giao dịch](../../evidence/week-04/frontend/05-payment-review.png)   |

[Kết quả truy vấn trên RDS](../../evidence/week-04/frontend/06-payment-rds.png) cho thấy hóa đơn #6 có trạng thái `PAID` và đúng một giao dịch `SUCCESS` theo phương thức `SIMULATED`. Mã giao dịch và số tiền **610.000 đồng** khớp với biên nhận trên React.

### 2.4. Kiểm thử hồi quy trên MySQL và sau khi hợp nhất mã nguồn

Khi chạy `pytest -rs` trên nhánh kiểm thử, nhóm ghi nhận [85 bài đạt và 13 bài bị bỏ qua](../../evidence/week-04/testing/01-pytest-baseline.png). Nhóm kiểm tra [dữ liệu mẫu trên MySQL](../../evidence/week-04/testing/02-mysql-test-database.png) và bật các bài kiểm thử cần kết nối MySQL.

| Trường hợp                                                                                                                                                                                                         | Kết quả                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Kiểm thử tích hợp trên MySQL ngày 30/12                                                                                                                                                                            | [98/98 bài đạt](../../evidence/week-04/testing/03-pytest-full-mysql-passed.png) trong 37,67 giây, gồm cả các trường hợp duyệt đơn và thanh toán đồng thời.                                                                           |
| [Kiểm thử sau khi hợp nhất Pull Request #30](https://github.com/thongledai/Student-Dormitory-Management-System/blob/1852f48bd3a9308e6e3ffde9644528f4e6c6e2f9/evidence/week-04/README.md#kiểm-tra-sau-khi-hợp-nhất) | Ngày 31/12, pytest ghi nhận 142 bài đạt, bao gồm [57 bài kiểm thử định tuyến](../../tests/test_local_routes.py). Lần chạy này bỏ qua 13 bài do chưa bật MySQL. Cả 11 bài kiểm thử Frontend đều đạt và Vite tạo bản build thành công. |

### 2.5. Kiểm thử cơ chế chống thanh toán trùng trên AWS

Nhóm dùng [tài khoản sinh viên thử nghiệm](../../evidence/week-04/payment/02-test-student-login-success.png) và [hóa đơn #8 của hợp đồng #9](../../evidence/week-04/payment/03-create-test-invoice.png) trị giá **350.000 đồng** để kiểm tra [API thanh toán](../architecture/payment-api.md) qua API Gateway.

Khi mất phản hồi, [giao diện React](../../frontend/src/api.js) giữ lại `Idempotency-Key` theo tài khoản và hóa đơn để sinh viên thử lại trong cùng tab trình duyệt. Nhóm gửi ba yêu cầu `POST /api/payments` liên tiếp cho cùng một hóa đơn để kiểm tra cách API xử lý khóa này.

| Yêu cầu thanh toán    | Mã HTTP nhận được                                                  | Dữ liệu sau khi xử lý                                      |
| --------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| Lần đầu với khóa mới  | [201](../../evidence/week-04/payment/04-payment-created-201.png)   | Hệ thống tạo giao dịch #6 với trạng thái `SUCCESS`.        |
| Gửi lại cùng khóa     | [200](../../evidence/week-04/payment/05-payment-replay-200.png)    | API trả lại giao dịch #6 với cùng mã giao dịch và số tiền. |
| Gửi lại với khóa khác | [409](../../evidence/week-04/payment/06-payment-duplicate-409.png) | API từ chối yêu cầu vì hóa đơn đã được thanh toán.         |

Khi [đối chiếu dữ liệu trên RDS](../../evidence/week-04/payment/07-rds-idempotency-verification.png), nhóm ghi nhận hóa đơn #8 đã chuyển sang `PAID`, `success_count = 1` và `paid_amount = total_amount = 350000`. Hai lần gửi lại đều không tạo thêm giao dịch.

### 2.6. Triển khai Frontend trên AWS và hoàn thiện tài liệu sử dụng

Ngày 30/12, nhóm triển khai [website SDMS](https://dev.d36u7u9egxngnr.amplifyapp.com) trên nhánh `dev` của [ứng dụng `sdms-dev-web`](../../evidence/week-04/frontend/26-amplify-app.png) và cấu hình [16 quy tắc chuyển tiếp](../../evidence/week-04/frontend/28-amplify-rewrites.png) đến API Gateway. [AWS Amplify Hosting](../../evidence/week-04/frontend/27-amplify-deployment.png) ghi nhận trạng thái `SUCCEED`. Sau khi quản trị viên [đăng nhập](../../evidence/week-04/frontend/29-frontend-online-login.png), [`GET /api/dashboard`](../../evidence/week-04/frontend/30-frontend-online-dashboard-api.png) trả HTTP 200. [Mục Kiểm tra kết nối](../../evidence/week-04/frontend/31-frontend-online-api-health.png) hiển thị API `UP` và cơ sở dữ liệu `CONNECTED`.

Nhóm bổ sung [hướng dẫn chung](../user-guide.md) về đăng nhập, đổi mật khẩu và xử lý lỗi. Tài liệu dành cho [quản trị viên](../user-guide-admin.md) và [nhân viên](../user-guide-staff.md) hướng dẫn quản lý lưu trú, điện nước, hóa đơn và bảo trì. [Tài liệu dành cho sinh viên](../user-guide-student.md) hướng dẫn tìm phòng, gửi đơn, thanh toán và tra cứu giao dịch. Nhóm liên kết cả bốn tài liệu trong [README của dự án](../../README.md).

### 2.7. Quản lý mã nguồn

Ngày 30/12, nhóm hợp nhất năm Pull Request vào mã nguồn dự án.

- Pull Request #28 bổ sung giao diện thanh toán giả lập và tra cứu lịch sử giao dịch. Pull Request #29 tích hợp các API nghiệp vụ vào React theo từng vai trò.
- Pull Request #30 bổ sung minh chứng kiểm thử MySQL, thanh toán và giám sát AWS. Hai Pull Request #31 và #32 lần lượt bổ sung phần triển khai Frontend trên AWS Amplify và tài liệu sử dụng hệ thống.

Ngày 31/12, nhóm cập nhật tài liệu kiến trúc, API và tổng hợp minh chứng tuần 4 trên nhánh `docs/final-documentation` trong commit `1852f48`. Nhóm sử dụng AI để hỗ trợ đối chiếu minh chứng, biên soạn báo cáo và kiểm tra liên kết.

## 3. Phân công công việc

### 3.1. Thành viên 1 – Lê Châu Dưỡng (duonglc0x)

**Vai trò:** Kiểm thử Backend và API thanh toán, giám sát và tối ưu tài nguyên AWS, tổng hợp tài liệu kỹ thuật.

| STT | Công việc thực hiện                                                             |
| --- | ------------------------------------------------------------------------------- |
| 1   | Chạy pytest và xác định nguyên nhân các bài kiểm thử bị bỏ qua                  |
| 2   | Chuẩn bị dữ liệu mẫu và cấu hình kiểm thử tích hợp trên MySQL                   |
| 3   | Chạy lại bộ kiểm thử hồi quy, gồm duyệt đơn và thanh toán đồng thời             |
| 4   | Tạo tài khoản sinh viên, hợp đồng và hóa đơn thử nghiệm trên RDS                |
| 5   | Gửi yêu cầu thanh toán qua API Gateway, thử lại với cùng khóa và với khóa khác  |
| 6   | Đối chiếu mã giao dịch, số lần thanh toán thành công và tổng tiền trên RDS      |
| 7   | Kiểm tra nhật ký, thời gian chạy, số lượt gọi và lỗi của Lambda trên CloudWatch |
| 8   | Điều chỉnh thời hạn lưu nhật ký và kiểm tra lại cấu hình của 8 nhóm nhật ký     |
| 9   | Rà soát RDS, NAT Gateway và xóa hàm Lambda khởi tạo không còn sử dụng           |
| 10  | Cập nhật tài liệu kiến trúc, API, lộ trình và tổng hợp minh chứng tuần 4        |

**Kết quả đạt được:**

- Hoàn thành [98 bài kiểm thử trên MySQL](../../evidence/week-04/testing/03-pytest-full-mysql-passed.png), bao gồm cả 13 bài bị bỏ qua khi chạy với cấu hình mặc định.
- Xác nhận [hóa đơn #8 chỉ có một giao dịch thành công](../../evidence/week-04/payment/07-rds-idempotency-verification.png) sau ba yêu cầu thanh toán liên tiếp.
- Đặt thời hạn lưu nhật ký 30 ngày, xác nhận còn 7 hàm Lambda và lưu [minh chứng rà soát tài nguyên AWS](../../evidence/week-04/README.md#tối-ưu-tài-nguyên-aws).

### 3.2. Thành viên 2 – Lê Đại Thông (thongledai)

**Vai trò:** Tích hợp toàn bộ API, xây dựng giao diện thanh toán, triển khai Frontend online và biên soạn tài liệu sử dụng hệ thống.

| STT | Công việc thực hiện                                                                |
| --- | ---------------------------------------------------------------------------------- |
| 1   | Kết nối giao diện React với các API quản lý và cơ sở vật chất theo từng vai trò    |
| 2   | Tích hợp quản lý tài khoản, hồ sơ sinh viên, đăng ký lưu trú và hợp đồng           |
| 3   | Tích hợp quản lý tòa nhà, loại phòng, phòng, giường và thống kê chỗ trống          |
| 4   | Bổ sung chức năng ghi chỉ số điện nước và phân bổ chi phí theo hợp đồng            |
| 5   | Kiểm tra quy trình gửi yêu cầu bảo trì, cập nhật kết quả và xác nhận trả phòng     |
| 6   | Xây dựng giao diện chọn hóa đơn, xác nhận thanh toán giả lập và hiển thị biên nhận |
| 7   | Xử lý yêu cầu thanh toán gửi lại và bổ sung chức năng tra cứu lịch sử giao dịch    |
| 8   | Kiểm tra thanh toán trên React và đối chiếu hóa đơn với giao dịch trên RDS         |
| 9   | Đóng gói và triển khai giao diện React trên AWS Amplify Hosting                    |
| 10  | Cấu hình chuyển tiếp đến API Gateway và kiểm tra kết nối từ website đến Backend    |
| 11  | Biên soạn hướng dẫn sử dụng chung và cập nhật liên kết trong README của dự án      |
| 12  | Biên soạn hướng dẫn riêng cho quản trị viên, nhân viên và sinh viên                |

**Kết quả đạt được:**

- Tích hợp các API theo vai trò và đối chiếu [hóa đơn #7](../../evidence/week-04/frontend/19-invoice-updated-after-electricity-allocation.jpg) sau khi phân bổ 100.000 đồng tiền điện cho hợp đồng #8.
- Hoàn thành [thanh toán giả lập trên React](../../evidence/week-04/frontend/03-payment-created.png) và đối chiếu được giao dịch 610.000 đồng với dữ liệu trên RDS.
- Triển khai [giao diện trên AWS Amplify](../../evidence/week-04/frontend/25-amplify-verify.png) và hoàn thiện [bộ tài liệu sử dụng hệ thống](../user-guide.md) cho ba vai trò.

### 3.3. Tổng hợp số công việc và thời gian ước lượng

| Thành viên    | Số công việc | Thời gian ước lượng |
| ------------- | -----------: | ------------------: |
| Lê Châu Dưỡng |           10 |             8.5 giờ |
| Lê Đại Thông  |           12 |               9 giờ |
| **Tổng cộng** |       **22** |        **17.5 giờ** |

_Số công việc được đếm theo các bảng ở mục 3.1 và 3.2. Nhóm giữ mức ước lượng của từng thành viên theo [bảng phân công tuần 4](https://github.com/thongledai/Student-Dormitory-Management-System/blob/1852f48bd3a9308e6e3ffde9644528f4e6c6e2f9/docs/reports/week-04.md#33-tổng-hợp-số-công-việc-và-thời-gian-làm-việc)._

## 4. Kết quả đạt được

- **Trên AWS**, nhóm đã triển khai giao diện React trên Amplify và kiểm tra kết nối đến RDS. Hóa đơn #6 và hóa đơn #8 đều có đúng một giao dịch thành công, kể cả khi nhóm gửi lại yêu cầu thanh toán cho hóa đơn #8.
- **Trên MySQL cục bộ**, cả 98 bài kiểm thử trong lần chạy ngày 30/12 đều đạt, bao gồm các trường hợp duyệt đơn và thanh toán đồng thời.

Nhóm lưu [65 ảnh minh chứng tuần 4](../../evidence/week-04/README.md) gồm 43 ảnh React và Amplify, 3 ảnh kiểm thử MySQL, 7 ảnh thanh toán qua API Gateway, 3 ảnh giám sát AWS và 9 ảnh rà soát tài nguyên.

## 5. Khó khăn và hạn chế

- AWS Learner Lab giới hạn quyền tạo OAC và OAI cho CloudFront. Nhóm sử dụng [AWS Amplify Hosting](../../infra/frontend.md) và cần tải lại bản build mỗi khi phát hành phiên bản giao diện mới.
- Lần chạy sau khi hợp nhất Pull Request #30 còn 13 bài bị bỏ qua do chưa bật MySQL. Nhóm chưa có kết quả chạy lại các yêu cầu Postman từng báo `Test Results 2/3` ở tuần 3.
- Hệ thống chỉ hỗ trợ thanh toán giả lập. Nhóm chưa có minh chứng lưu ảnh bảo trì lên S3, gửi thông báo qua SNS hoặc kích hoạt cảnh báo tự động trên CloudWatch.
- [Ảnh kiểm tra NAT Gateway](../../evidence/week-04/optimization/06-nat-gateway-audit.png) chỉ hiển thị câu lệnh truy vấn. Nhóm chưa xác nhận số NAT Gateway và chưa có số liệu chi phí trước và sau khi điều chỉnh tài nguyên.


## 6. Kết luận

Trong tuần 4, nhóm đã hoàn thành quy trình từ khi sinh viên đăng ký lưu trú đến khi thanh toán hóa đơn trên React. Kết quả đối chiếu trên RDS cho thấy hệ thống chỉ ghi nhận một giao dịch thành công khi sinh viên gửi lại yêu cầu thanh toán. Nhóm đã triển khai giao diện trên AWS Amplify Hosting và hoàn thiện tài liệu sử dụng cho quản trị viên, nhân viên và sinh viên.