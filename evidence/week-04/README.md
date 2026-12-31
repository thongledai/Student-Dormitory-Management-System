# Minh chứng thực hiện tuần 4

[Báo cáo tuần 4](../../docs/reports/week-04.md) · [Kịch bản trình diễn](../../docs/reports/week-04.md#kịch-bản-trình-diễn) · [Hướng dẫn kiểm thử](../../README.md#kiểm-thử)

Nhóm lưu **58 ảnh** trong các commit ngày 29–30/12/2026. Ba hóa đơn dưới đây thuộc ba kịch bản kiểm thử riêng.

| Hợp đồng | Hóa đơn | Nội dung đối chiếu                                                                    | Kết quả                                                                                                                                     |
| -------- | ------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| #7       | #6      | [Thanh toán từ React](frontend/03-payment-created.png)                                | [RDS ghi nhận một giao dịch 610.000 đồng](frontend/06-payment-rds.png).                                                                     |
| #8       | #7      | [Phân bổ tiền điện phòng 409](frontend/18-allocate-electricity-costs-by-contract.jpg) | [Hóa đơn 700.000 đồng](frontend/19-invoice-updated-after-electricity-allocation.jpg) gồm 600.000 đồng tiền phòng và 100.000 đồng tiền điện. |
| #9       | #8      | [Gửi lại yêu cầu thanh toán](#thanh-toán-qua-api-gateway)                             | [RDS ghi nhận một giao dịch 350.000 đồng](payment/07-rds-idempotency-verification.png).                                                     |

## Giao diện React

[Danh mục 36 ảnh và commit tương ứng](frontend/README.md) chia theo các bước sau.

| Nhóm ảnh | Nội dung                                                                                                                 | Số ảnh |
| -------- | ------------------------------------------------------------------------------------------------------------------------ | -----: |
| 01–06    | [Thanh toán giả lập và đối soát trên RDS](frontend/README.md#thanh-toán-giả-lập-và-đối-soát)                             |      6 |
| 07–14b   | [Kết nối API, tòa nhà, loại phòng, phòng, giường và chỗ trống](frontend/README.md#kết-nối-api-và-quản-lý-cơ-sở-vật-chất) |     15 |
| 15a–15b  | [Tạo hồ sơ sinh viên](frontend/README.md#tạo-hồ-sơ-sinh-viên)                                                            |      2 |
| 16a–19   | [Đơn giá, chỉ số điện, phân bổ và hóa đơn](frontend/README.md#điện-nước-và-hóa-đơn)                                      |      8 |
| 20–24    | [Bảo trì, đổi mật khẩu và trả phòng](frontend/README.md#bảo-trì-tài-khoản-và-trả-phòng)                                  |      5 |

## Kiểm thử Backend

| 3 ảnh tại commit `1d6d45d`                                               | Kết quả                                                                     |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| [01 · Chạy pytest với `-rs`](testing/01-pytest-baseline.png)             | 85 bài đạt, 13 bài cần bật kiểm thử MySQL.                                  |
| [02 · Kiểm tra dữ liệu MySQL cục bộ](testing/02-mysql-test-database.png) | Cơ sở dữ liệu thử nghiệm có 10 sinh viên, 5 phòng, 6 hợp đồng và 5 hóa đơn. |
| [03 · Chạy lại với MySQL](testing/03-pytest-full-mysql-passed.png)       | 98/98 bài đạt trong 37,67 giây, gồm cả duyệt đơn và thanh toán đồng thời.   |

### Kiểm tra sau khi hợp nhất

Ngày 31/12/2026, mã nguồn tại `acbaf52` gồm 98 bài trên và 57 bài [kiểm tra định tuyến](../../tests/test_local_routes.py) từ commit `943e168`. Bảng ghi kết quả chạy cục bộ với Python 3.13.6 và Node.js 24.16.0. Các kết quả này được ghi bằng văn bản, tách riêng với ba ảnh trên.

| Thư mục     | Lệnh                                                                 | Kết quả                                                      |
| ----------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| Gốc         | `python -m pytest tests/ -q -rs`                                     | 142 đạt, 13 bỏ qua do chưa bật MySQL, 0 thất bại.            |
| Gốc         | `python -m pytest tests/test_local_routes.py -q -p no:cacheprovider` | 57/57 đạt. Các bài này đã nằm trong lần chạy toàn bộ ở trên. |
| `frontend/` | `npm test`                                                           | 11/11 đạt.                                                   |
| `frontend/` | `npm run build`                                                      | Vite tạo thành công bản build trong `dist/`.                 |

## Thanh toán qua API Gateway

| 7 ảnh tại commit `acf8e96`                                          | Kết quả                                                                |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [01 · Tạo sinh viên thử nghiệm](payment/01-create-test-student.png) | Chuẩn bị hồ sơ để kiểm tra quyền sở hữu hóa đơn.                       |
| [02 · Đăng nhập](payment/02-test-student-login-success.png)         | Tài khoản sinh viên đăng nhập thành công.                              |
| [03 · Tạo hóa đơn](payment/03-create-test-invoice.png)              | Hóa đơn #8 ở trạng thái `UNPAID`, tổng tiền 350.000 đồng.              |
| [04 · Thanh toán lần đầu](payment/04-payment-created-201.png)       | HTTP 201, giao dịch #6 có trạng thái `SUCCESS`.                        |
| [05 · Gửi lại cùng khóa](payment/05-payment-replay-200.png)         | HTTP 200, hai lần trả về cùng mã giao dịch.                            |
| [06 · Gửi khóa khác](payment/06-payment-duplicate-409.png)          | HTTP 409 vì hóa đơn đã thanh toán.                                     |
| [07 · Đối soát RDS](payment/07-rds-idempotency-verification.png)    | Hóa đơn `PAID`, `success_count = 1`, số tiền đã trả khớp tổng hóa đơn. |

## AWS và CloudWatch

| 3 ảnh tại commit `567e770`                                               | Kết quả                                                                                                                      |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| [01 · Kiểm tra tài nguyên](aws/01-aws-resource-verification.png)         | Đầu ra CloudFormation của `sdms-dev` và danh sách hàm Lambda tại `us-east-1` trước khi dọn dẹp.                              |
| [02 · Nhật ký ManagementFunction](aws/02-cloudwatch-management-logs.png) | Đối chiếu mã yêu cầu, thời gian chạy, khởi tạo và bộ nhớ sử dụng.                                                            |
| [03 · Chỉ số Lambda](aws/03-cloudwatch-lambda-metrics.png)               | 48 lượt gọi, trung bình 461 ms, tối đa 3 lượt thực thi đồng thời. Trong khoảng quan sát, `Errors` và `Throttles` đều bằng 0. |

## Rà soát tài nguyên

| 9 ảnh tại commit `abcb12c`                                                             | Kết quả                                                                                               |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [01 · Cấu hình RDS](optimization/01-rds-configuration.png)                             | `db.t3.micro`, 20 GB `gp3`, Single-AZ, lưu bản sao lưu tự động 7 ngày.                                |
| [02 · Cấu hình Lambda](optimization/02-lambda-configuration.png)                       | 7 hàm của ứng dụng có 256 MB bộ nhớ và thời gian chờ 30 giây. Hàm khởi tạo có thời gian chờ 120 giây. |
| [03 · Thời hạn lưu log ban đầu](optimization/03-cloudwatch-retention-before.png)       | 8 nhóm log SDMS chưa đặt thời hạn lưu.                                                                |
| [04 · Thời hạn lưu log sau điều chỉnh](optimization/04-cloudwatch-retention-after.png) | Cả 8 nhóm log có `RetentionDays = 30`.                                                                |
| [05 · Snapshot RDS](optimization/05-rds-snapshot-audit.png)                            | Hai snapshot thủ công có trạng thái `available`.                                                      |
| [06 · Truy vấn NAT Gateway](optimization/06-nat-gateway-audit.png)                     | Ảnh chỉ hiển thị lệnh lọc theo VPC, chưa đủ để xác nhận số NAT Gateway.                               |
| [07 · Tài nguyên CloudFormation](optimization/07-cloudformation-resource-audit.png)    | Stack `sdms-dev` quản lý 7 hàm Lambda.                                                                |
| [08 · Kiểm tra sdms-db-init](optimization/08-db-init-lambda-audit.png)                 | Hàm nằm ngoài danh sách ở ảnh 07, danh sách `EventSourceMappings` rỗng.                               |
| [09 · Dọn hàm khởi tạo](optimization/09-unused-lambda-cleanup.png)                     | Thao tác xóa trả HTTP 204. Danh sách còn 7 hàm có tiền tố `sdms-`.                                    |
