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

Theo [kế hoạch cuối tuần 3](week-03.md#6-kế-hoạch-tuần-4), nhóm tập trung vào năm mục tiêu sau.

- Hoàn thiện chức năng thanh toán giả lập trên React và đối chiếu hóa đơn, giao dịch với dữ liệu trên Amazon RDS.
- Kiểm tra cách API xử lý yêu cầu thanh toán gửi lại với cùng khóa hoặc với khóa khác.
- Tích hợp các chức năng quản lý cơ sở vật chất, hồ sơ sinh viên, điện nước, bảo trì và trả phòng trên giao diện theo từng vai trò.
- Xác định nguyên nhân các bài kiểm thử bị bỏ qua, chạy lại với MySQL và kiểm tra phiên bản sau khi hợp nhất mã nguồn.
- Theo dõi hoạt động của Lambda trên CloudWatch, rà soát tài nguyên AWS và chuẩn bị tài liệu, minh chứng cho buổi trình diễn.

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

Ngày 30/12, nhóm chuẩn bị [tài khoản sinh viên thử nghiệm](../../evidence/week-04/payment/01-create-test-student.png) và [hóa đơn #8 của hợp đồng #9](../../evidence/week-04/payment/03-create-test-invoice.png) trị giá **350.000 đồng**. Nhóm gửi ba yêu cầu `POST /api/payments` liên tiếp qua API Gateway, giữ nguyên tài khoản và `invoice_id` để kiểm tra cách xử lý `Idempotency-Key`.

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

Phiên bản `acbaf52` có thêm [57 bài kiểm thử định tuyến cục bộ](../../tests/test_local_routes.py) từ nhánh giao diện. Cả 57 bài đều đạt và đã được tính trong 142 bài đạt ngày 31/12. Nhóm chưa bật MySQL trong lần chạy này.

### 2.6. Giám sát Lambda và rà soát tài nguyên AWS

Nhóm đối chiếu [tài nguyên của stack `sdms-dev` tại `us-east-1`](../../evidence/week-04/aws/01-aws-resource-verification.png) với [mẫu AWS SAM](../../infra/template.yaml). Trong khoảng thời gian quan sát, [CloudWatch Metrics](../../evidence/week-04/aws/03-cloudwatch-lambda-metrics.png) ghi nhận 48 lượt gọi `ManagementFunction`, thời gian chạy trung bình 461 ms và cao nhất 3.938 ms. Không có lỗi thực thi Lambda hoặc lượt gọi bị giới hạn. Trong [nhật ký thực thi](../../evidence/week-04/aws/02-cloudwatch-management-logs.png), một lần khởi tạo hàm mất 479,81 ms.

| Hạng mục         | Kết quả kiểm tra                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CloudWatch Logs  | Nhóm đặt thời hạn lưu cho 8 nhóm nhật ký có tiền tố `/aws/lambda/sdms-` từ [chưa giới hạn](../../evidence/week-04/optimization/03-cloudwatch-retention-before.png) thành [30 ngày](../../evidence/week-04/optimization/04-cloudwatch-retention-after.png).                                                                                                                                                                                                                   |
| AWS Lambda       | [CloudFormation quản lý 7 hàm](../../evidence/week-04/optimization/07-cloudformation-resource-audit.png), mỗi hàm có [256 MB bộ nhớ và thời gian chờ 30 giây](../../evidence/week-04/optimization/02-lambda-configuration.png). Nhóm kiểm tra [hàm khởi tạo `sdms-db-init`](../../evidence/week-04/optimization/08-db-init-lambda-audit.png) nằm ngoài stack, sau đó [xóa hàm và xác nhận còn 7 hàm SDMS](../../evidence/week-04/optimization/09-unused-lambda-cleanup.png). |
| Amazon RDS MySQL | [Cấu hình RDS](../../evidence/week-04/optimization/01-rds-configuration.png) sử dụng `db.t3.micro`, Single-AZ, 20 GB `gp3` và lưu bản sao lưu tự động trong 7 ngày. Nhóm ghi nhận [hai snapshot thủ công](../../evidence/week-04/optimization/05-rds-snapshot-audit.png).                                                                                                                                                                                                    |

### 2.7. Quản lý mã nguồn

Ngày 30/12, nhóm hợp nhất ba Pull Request vào mã nguồn dự án.

- [Pull Request #28](https://github.com/thongledai/Student-Dormitory-Management-System/pull/28) bổ sung giao diện thanh toán giả lập, lịch sử giao dịch và minh chứng đối soát hóa đơn #6 trên RDS.
- [Pull Request #29](https://github.com/thongledai/Student-Dormitory-Management-System/pull/29) tích hợp các API theo vai trò trên React, bổ sung định tuyến cục bộ và các bài kiểm thử tương ứng.
- [Pull Request #30](https://github.com/thongledai/Student-Dormitory-Management-System/pull/30) bổ sung minh chứng kiểm thử MySQL, thanh toán lặp trên AWS, giám sát CloudWatch và rà soát tài nguyên.

Ngày 31/12, nhóm sử dụng AI để hỗ trợ đối chiếu ảnh với mã nguồn, chạy kiểm thử cục bộ, biên soạn báo cáo và kiểm tra liên kết. Các số liệu AWS và kết quả kiểm thử MySQL lấy từ minh chứng nhóm đã lưu ngày 29 và 30/12.

## 3. Phân công công việc

### 3.1. Thành viên 1 – Lê Châu Dưỡng (duonglc0x)

**Vai trò:** Kiểm thử hồi quy trên MySQL, xác minh cơ chế chống thanh toán trùng và rà soát hạ tầng AWS.

| STT | Công việc thực hiện                                                                     |
| --- | --------------------------------------------------------------------------------------- |
| 1   | Chạy pytest và phân loại các bài kiểm thử bị bỏ qua theo điều kiện cần thiết            |
| 2   | Kiểm tra dữ liệu mẫu và cấu hình các nhóm kiểm thử tích hợp MySQL                       |
| 3   | Chạy lại 98 bài kiểm thử, gồm các trường hợp duyệt đơn và thanh toán đồng thời          |
| 4   | Chuẩn bị tài khoản sinh viên, hợp đồng và hóa đơn thử nghiệm trên RDS                   |
| 5   | Gửi yêu cầu thanh toán qua API Gateway, thử lại với cùng khóa và với khóa khác          |
| 6   | Đối chiếu mã giao dịch, số lần thanh toán thành công và tổng tiền trên RDS              |
| 7   | Kiểm tra nhật ký, thời gian chạy, số lượt gọi và lỗi của Lambda trên CloudWatch         |
| 8   | Đặt thời hạn lưu nhật ký 30 ngày và kiểm tra lại cấu hình của 8 nhóm log                |
| 9   | Rà soát cấu hình RDS, snapshot thủ công, NAT Gateway và các hàm Lambda                  |
| 10  | Đối chiếu danh sách hàm với CloudFormation, xóa hàm khởi tạo và kiểm tra lại tài nguyên |

**Kết quả đạt được**

- Hoàn thành [98/98 bài kiểm thử trên nhánh kiểm thử MySQL](../../evidence/week-04/testing/03-pytest-full-mysql-passed.png), bao gồm 13 bài bị bỏ qua ở lần chạy mặc định.
- Xác nhận [hóa đơn #8 chỉ có một giao dịch thành công](../../evidence/week-04/payment/07-rds-idempotency-verification.png) sau ba yêu cầu liên tiếp.
- Hoàn tất [rà soát tài nguyên AWS](../../evidence/week-04/README.md#rà-soát-tài-nguyên), đặt thời hạn lưu nhật ký và xác nhận còn 7 hàm Lambda của ứng dụng.

### 3.2. Thành viên 2 – Lê Đại Thông (thongledai)

**Vai trò:** Phát triển giao diện React theo vai trò, tích hợp API và kiểm thử các nghiệp vụ với Backend trên AWS.

| STT | Công việc thực hiện                                                               |
| --- | --------------------------------------------------------------------------------- |
| 1   | Xây dựng màn hình chọn hóa đơn, xác nhận thanh toán giả lập và hiển thị biên nhận |
| 2   | Xử lý yêu cầu thanh toán gửi lại bằng cách giữ khóa theo tài khoản và hóa đơn     |
| 3   | Bổ sung chức năng tìm kiếm, lọc và xem chi tiết lịch sử giao dịch                 |
| 4   | Kiểm tra thanh toán từ React qua API Gateway và đối chiếu hóa đơn #6 trên RDS     |
| 5   | Cập nhật cấu hình Vite và máy chủ Python để hỗ trợ các đường dẫn cơ sở vật chất   |
| 6   | Tích hợp quản lý tòa nhà, loại phòng, phòng, giường và thống kê chỗ trống         |
| 7   | Kiểm tra tạo hồ sơ sinh viên, đổi mật khẩu và yêu cầu đăng nhập lại               |
| 8   | Xây dựng giao diện thiết lập đơn giá điện nước và ghi chỉ số theo phòng           |
| 9   | Kiểm tra phân bổ tiền điện theo hợp đồng và đối chiếu hóa đơn phía sinh viên      |
| 10  | Kiểm thử quy trình gửi, xử lý và tra cứu kết quả yêu cầu bảo trì                  |
| 11  | Kiểm tra thao tác trả phòng và trạng thái hợp đồng sau khi kết thúc lưu trú       |
| 12  | Bổ sung kiểm thử định tuyến cục bộ, gọi API từ React và xử lý thanh toán          |

**Kết quả đạt được**

- Hoàn thành [thanh toán giả lập trên React](../../evidence/week-04/frontend/README.md#thanh-toán-giả-lập-và-đối-soát) và đối chiếu được giao dịch 610.000 đồng với dữ liệu trên RDS.
- Theo dõi hợp đồng #8 từ lúc [phân bổ tiền điện](../../evidence/week-04/frontend/18-allocate-electricity-costs-by-contract.jpg), xử lý phiếu bảo trì #5 đến khi [xác nhận trả phòng](../../evidence/week-04/frontend/24-checkout-and-contract-termination.jpg).
- Bổ sung 57 bài kiểm thử định tuyến và 11 bài kiểm thử Frontend, lưu [36 ảnh minh chứng tích hợp React với AWS](../../evidence/week-04/frontend/README.md).

### 3.3. Tổng hợp số công việc và thời gian làm việc

| Thành viên    | Số công việc | Thời gian thực hiện |
| ------------- | -----------: | ------------------: |
| Lê Châu Dưỡng |           10 |             8,5 giờ |
| Lê Đại Thông  |           12 |               9 giờ |
| **Tổng cộng** |       **22** |        **17,5 giờ** |

## 4. Kết quả đạt được

- **Trên React và AWS**, nhóm đã hoàn tất quy trình từ đơn đăng ký #11 đến thanh toán hóa đơn #6. Sinh viên và quản trị viên có thể tra cứu giao dịch để đối chiếu với biên nhận và dữ liệu trên RDS.
- **Về tính nhất quán của dữ liệu**, mỗi hóa đơn #6 và #8 có đúng một giao dịch thành công. Hóa đơn #7 của phòng 409 phản ánh đúng khoản tiền điện đã phân bổ cho hợp đồng #8.
- **Về kiểm thử và vận hành**, cả 98 bài trên nhánh kiểm thử có bật MySQL đều đạt. Sau khi hợp nhất, 57 bài định tuyến và 11 bài Frontend đều đạt. Nhóm đã kiểm tra CloudWatch và đặt thời hạn lưu nhật ký 30 ngày.

Nhóm lưu [58 ảnh minh chứng tuần 4](../../evidence/week-04/README.md) gồm 36 ảnh React, 3 ảnh kiểm thử MySQL, 7 ảnh thanh toán qua API Gateway, 3 ảnh giám sát AWS và 9 ảnh rà soát tài nguyên.

## 5. Khó khăn và hạn chế

- Phiên bản sau khi hợp nhất có 155 bài pytest. Lần chạy ngày 31/12 vẫn bỏ qua 13 bài cần MySQL, nên chưa có kết quả chạy đủ 155 bài trên cùng phiên bản.
- Giao diện đã hiển thị [danh sách đơn giá điện nước](../../evidence/week-04/frontend/16c-electricity-and-water-rates.jpg). Nhóm chưa có kết quả chạy lại các yêu cầu Postman từng báo `Test Results 2/3` ở tuần 3.
- Hệ thống chỉ hỗ trợ thanh toán giả lập. Nhóm chưa có minh chứng lưu ảnh bảo trì lên S3, gửi thông báo qua SNS hoặc kích hoạt cảnh báo tự động trên CloudWatch.
- [Ảnh truy vấn NAT Gateway](../../evidence/week-04/optimization/06-nat-gateway-audit.png) chỉ hiển thị câu lệnh. Nhóm chưa xác nhận được số NAT Gateway và chưa có số liệu chi phí trước và sau khi điều chỉnh tài nguyên.

## 6. Kết luận

Tuần 4, nhóm đã xác nhận trên AWS rằng hóa đơn 610.000 đồng lập từ tuần 3 được thanh toán thành công qua React. Với hóa đơn thử nghiệm 350.000 đồng, hệ thống trả lại giao dịch cũ khi sinh viên gửi lại cùng khóa và từ chối lần thanh toán tiếp theo bằng khóa khác. Kết quả đối soát trên RDS cho thấy mỗi hóa đơn chỉ được ghi nhận thanh toán một lần. Công việc còn lại trước buổi trình diễn là chạy đủ bộ kiểm thử MySQL trên phiên bản đã hợp nhất và kiểm tra lại các điều kiện Postman.
