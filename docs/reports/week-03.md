# BÁO CÁO TIẾN ĐỘ ĐỒ ÁN – TUẦN 03

**Sinh viên thực hiện**

| Họ và tên     | Mã số sinh viên |
| ------------- | --------------- |
| Lê Châu Dưỡng | 24110189        |
| Lê Đại Thông  | 24110344        |

**Môn học:** Điện toán đám mây

**Đề tài:** Student Dormitory Management System – Hệ thống quản lý ký túc xá sinh viên trên AWS

**Thời gian báo cáo:** 21/12/2026 – 25/12/2026

**Repository:** https://github.com/thongledai/Student-Dormitory-Management-System

## 1. Mục tiêu tuần 3

Theo [kế hoạch cuối tuần 2](week-02.md#6-kế-hoạch-tuần-3), nhóm tập trung vào bốn mục tiêu sau.

- Chạy lại hai bài kiểm thử MySQL còn thiếu về quản lý tòa nhà và duyệt đơn đồng thời.
- Triển khai các API nghiệp vụ trên AWS, kiểm tra xác thực và thực hiện quy trình lưu trú bằng tài khoản sinh viên và quản trị viên.
- Xây dựng API thanh toán giả lập, kiểm tra cách hệ thống xử lý yêu cầu gửi lại hoặc đến cùng lúc.
- Theo dõi Lambda bằng CloudWatch Logs và đánh giá khả năng tích hợp S3 cho ảnh bảo trì, SNS cho thông báo.

## 2. Công việc đã thực hiện

### 2.1. Triển khai Backend và kiểm tra dữ liệu trên AWS

Nhóm dùng Docker để [đóng gói Backend](../../evidence/week-03/aws/00-sam-build-success.png) với Python 3.13, [kiểm tra mẫu AWS SAM](../../evidence/week-03/aws/19-sam-validate-template.png) và cập nhật [stack `sdms-dev`](../../evidence/week-03/aws/03-sam-stack-deployed.png) tại `us-east-1`. CloudFormation ghi nhận trạng thái `UPDATE_COMPLETE`.

| Hạng mục         | Kết quả kiểm tra                                                                                                                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AWS Lambda       | [7 hàm Lambda](../../evidence/week-03/aws/04-lambda-functions.png) phụ trách kiểm tra kết nối, tòa nhà, phòng, giường, điện nước, bảo trì và quản lý nghiệp vụ.                                                                                                   |
| Amazon RDS MySQL | Nhóm kiểm tra [17 bảng và cột `users.token_version`](../../evidence/week-03/aws/01-rds-schema-verification.png), sau đó đối chiếu [số chỗ đang sử dụng, giữ chỗ và còn trống](../../evidence/week-03/aws/02-rds-data-verification.png) qua `v_room_availability`. |
| API Gateway      | [`GET /dev/health`](../../evidence/week-03/aws/05-api-rds-health.png) trả về HTTP 200, `status = UP` và `database = CONNECTED`.                                                                                                                                   |

### 2.2. Kiểm tra API, xác thực và nhật ký thực thi

Nhóm dùng Postman để gọi các API tra cứu [phòng](../../evidence/week-03/aws/10-facilities-rooms.png), [giường](../../evidence/week-03/aws/07-facilities-beds.png), [đơn đăng ký](../../evidence/week-03/aws/15-management-registrations.png), [hợp đồng](../../evidence/week-03/aws/16-management-contracts.png) và [hóa đơn](../../evidence/week-03/aws/17-management-invoices.png). Các yêu cầu này đều nhận HTTP 200. Khi bỏ JWT khỏi yêu cầu xem danh sách tài khoản, API chuyển từ [HTTP 200](../../evidence/week-03/aws/13-management-users.png) sang [HTTP 401](../../evidence/week-03/aws/18-management-unauthorized.png).

Trên CloudWatch Logs, nhóm xác định [nhóm nhật ký của các hàm Lambda](../../evidence/week-03/aws/20-cloudwatch-lambda-log-groups.png) và đối chiếu các sự kiện `START`, `END`, `REPORT` theo mã yêu cầu. Trong [một lần thực thi của `ManagementFunction`](../../evidence/week-03/aws/21-cloudwatch-management-execution.png), thời gian chạy là 4.040,56 ms và mức sử dụng bộ nhớ cao nhất là 194 MB trên 256 MB được cấp.

### 2.3. Kiểm thử quy trình lưu trú và hóa đơn trên React

Nhóm điều chỉnh [cấu hình React](../../frontend/src/api.js) để nhận URL từ CloudFormation và tách đường dẫn API Management khỏi Facilities. Sau khi [đăng nhập bằng tài khoản sinh viên](../../evidence/week-03/frontend/17-react-login-aws-success.png), nhóm theo dõi cùng một đơn qua hai tài khoản để đối chiếu kết quả ở từng bước.

| Bước           | Thao tác và kết quả                                                                                    | Minh chứng                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Chọn phòng  | Sinh viên lọc phòng còn chỗ tại tòa A và xem trạng thái từng giường của phòng 102.                     | [Lọc phòng](../../evidence/week-03/frontend/03-react-room-filter.png), [xem giường](../../evidence/week-03/frontend/04-react-bed-availability.png)                              |
| 2. Gửi đơn     | Sinh viên gửi đơn #11 cho phòng 102. Đơn xuất hiện trong danh sách chờ duyệt của quản trị viên.        | [Phía sinh viên](../../evidence/week-03/frontend/08-react-registration-pending.png), [phía quản trị viên](../../evidence/week-03/frontend/09-react-admin-registration-list.png) |
| 3. Duyệt đơn   | Quản trị viên duyệt đơn #11. Hệ thống giữ giường số 2 và tạo hợp đồng #7.                              | [Kết quả duyệt](../../evidence/week-03/frontend/10-react-registration-approval.png), [hợp đồng](../../evidence/week-03/frontend/11-react-bed-assignment-contract.png)           |
| 4. Nhận phòng  | Sau khi quản trị viên xác nhận nhận phòng, hợp đồng #7 chuyển từ **Đã giữ chỗ** sang **Đang lưu trú**. | [Trạng thái hợp đồng](../../evidence/week-03/frontend/12-react-contract-check-in.png)                                                                                           |
| 5. Lập hóa đơn | Quản trị viên lập hóa đơn tháng 12/2026. Khi chọn lại cùng tháng, giao diện hiển thị cảnh báo trùng.   | [Hóa đơn đã lập](../../evidence/week-03/frontend/13-react-invoice-created.png), [cảnh báo](../../evidence/week-03/frontend/14-react-duplicate-invoice-validation.png)           |

[Hóa đơn phía sinh viên](../../evidence/week-03/frontend/15-react-student-invoice.png) khớp với bản của quản trị viên về mã hóa đơn, hợp đồng và từng khoản phí. Tổng tiền **610.000 đồng** gồm 500.000 đồng tiền phòng, 50.000 đồng tiền điện, 50.000 đồng tiền nước và 10.000 đồng phí khác. Hóa đơn có hạn thanh toán ngày **31/12/2026** và còn ở trạng thái **Chưa thanh toán** tại thời điểm kiểm tra.

### 2.4. Kiểm thử lại hai trường hợp còn thiếu của tuần 2

Nhóm chuẩn bị [cơ sở dữ liệu MySQL thử nghiệm](../../evidence/week-03/testing/05-mysql-test-database.png) trên máy cục bộ và chạy riêng từng bài kiểm thử.

| Trường hợp                                                                         | Kết quả                                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Quản lý tòa nhà](../../tests/test_building_integration.py)                        | [Đạt](../../evidence/week-03/testing/07-building-integration-passed.png). Hệ thống tạo, đọc, cập nhật và xóa được tòa nhà thử nghiệm. API trả về 409 khi tạo trùng mã và 404 khi tra cứu sau khi xóa.                                       |
| [Duyệt đồng thời hai đơn cho phòng chỉ có một chỗ](../../tests/test_management.py) | [Đạt](../../evidence/week-03/testing/04-concurrent-approval-passed.png). Một yêu cầu nhận HTTP 200, yêu cầu còn lại nhận HTTP 409. Hệ thống chỉ tạo một hợp đồng, một đơn chuyển sang `APPROVED` và đơn còn lại vẫn ở trạng thái `PENDING`. |

### 2.5. Xây dựng và kiểm thử thanh toán giả lập

Nhóm bổ sung [API thanh toán](../architecture/payment-api.md) vào `ManagementFunction`. Khi sinh viên gọi `POST /api/payments`, [dịch vụ thanh toán](../../backend/services/payment_service.py) kiểm tra quyền sở hữu hóa đơn và lấy số tiền từ cơ sở dữ liệu. Việc tạo giao dịch `SUCCESS` và chuyển hóa đơn sang `PAID` diễn ra trong cùng một giao dịch MySQL. Nếu một bước thất bại, hệ thống hoàn tác cả hai thay đổi.

Nhóm dùng `Idempotency-Key` để nhận biết yêu cầu gửi lại. [Bộ kiểm thử thanh toán](../../tests/test_payment.py) kiểm tra ba tình huống có hai yêu cầu đến đồng thời trên MySQL.

| Hai yêu cầu đồng thời   | Mã HTTP nhận được | Dữ liệu sau khi xử lý                                            |
| ----------------------- | ----------------- | ---------------------------------------------------------------- |
| Cùng hóa đơn, cùng khóa | 201 và 200        | Hai phản hồi trả về cùng một giao dịch.                          |
| Cùng hóa đơn, khác khóa | 201 và 409        | Chỉ một giao dịch được ghi nhận cho hóa đơn.                     |
| Khác hóa đơn, cùng khóa | 201 và 409        | Một hóa đơn chuyển sang `PAID`, hóa đơn còn lại vẫn là `UNPAID`. |

Với SQLite, [6 bài đạt và 3 bài cần khóa dòng bị bỏ qua](../../evidence/week-03/payment/05-payment-pytest.png). Khi chạy trên MySQL, [cả 9 bài thanh toán đều đạt](../../evidence/week-03/payment/06-payment-mysql-concurrency.png). Trong lần chạy [kiểm thử hồi quy toàn dự án](../../evidence/week-03/payment/07-payment-regression-test.png), pytest ghi nhận **89 bài đạt, 9 bài bỏ qua, 0 bài thất bại**. Kết quả này đã bao gồm 9 bài thanh toán.

### 2.6. Cập nhật phiên bản thanh toán trên AWS

Ngày 25/12, nhóm đối chiếu cấu trúc bảng [`invoices`](../../evidence/week-03/payment/08-aws-rds-invoice-schema.png) và [`payments`](../../evidence/week-03/payment/09-aws-rds-payment-schema.png) trên RDS. Bảng `payments` có [ràng buộc duy nhất](../../evidence/week-03/payment/10-aws-rds-payment-indexes.png) cho mã giao dịch, khóa chống trùng và mã hóa đơn đã thanh toán thành công.

Nhóm [đóng gói phiên bản mới](../../evidence/week-03/payment/11-payment-sam-build.png), [kiểm tra mẫu bằng `sam validate --lint`](../../evidence/week-03/payment/12-payment-sam-validate.png) và [cập nhật thành công stack `sdms-dev`](../../evidence/week-03/payment/13-payment-sam-deploy.png). Bước tiếp theo là gửi yêu cầu thanh toán qua API Gateway và đối chiếu bản ghi trên RDS.

### 2.7. Quản lý mã nguồn

Ngày 24/12, nhóm hợp nhất hai Pull Request vào mã nguồn dự án.

- Pull Request #24 tích hợp giao diện React với Backend trên AWS và bổ sung minh chứng kiểm thử quy trình lưu trú.
- Pull Request #25 bổ sung API thanh toán giả lập, cơ chế chống ghi nhận trùng và các bài kiểm thử trên MySQL.

Ngày 25/12, nhóm bổ sung minh chứng kiểm tra cấu trúc RDS và triển khai phiên bản thanh toán bằng AWS SAM trong commit `fa335e9`.

## 3. Phân công công việc

### 3.1. Thành viên 1 – Lê Châu Dưỡng (duonglc0x)

**Vai trò:** Kiểm thử tích hợp MySQL, phát triển API thanh toán giả lập và triển khai bản cập nhật trên AWS.

| STT | Công việc thực hiện                                                                    |
| --- | -------------------------------------------------------------------------------------- |
| 1   | Cấu hình pytest, chuẩn bị cơ sở dữ liệu MySQL thử nghiệm và kiểm tra quyền truy cập    |
| 2   | Kiểm thử API tạo, tra cứu, cập nhật và xóa tòa nhà trên MySQL                          |
| 3   | Kiểm tra hai yêu cầu duyệt đơn đồng thời khi phòng chỉ còn một chỗ                     |
| 4   | Xây dựng API tạo và tra cứu giao dịch theo vai trò và quyền sở hữu hóa đơn             |
| 5   | Xử lý yêu cầu gửi lại bằng `Idempotency-Key` và khóa dòng hóa đơn khi thanh toán       |
| 6   | Kiểm thử dữ liệu đầu vào, phân quyền và khả năng hoàn tác khi giao dịch gặp lỗi        |
| 7   | Kiểm thử ba tình huống thanh toán đồng thời trên MySQL                                 |
| 8   | Chạy kiểm thử hồi quy toàn dự án và tổng hợp kết quả pytest                            |
| 9   | Đối chiếu cấu trúc bảng hóa đơn, giao dịch và các chỉ mục chống trùng trên RDS         |
| 10  | Đóng gói, kiểm tra mẫu AWS SAM và triển khai phiên bản thanh toán lên stack `sdms-dev` |

**Kết quả đạt được:**

- Hoàn thành [hai bài kiểm thử MySQL còn thiếu của tuần 2](../../evidence/week-03/testing/). Khi hai đơn cùng được xét duyệt cho chỗ cuối cùng, hệ thống chỉ tạo một hợp đồng.
- Cả 9 bài kiểm thử thanh toán trên MySQL đều đạt, bao gồm ba tình huống có yêu cầu đến đồng thời.
- Cập nhật thành công stack `sdms-dev` và lưu [minh chứng kiểm thử, triển khai thanh toán](../../evidence/week-03/payment/).

### 3.2. Thành viên 2 – Lê Đại Thông (thongledai)

**Vai trò:** Triển khai Backend trên AWS, tích hợp giao diện React và kiểm thử quy trình lưu trú đến bước lập hóa đơn.

| STT | Công việc thực hiện                                                                    |
| --- | -------------------------------------------------------------------------------------- |
| 1   | Kiểm tra cấu trúc bảng, dữ liệu mẫu và số chỗ trống theo phòng trên RDS                |
| 2   | Đóng gói Backend bằng Docker, kiểm tra mẫu AWS SAM và triển khai 7 hàm Lambda          |
| 3   | Xác minh kết nối từ API Gateway qua Lambda đến RDS bằng API kiểm tra trạng thái        |
| 4   | Kiểm thử các API cơ sở vật chất và quản lý nghiệp vụ bằng Postman                      |
| 5   | Kiểm tra quyền truy cập danh sách tài khoản khi có và khi thiếu JWT                    |
| 6   | Cấu hình React nhận URL từ CloudFormation và tách đường dẫn API Management, Facilities |
| 7   | Xây dựng giao diện lọc phòng và tra cứu trạng thái từng giường                         |
| 8   | Xây dựng chức năng gửi đơn và theo dõi trạng thái đăng ký cho sinh viên                |
| 9   | Tích hợp thao tác duyệt đơn, phân giường và xác nhận nhận phòng cho quản trị viên      |
| 10  | Xây dựng chức năng lập hóa đơn theo hợp đồng và cảnh báo trùng tháng                   |
| 11  | Kiểm thử quy trình trên React và đối chiếu hóa đơn giữa hai tài khoản                  |
| 12  | Kiểm tra nhật ký thực thi, thời gian chạy và bộ nhớ của Lambda trên CloudWatch Logs    |

**Kết quả đạt được:**

- Triển khai 7 hàm Lambda, xác nhận kết nối RDS và lưu [minh chứng kiểm thử API, xác thực và giám sát trên AWS](../../evidence/week-03/aws/).
- Theo dõi [quy trình lưu trú trên React](../../evidence/week-03/frontend/) từ khi sinh viên gửi đơn #11 đến khi quản trị viên xác nhận nhận phòng theo hợp đồng #7.
- Đối chiếu được hóa đơn 610.000 đồng trên hai tài khoản và xác nhận giao diện cảnh báo khi chọn lại tháng đã lập hóa đơn.

### 3.3. Tổng hợp số công việc và thời gian ước lượng

| Thành viên    | Số công việc | Thời gian ước lượng |
| ------------- | -----------: | ------------------: |
| Lê Châu Dưỡng |           10 |             8.5 giờ |
| Lê Đại Thông  |           12 |               9 giờ |
| **Tổng cộng** |       **22** |        **17.5 giờ** |

_Số công việc được đếm theo các bảng ở mục 3.1 và 3.2. Do chưa có nhật ký giờ làm tuần 3, nhóm tạm dùng mức ước lượng của từng thành viên trong [báo cáo tuần 2](week-02.md#33-tổng-hợp-số-công-việc-và-thời-gian-ước-lượng)._

## 4. Kết quả đạt được

- **Trên AWS**, nhóm đã triển khai 7 hàm Lambda, xác nhận kết nối RDS và theo dõi được quá trình thực thi trên CloudWatch Logs. Hai tài khoản đối chiếu được cùng một hóa đơn từ đơn #11 và hợp đồng #7.
- **Trên MySQL cục bộ**, cả hai bài kiểm thử còn thiếu của tuần 2 đều đạt. Trong các tình huống đã thử, hệ thống chỉ tạo một hợp đồng cho chỗ cuối cùng và chỉ ghi nhận một giao dịch khi hai yêu cầu thanh toán cạnh tranh.

Nhóm lưu [60 ảnh minh chứng tuần 3](../../evidence/week-03/README.md) gồm 22 ảnh AWS và Postman, 18 ảnh React, 7 ảnh kiểm thử MySQL và 13 ảnh thanh toán.

## 5. Khó khăn và hạn chế

- Một số ảnh Postman hiển thị `Test Results 2/3` dù API trả về HTTP 200. [API đơn giá điện nước](../../evidence/week-03/aws/11-facilities-utility-rates.png) trả về danh sách rỗng. Nhóm cần kiểm tra lại dữ liệu mẫu và từng điều kiện kiểm thử.
- Lần chạy hồi quy còn 9 bài bị bỏ qua. Ảnh tổng kết chưa cho biết lý do của từng bài.
- Chưa có minh chứng thanh toán qua API Gateway, đối chiếu trạng thái sau thanh toán trên RDS hoặc thực hiện thanh toán từ giao diện React.
- Chưa có minh chứng lưu ảnh bảo trì lên S3, gửi thông báo qua SNS hoặc kích hoạt cảnh báo tự động trên CloudWatch.

## 6. Kế hoạch tuần 4

- Gửi yêu cầu thanh toán bằng tài khoản sinh viên trên AWS, gửi lại cùng khóa và đối chiếu mã giao dịch, số bản ghi cùng trạng thái hóa đơn trên RDS.
- Tích hợp thao tác thanh toán trên React và kiểm tra lại toàn bộ quy trình từ đăng nhập đến xem hóa đơn đã thanh toán.
- Chạy `pytest -rs` để xác định lý do bỏ qua từng bài, chuẩn bị dữ liệu MySQL phù hợp và chạy lại các kiểm thử còn thiếu. Rà soát các điều kiện chưa đạt trong Postman.
- Kiểm tra quyền và ngân sách Learner Lab trước khi tích hợp S3, SNS và thử cảnh báo CloudWatch. Ghi rõ phạm vi triển khai và kết quả xử lý lỗi.
- Hoàn thiện tài liệu, nhật ký công việc và kịch bản trình diễn theo [lộ trình tuần 4](../plans/roadmap.md). Chuẩn bị phương án trình bày bằng minh chứng đã lưu nếu phiên lab hết hạn.

## 7. Kết luận

Tuần 3 đánh dấu việc chuyển quy trình lưu trú từ kiểm thử cục bộ sang sử dụng giao diện React kết nối với Backend trên AWS. Nhóm đã kiểm tra được tính nhất quán của dữ liệu từ lúc gửi đơn đến khi sinh viên xem hóa đơn. Ưu tiên trước buổi trình diễn là xác nhận trên AWS rằng mỗi hóa đơn chỉ được thanh toán thành công một lần, kể cả khi sinh viên gửi lại yêu cầu.
