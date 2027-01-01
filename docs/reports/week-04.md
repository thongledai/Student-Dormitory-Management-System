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

### 2.1. Tích hợp thanh toán giả lập trên React

Ngày 29/12, nhóm tiếp tục kiểm thử quy trình lưu trú từ [đơn #11 của phòng 102, tòa A](../../evidence/week-03/frontend/11-react-bed-assignment-contract.png). Cuối tuần 3, sinh viên đã xem được [hóa đơn tháng 12/2026](../../evidence/week-03/frontend/15-react-student-invoice.png) của hợp đồng #7. Trong tuần 4, nhóm dùng chính hóa đơn này để kiểm tra chức năng thanh toán và tra cứu lịch sử giao dịch.

| Bước                   | Thao tác và kết quả                                                                                                                       | Minh chứng                                                                                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Kiểm tra hóa đơn    | Sinh viên chọn hóa đơn #6 của hợp đồng #7. Tổng tiền là 610.000 đồng, trạng thái **Chưa thanh toán**.                                     | [Chi tiết hóa đơn](../../evidence/week-04/frontend/01-invoice-unpaid.png)                                                                                  |
| 2. Xác nhận thanh toán | Sinh viên kiểm tra số tiền và xác nhận phương thức thanh toán giả lập.                                                                    | [Hộp thoại xác nhận](../../evidence/week-04/frontend/02-payment-confirm.png)                                                                               |
| 3. Ghi nhận giao dịch  | React gửi `POST /dev/api/payments` qua API Gateway và nhận HTTP 201. Biên nhận hiển thị mã hóa đơn, mã giao dịch và thời điểm thanh toán. | [Phản hồi API và biên nhận](../../evidence/week-04/frontend/03-payment-created.png)                                                                        |
| 4. Tra cứu kết quả     | Hóa đơn chuyển sang **Đã thanh toán**. Nhóm tra cứu lại mã giao dịch trong lịch sử để đối chiếu với biên nhận.                            | [Hóa đơn sau thanh toán](../../evidence/week-04/frontend/04-invoice-paid.png), [chi tiết giao dịch](../../evidence/week-04/frontend/05-payment-review.png) |

[Truy vấn trên Amazon RDS](../../evidence/week-04/frontend/06-payment-rds.png) cho thấy hóa đơn #6 có trạng thái `PAID` và đúng một giao dịch `SUCCESS` với phương thức `SIMULATED`. Mã giao dịch khớp với biên nhận. Số tiền **610.000 đồng** bằng tổng của 500.000 đồng tiền phòng, 50.000 đồng tiền điện, 50.000 đồng tiền nước và 10.000 đồng phí khác.

### 2.2. Kiểm thử cơ chế chống thanh toán trùng trên AWS

Ngày 30/12, nhóm chuẩn bị [tài khoản sinh viên thử nghiệm](../../evidence/week-04/payment/01-create-test-student.png), [đăng nhập](../../evidence/week-04/payment/02-test-student-login-success.png) và tạo [hóa đơn #8 của hợp đồng #9](../../evidence/week-04/payment/03-create-test-invoice.png) trị giá **350.000 đồng**. Nhóm gửi ba yêu cầu [`POST /api/payments`](../architecture/payment-api.md) liên tiếp qua API Gateway, giữ nguyên tài khoản và `invoice_id` để kiểm tra cách xử lý `Idempotency-Key`.

| Yêu cầu                            | HTTP                                                               | Kết quả                                                                      |
| ---------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Lần đầu với khóa mới               | [201](../../evidence/week-04/payment/04-payment-created-201.png)   | Tạo giao dịch #6, trạng thái `SUCCESS`.                                      |
| Gửi lại với cùng `Idempotency-Key` | [200](../../evidence/week-04/payment/05-payment-replay-200.png)    | Trả lại giao dịch #6 với cùng mã giao dịch, số tiền và thời điểm thanh toán. |
| Dùng khóa khác cho hóa đơn đã trả  | [409](../../evidence/week-04/payment/06-payment-duplicate-409.png) | API từ chối vì chỉ hóa đơn `UNPAID` mới được thanh toán.                     |

Khi [đối chiếu dữ liệu trên RDS](../../evidence/week-04/payment/07-rds-idempotency-verification.png), nhóm ghi nhận `success_count = 1` và `paid_amount = total_amount = 350000`. Hóa đơn #8 chuyển sang `PAID`. Cả hai lần gửi sau đều không tạo thêm giao dịch.

Trên [giao diện React](../../frontend/src/api.js), nếu mất phản hồi hoặc gặp lỗi HTTP 503, trình duyệt giữ khóa theo tài khoản và hóa đơn trong cùng tab. Khi sinh viên chọn **Thử lại**, giao diện gửi lại khóa cũ để nhận kết quả đã ghi.

### 2.3. Tích hợp quản lý cơ sở vật chất và hồ sơ sinh viên

Nhóm bổ sung các đường dẫn cơ sở vật chất vào [cấu hình Vite](../../frontend/vite.config.js) và [máy chủ Python cục bộ](../../backend/local_server.py). Khi kết nối React với Backend trên AWS, quản trị viên mở mục **Kiểm tra kết nối** và nhận [trạng thái `UP` của API và `CONNECTED` của cơ sở dữ liệu](../../evidence/week-04/frontend/07-api-health.png).

| Hạng mục        | Thao tác và kết quả                                                                                                       | Minh chứng                                                                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tòa nhà         | Quản trị viên thêm một tòa nhà thử nghiệm, cập nhật thông tin rồi xóa và kiểm tra lại danh sách.                          | [Thêm](../../evidence/week-04/frontend/08b-building-created.png), [cập nhật](../../evidence/week-04/frontend/09b-building-updated.png), [xóa](../../evidence/week-04/frontend/10b-building-deleted.png) |
| Phòng và giường | Nhóm tạo loại phòng, thêm phòng và khai báo giường cho phòng vừa tạo.                                                     | [Loại phòng](../../evidence/week-04/frontend/11b-room-type-added.png), [phòng](../../evidence/week-04/frontend/12b-room-added.png), [giường](../../evidence/week-04/frontend/13b-bed-added-to-room.png) |
| Sức chứa        | `GET /dev/rooms/summary` trả HTTP 200. Giao diện hiển thị 7 phòng, 6 chỗ đang ở, 1 chỗ đã giữ và 10 chỗ còn nhận đăng ký. | [Thống kê phòng](../../evidence/week-04/frontend/14b-room-status-and-vacancies.png)                                                                                                                     |
| Hồ sơ sinh viên | Quản trị viên nhập thông tin sinh viên và kiểm tra hồ sơ vừa tạo trong danh sách.                                         | [Nhập thông tin](../../evidence/week-04/frontend/15a-add-student-form.png), [kết quả tạo hồ sơ](../../evidence/week-04/frontend/15b-student-created.png)                                                |
| Tài khoản       | Sau khi đổi mật khẩu, giao diện kết thúc phiên hiện tại và yêu cầu người dùng đăng nhập lại.                              | [Thông báo đổi mật khẩu](../../evidence/week-04/frontend/23-login-after-password-change.jpg)                                                                                                            |

### 2.4. Kiểm thử phân bổ tiền điện, bảo trì và trả phòng

Nhóm theo dõi **hợp đồng #8** của đơn #12 tại phòng 409, tòa A. Quản trị viên [thiết lập đơn giá điện nước](../../evidence/week-04/frontend/16c-electricity-and-water-rates.jpg), [ghi chỉ số điện tháng 12/2026](../../evidence/week-04/frontend/17c-electricity-readings.jpg) và [phân bổ 100.000 đồng tiền điện](../../evidence/week-04/frontend/18-allocate-electricity-costs-by-contract.jpg) cho hợp đồng này.

Ở tài khoản sinh viên, [hóa đơn #7](../../evidence/week-04/frontend/19-invoice-updated-after-electricity-allocation.jpg) hiển thị 600.000 đồng tiền phòng và 100.000 đồng tiền điện. Tổng tiền là **700.000 đồng**. Hóa đơn còn ở trạng thái **Chưa thanh toán** tại thời điểm kiểm tra.

| Bước                | Thao tác và kết quả                                                                               | Minh chứng                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1. Báo hỏng         | Sinh viên gửi yêu cầu bảo trì #5 về việc đèn phòng 409 không hoạt động.                           | [Yêu cầu của sinh viên](../../evidence/week-04/frontend/20-student-maintenance-request.jpg)                 |
| 2. Xử lý yêu cầu    | Quản trị viên cập nhật kết quả thay bóng đèn và chi phí sửa chữa 50.000 đồng.                     | [Cập nhật của quản trị viên](../../evidence/week-04/frontend/21-admin-maintenance-resolution.jpg)           |
| 3. Kiểm tra kết quả | Sinh viên mở lại phiếu #5, kiểm tra trạng thái **Đã xử lý**, nội dung sửa chữa và chi phí.        | [Kết quả phía sinh viên](../../evidence/week-04/frontend/22-student-maintenance-result.jpg)                 |
| 4. Trả phòng        | Sau khi quản trị viên xác nhận trả phòng, hợp đồng #8 cho giường G01 chuyển sang **Đã kết thúc**. | [Chi tiết đơn #12 và hợp đồng #8](../../evidence/week-04/frontend/24-checkout-and-contract-termination.jpg) |

### 2.5. Kiểm thử hồi quy Backend và Frontend

Ngày 30/12, nhóm chạy `pytest -rs` trên nhánh kiểm thử để [xác định nguyên nhân 13 bài bị bỏ qua](../../evidence/week-04/testing/01-pytest-baseline.png). Trong đó, 8 bài cần dữ liệu mẫu, 1 bài kiểm tra tạo, đọc, sửa và xóa tòa nhà trên MySQL, 4 bài cần khóa dòng để kiểm tra duyệt đơn và thanh toán đồng thời.

Nhóm kiểm tra [cơ sở dữ liệu MySQL cục bộ](../../evidence/week-04/testing/02-mysql-test-database.png) có 10 sinh viên, 5 phòng, 6 hợp đồng và 5 hóa đơn, sau đó bật các nhóm kiểm thử tích hợp và chạy lại.

| Phiên bản                    | Phạm vi kiểm thử                           | Kết quả                                                                                                        |
| ---------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Nhánh kiểm thử, ngày 30/12   | Backend với cấu hình mặc định              | [85 bài đạt, 13 bài bỏ qua](../../evidence/week-04/testing/01-pytest-baseline.png).                            |
| Nhánh kiểm thử, ngày 30/12   | Backend khi bật cả ba nhóm kiểm thử MySQL  | [98/98 bài đạt](../../evidence/week-04/testing/03-pytest-full-mysql-passed.png) trong 37,67 giây.              |
| Sau khi hợp nhất, ngày 31/12 | Backend với cấu hình mặc định              | [142 bài đạt, 13 bài bỏ qua](../../evidence/week-04/README.md#kiểm-tra-sau-khi-hợp-nhất) trên tổng số 155 bài. |
| Sau khi hợp nhất, ngày 31/12 | Frontend với `npm test` và `npm run build` | [11/11 bài đạt và Vite build thành công](../../evidence/week-04/README.md#kiểm-tra-sau-khi-hợp-nhất).          |

Phiên bản `acbaf52` sau khi hợp nhất PR #30 có thêm [57 bài kiểm thử định tuyến cục bộ](../../tests/test_local_routes.py) từ nhánh giao diện. Cả 57 bài đều đạt và đã được tính trong 142 bài đạt ngày 31/12. Nhóm chưa bật MySQL trong lần chạy này.

### 2.6. Giám sát Lambda và rà soát tài nguyên AWS

Nhóm đối chiếu [tài nguyên của stack `sdms-dev` tại `us-east-1`](../../evidence/week-04/aws/01-aws-resource-verification.png) với [mẫu AWS SAM](../../infra/template.yaml). Trong khoảng thời gian quan sát, [CloudWatch Metrics](../../evidence/week-04/aws/03-cloudwatch-lambda-metrics.png) ghi nhận 48 lượt gọi `ManagementFunction`, thời gian chạy trung bình 461 ms và cao nhất 3.938 ms. Không có lỗi thực thi Lambda hoặc lượt gọi bị giới hạn. Trong [nhật ký thực thi](../../evidence/week-04/aws/02-cloudwatch-management-logs.png), một lần khởi tạo hàm mất 479,81 ms.

| Hạng mục         | Kết quả kiểm tra                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CloudWatch Logs  | Nhóm đặt thời hạn lưu cho 8 nhóm nhật ký có tiền tố `/aws/lambda/sdms-` từ [chưa giới hạn](../../evidence/week-04/optimization/03-cloudwatch-retention-before.png) thành [30 ngày](../../evidence/week-04/optimization/04-cloudwatch-retention-after.png).                                                                                                                                                                                                                   |
| AWS Lambda       | [CloudFormation quản lý 7 hàm](../../evidence/week-04/optimization/07-cloudformation-resource-audit.png), mỗi hàm có [256 MB bộ nhớ và thời gian chờ 30 giây](../../evidence/week-04/optimization/02-lambda-configuration.png). Nhóm kiểm tra [hàm khởi tạo `sdms-db-init`](../../evidence/week-04/optimization/08-db-init-lambda-audit.png) nằm ngoài stack, sau đó [xóa hàm và xác nhận còn 7 hàm SDMS](../../evidence/week-04/optimization/09-unused-lambda-cleanup.png). |
| Amazon RDS MySQL | [Cấu hình RDS](../../evidence/week-04/optimization/01-rds-configuration.png) sử dụng `db.t3.micro`, Single-AZ, 20 GB `gp3` và lưu bản sao lưu tự động trong 7 ngày. Nhóm ghi nhận [hai snapshot thủ công](../../evidence/week-04/optimization/05-rds-snapshot-audit.png).                                                                                                                                                                                                    |

### 2.7. Triển khai Frontend trên AWS và hoàn thiện tài liệu sử dụng

Ngày 30/12, nhóm triển khai [website SDMS](https://dev.d36u7u9egxngnr.amplifyapp.com) trên nhánh `dev` của [ứng dụng `sdms-dev-web`](../../evidence/week-04/frontend/26-amplify-app.png) và cấu hình [16 quy tắc chuyển tiếp](../../evidence/week-04/frontend/28-amplify-rewrites.png) đến API Gateway. [AWS Amplify Hosting](../../evidence/week-04/frontend/27-amplify-deployment.png) ghi nhận trạng thái `SUCCEED`. Sau khi quản trị viên [đăng nhập](../../evidence/week-04/frontend/29-frontend-online-login.png), [`GET /api/dashboard`](../../evidence/week-04/frontend/30-frontend-online-dashboard-api.png) trả HTTP 200. [Mục Kiểm tra kết nối](../../evidence/week-04/frontend/31-frontend-online-api-health.png) hiển thị API `UP` và cơ sở dữ liệu `CONNECTED`.

Nhóm bổ sung [hướng dẫn chung](../user-guide.md) về đăng nhập, đổi mật khẩu và xử lý lỗi. Tài liệu dành cho [quản trị viên](../user-guide-admin.md) và [nhân viên](../user-guide-staff.md) hướng dẫn quản lý lưu trú, điện nước, hóa đơn và bảo trì. [Tài liệu dành cho sinh viên](../user-guide-student.md) hướng dẫn tìm phòng, gửi đơn, thanh toán và tra cứu giao dịch. Nhóm liên kết cả bốn tài liệu trong [README của dự án](../../README.md).

### 2.8. Quản lý mã nguồn

Ngày 30/12, nhóm hợp nhất năm Pull Request vào mã nguồn dự án.

- [Pull Request #28](https://github.com/thongledai/Student-Dormitory-Management-System/pull/28) bổ sung giao diện thanh toán giả lập, lịch sử giao dịch và minh chứng đối soát hóa đơn #6 trên RDS.
- [Pull Request #29](https://github.com/thongledai/Student-Dormitory-Management-System/pull/29) tích hợp các API theo vai trò trên React, bổ sung định tuyến cục bộ và các bài kiểm thử tương ứng.
- [Pull Request #30](https://github.com/thongledai/Student-Dormitory-Management-System/pull/30) bổ sung minh chứng kiểm thử MySQL, thanh toán lặp trên AWS, giám sát CloudWatch và rà soát tài nguyên.
- [Pull Request #31](https://github.com/thongledai/Student-Dormitory-Management-System/pull/31) bổ sung công cụ triển khai React và minh chứng kiểm tra website trên AWS Amplify.
- [Pull Request #32](https://github.com/thongledai/Student-Dormitory-Management-System/pull/32) bổ sung hướng dẫn sử dụng chung và tài liệu cho từng vai trò.

Ngày 31/12, nhóm cập nhật tài liệu kiến trúc, API và tổng hợp minh chứng tuần 4 trên nhánh `docs/final-documentation` trong commit `1852f48`. Nhóm sử dụng AI để hỗ trợ đối chiếu ảnh với mã nguồn, chạy kiểm thử cục bộ, biên soạn báo cáo và kiểm tra liên kết. Các số liệu AWS và kết quả kiểm thử MySQL lấy từ minh chứng nhóm đã lưu ngày 29 và 30/12.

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
- Bổ sung [57 bài kiểm thử định tuyến cục bộ](../../tests/test_local_routes.py) và [11 bài kiểm thử Frontend](../../evidence/week-04/README.md#kiểm-tra-sau-khi-hợp-nhất).

### 3.3. Tổng hợp số công việc và thời gian ước lượng

| Thành viên    | Số công việc | Thời gian ước lượng |
| ------------- | -----------: | ------------------: |
| Lê Châu Dưỡng |           10 |             8,5 giờ |
| Lê Đại Thông  |           12 |               9 giờ |
| **Tổng cộng** |       **22** |        **17,5 giờ** |

_Số công việc được đếm theo các bảng ở mục 3.1 và 3.2. Nhóm giữ mức ước lượng của từng thành viên theo [bảng phân công tuần 4](https://github.com/thongledai/Student-Dormitory-Management-System/blob/1852f48bd3a9308e6e3ffde9644528f4e6c6e2f9/docs/reports/week-04.md#33-tổng-hợp-số-công-việc-và-thời-gian-làm-việc)._

## 4. Kết quả đạt được

- **Trên React và AWS**, nhóm đã triển khai giao diện trên Amplify, kiểm tra kết nối đến RDS và hoàn tất quy trình từ đơn đăng ký #11 đến thanh toán hóa đơn #6. Sinh viên và quản trị viên có thể tra cứu giao dịch để đối chiếu với biên nhận và dữ liệu trên RDS.
- **Về tính nhất quán của dữ liệu**, mỗi hóa đơn #6 và #8 có đúng một giao dịch thành công. Hóa đơn #7 của phòng 409 phản ánh đúng khoản tiền điện đã phân bổ cho hợp đồng #8.
- **Về kiểm thử và vận hành**, cả 98 bài trên nhánh kiểm thử có bật MySQL đều đạt. Sau khi hợp nhất, 57 bài định tuyến và 11 bài Frontend đều đạt. Nhóm đã kiểm tra CloudWatch và đặt thời hạn lưu nhật ký 30 ngày.

Nhóm lưu [65 ảnh minh chứng tuần 4](../../evidence/week-04/README.md) gồm 43 ảnh React và Amplify, 3 ảnh kiểm thử MySQL, 7 ảnh thanh toán qua API Gateway, 3 ảnh giám sát AWS và 9 ảnh rà soát tài nguyên.

## 5. Khó khăn và hạn chế

- AWS Learner Lab giới hạn quyền tạo OAC và OAI cho CloudFront. Nhóm sử dụng [AWS Amplify Hosting](../../infra/frontend.md) và cần tải lại bản build mỗi khi phát hành phiên bản giao diện mới.
- Phiên bản `acbaf52` sau khi hợp nhất PR #30 có 155 bài pytest. Lần chạy ngày 31/12 vẫn bỏ qua 13 bài cần MySQL, nên chưa có kết quả chạy đủ 155 bài trên cùng phiên bản.
- Giao diện đã hiển thị [danh sách đơn giá điện nước](../../evidence/week-04/frontend/16c-electricity-and-water-rates.jpg). Nhóm chưa có kết quả chạy lại các yêu cầu Postman từng báo `Test Results 2/3` ở tuần 3.
- Hệ thống chỉ hỗ trợ thanh toán giả lập. Nhóm chưa có minh chứng lưu ảnh bảo trì lên S3, gửi thông báo qua SNS hoặc kích hoạt cảnh báo tự động trên CloudWatch.
- [Ảnh truy vấn NAT Gateway](../../evidence/week-04/optimization/06-nat-gateway-audit.png) chỉ hiển thị câu lệnh. Nhóm chưa xác nhận được số NAT Gateway và chưa có số liệu chi phí trước và sau khi điều chỉnh tài nguyên.

## 6. Kế hoạch hoàn thiện và trình diễn đồ án

Trước buổi trình diễn, nhóm cần [chạy lại bộ kiểm thử với MySQL](../../README.md#bật-kiểm-thử-tích-hợp-mysql), rà soát các điều kiện Postman chưa đạt và kiểm tra quyền truy cập, ngân sách Learner Lab. Sau buổi trình diễn, nhóm sẽ [kiểm tra và ghi nhận trạng thái tài nguyên](../plans/roadmap.md) theo quy định của lab.

### Kịch bản trình diễn

1. **Quản trị viên** đăng nhập vào [SDMS trên Amplify](https://dev.d36u7u9egxngnr.amplifyapp.com), kiểm tra kết nối API và RDS, sau đó chọn phòng còn chỗ.
2. **Sinh viên** gửi đơn đăng ký. **Nhân viên** duyệt đơn, kiểm tra giường hệ thống đã phân, ghi nhận ngày nhận phòng và lập hóa đơn thử nghiệm.
3. **Sinh viên** kiểm tra các khoản phí, xác nhận thanh toán giả lập và mở biên nhận. **Nhân viên** tra cứu mã giao dịch để đối chiếu số tiền và trạng thái hóa đơn.
4. Nhóm trình bày [kết quả gửi lại yêu cầu thanh toán](../../evidence/week-04/README.md#thanh-toán-qua-api-gateway) và đối chiếu số giao dịch thành công trên RDS.

Nếu phiên lab đã hết hạn, dùng [ảnh lưu trú tuần 3](../../evidence/week-03/README.md) và [ảnh thanh toán, triển khai tuần 4](../../evidence/week-04/README.md#giao-diện-react) để trình bày theo cùng trình tự.

## 7. Kết luận

Tuần 4, nhóm đã triển khai giao diện trên AWS Amplify Hosting và hoàn thiện hướng dẫn sử dụng cho ba vai trò. Sinh viên đã thanh toán thành công hóa đơn 610.000 đồng từ tuần 3 qua React. Với hóa đơn thử nghiệm 350.000 đồng, hệ thống trả lại giao dịch cũ khi sinh viên gửi lại cùng khóa và từ chối lần thanh toán tiếp theo bằng khóa khác. Kết quả đối soát trên RDS cho thấy mỗi hóa đơn chỉ được ghi nhận thanh toán một lần.
