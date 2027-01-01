# Lộ trình thực hiện SDMS

## 1. Mục tiêu và cách theo dõi

Lộ trình này ghi lại kế hoạch bốn tuần của dự án Student Dormitory Management System trên AWS Learner Lab. Hệ thống sử dụng dữ liệu và thanh toán giả lập. Các mục tuần 1–3 giữ nguyên kế hoạch ban đầu. Xem [kết quả từng tuần](../../README.md#tiến-độ-theo-tuần) và [báo cáo tuần 4](../reports/week-04.md) để đối chiếu với phiên bản ngày 31/12/2026.

Một hạng mục chỉ được đánh dấu hoàn thành khi có mã nguồn hoặc tài liệu tương ứng, đã được review, có kết quả kiểm tra phù hợp và lưu minh chứng khi cần. Cập nhật trạng thái thực tế, người phụ trách và liên kết minh chứng trong báo cáo hoặc worklog của nhóm; không đánh dấu hoàn thành chỉ vì đã tạo nhánh hoặc cấu hình tài nguyên.

## 2. Điểm xuất phát ở tuần 1

| Hạng mục | Trạng thái được ghi nhận trong repository |
| --- | --- |
| Phân tích và thiết kế | Có [thiết kế hệ thống](../architecture/design.md), [ERD](../architecture/erd.md), schema, dữ liệu mẫu và truy vấn kiểm tra. |
| Backend | Có cấu hình kết nối MySQL, health check và API CRUD tòa nhà. Có mã unit test và integration test; cần ghi nhận kết quả chạy trên phiên bản được kiểm tra. |
| AWS SAM | Template khai báo REST API, hai Lambda và tham số kết nối/mạng. Đã có minh chứng validate và build; chưa có minh chứng triển khai SDMS và kết nối Lambda–RDS thành công. |
| AWS Learner Lab | Đã kiểm tra danh tính CLI, IAM và một số tài nguyên. Trạng thái môi trường có thể thay đổi theo phiên; xem [AWS Foundation](../aws/aws-foundation.md) và đối chiếu tài nguyên thực tế trước khi triển khai. |
| Nghiệp vụ và giao diện | API phòng, sinh viên, cư trú, hóa đơn, thanh toán, sửa chữa, thông báo và giao diện chưa được triển khai trong mã hiện có. |

## 3. Kế hoạch theo tuần

### Tuần 1 — Nghiên cứu và xây dựng nền tảng

**Kết quả đã có:** thiết kế ban đầu, schema MySQL, dữ liệu mẫu, health check, CRUD tòa nhà và SAM template. Chi tiết công việc được tổng hợp trong [báo cáo tuần 1](../reports/week-01.md).

**Còn cần xác nhận:**

- [ ] Ghi kết quả chạy kiểm thử backend trên phiên bản mã nguồn được review; phân biệt unit test và integration test với MySQL thực tế.
- [ ] Đối chiếu trạng thái VPC, subnet, security group và S3 đang tồn tại trong phiên lab với báo cáo và minh chứng. Kiểm tra lại kết quả RDS và lưu minh chứng VPC dry run nếu cần.
- [ ] Xác nhận quyền triển khai CloudFormation/Lambda và cách sử dụng role theo quy định Learner Lab.

**Tiêu chí hoàn thành:** tài liệu, mã và kết quả kiểm tra nhất quán; các công việc chưa xác minh được ghi rõ để xử lý ở tuần tiếp theo.

### Tuần 2 — Nghiệp vụ chính và kết nối AWS

**Mục tiêu:** có đường đi hoạt động từ API đến MySQL và bắt đầu hoàn thiện nghiệp vụ cư trú.

- [ ] Kiểm tra hoặc chuẩn bị VPC, private subnet, route và security group phù hợp; chuẩn bị DB subnet group và RDS MySQL theo ngân sách và quyền lab. Không mở RDS công khai.
- [ ] Tạo schema và dữ liệu giả lập trên cơ sở dữ liệu phát triển phù hợp; kiểm tra các truy vấn mẫu và kết nối từ Lambda tới MySQL.
- [ ] Điều chỉnh SAM template, role và tham số theo điều kiện lab; triển khai thử. Kiểm tra stack, gọi `/health` và API tòa nhà bằng client có quyền IAM và ký SigV4.
- [ ] Phát triển API quản lý phòng và sinh viên; bổ sung kiểm tra dữ liệu, ràng buộc và unit/integration test.
- [ ] Thiết kế và triển khai đăng ký, duyệt đăng ký và hợp đồng. Kiểm tra sức chứa trong transaction có khóa phù hợp, xử lý đăng ký hoặc duyệt đồng thời.
- [ ] Thiết kế cách xác thực người dùng và ánh xạ quyền cho `ADMIN`, `STAFF`, `STUDENT`; xác định cách client truy cập API trong khi API Gateway dùng `AWS_IAM`.

**Tiêu chí hoàn thành:** có minh chứng triển khai và gọi API thành công, bao gồm kết nối MySQL; các chức năng phòng, sinh viên và cư trú được kiểm thử cùng các trường hợp dữ liệu không hợp lệ và cạnh tranh chỗ. Nếu bị giới hạn quyền hoặc ngân sách, ghi lỗi, phạm vi bị ảnh hưởng và phương án tiếp tục.

### Tuần 3 — Tích hợp, bảo mật và giám sát

**Mục tiêu:** mở rộng nghiệp vụ và kết nối các dịch vụ hỗ trợ theo quyền của Learner Lab.

- [ ] Xây dựng hóa đơn và thanh toán giả lập; xử lý yêu cầu lặp bằng `idempotency_key`, kiểm tra giao dịch và trạng thái hóa đơn.
- [ ] Xây dựng yêu cầu sửa chữa; tích hợp S3 cho ảnh và lưu metadata, kiểm tra quyền truy cập và xử lý tải tệp thất bại.
- [ ] Xây dựng thông báo và tích hợp SNS theo kênh được chọn; kiểm tra trường hợp gửi thất bại. Bổ sung thống kê sức chứa và tỷ lệ lấp đầy.
- [ ] Triển khai xác thực, phân quyền theo vai trò và kiểm tra quyền sở hữu dữ liệu cho các API nghiệp vụ; kiểm tra trường hợp truy cập không được phép.
- [ ] Hoàn thiện cấu hình SAM cho các thành phần triển khai, rà soát quyền tối thiểu, cấu hình mạng, quản lý bí mật và tag tài nguyên.
- [ ] Thiết lập và kiểm tra log CloudWatch, theo dõi lỗi và giám sát phù hợp với quyền và ngân sách lab; tránh ghi thông tin nhạy cảm.
- [ ] Xây dựng giao diện tối thiểu cho các luồng được chọn và tích hợp API; ghi rõ các luồng chưa hoàn thành.

**Tiêu chí hoàn thành:** các luồng nghiệp vụ được chọn chạy xuyên suốt trên môi trường kiểm thử, có kết quả kiểm thử và minh chứng tích hợp; quyền truy cập và lỗi được kiểm tra, những tích hợp bị chặn được ghi nhận riêng.

### Tuần 4 — Kiểm thử tổng thể, báo cáo và demo

**Cập nhật ngày 31/12/2026** · [Báo cáo và nhật ký](../reports/week-04.md) · [65 ảnh minh chứng](../../evidence/week-04/README.md)

- [x] Kiểm tra [thanh toán từ React](../../evidence/week-04/frontend/06-payment-rds.png), [gửi lại yêu cầu qua API Gateway](../../evidence/week-04/README.md#thanh-toán-qua-api-gateway) và đối soát giao dịch trên RDS.
- [x] Kiểm tra [quản lý phòng, hồ sơ, phân bổ điện, bảo trì và trả phòng](../../evidence/week-04/README.md#giao-diện-react).
- [x] [Triển khai React trên AWS Amplify](../../evidence/week-04/README.md#triển-khai-giao-diện-trên-aws-amplify) và bổ sung [hướng dẫn theo vai trò](../user-guide.md).
- [x] Chạy [98 bài trên nhánh kiểm thử với MySQL](../../evidence/week-04/README.md#kiểm-thử-với-mysql), gồm duyệt đơn và thanh toán đồng thời. Kiểm tra lại pytest mặc định, kiểm thử Frontend và build sau hợp nhất.
- [x] Kiểm tra [CloudWatch](../../evidence/week-04/README.md#giám-sát-aws), đặt thời hạn lưu log và [rà soát tài nguyên](../../evidence/week-04/README.md#tối-ưu-tài-nguyên-aws).
- [x] Cập nhật [hướng dẫn chạy](../../README.md), báo cáo, phân công, phạm vi AI hỗ trợ và [kịch bản trình diễn khi có hoặc hết phiên lab](../reports/week-04.md#kịch-bản-trình-diễn).
- [ ] Chạy tất cả các bài kiểm thử với MySQL trên phiên bản sau hợp nhất. Rà soát các điều kiện Postman còn thiếu, lỗi kết nối và lỗi tích hợp dịch vụ.
- [ ] Trước buổi trình diễn, kiểm tra quyền IAM, mạng, thông tin nhạy cảm và ngân sách thực tế. Sau buổi trình diễn, ghi nhận chi phí và các tài nguyên đã dừng, xóa hoặc giữ lại theo quy định của lab.

**Tiêu chí hoàn thành:** có phiên bản được review, kết quả kiểm thử, tài liệu và kịch bản demo nhất quán; các lỗi còn lại có mức độ ảnh hưởng và người theo dõi.

## 4. Phụ thuộc và ưu tiên

1. **Quyền và ngân sách Learner Lab:** kiểm tra trước khi tạo hoặc triển khai tài nguyên; phiên và thông tin xác thực có thể hết hạn.
2. **Mạng và MySQL:** chuẩn bị hoặc xác minh VPC, subnet, security group và RDS trước khi kiểm tra API kết nối cơ sở dữ liệu trên AWS.
3. **Quy tắc nghiệp vụ và bảo mật:** thống nhất trạng thái cư trú, quyền theo vai trò và kiểm soát truy cập trước khi mở rộng giao diện và API cho người dùng.
4. **Dịch vụ tích hợp:** hoàn thiện luồng chính trước; S3, SNS và giám sát phụ thuộc quyền, cấu hình mạng và ngân sách thực tế.
5. **Kiểm thử và minh chứng:** thực hiện cùng từng hạng mục, không đợi đến tuần cuối; lưu ảnh và kết quả không chứa khóa, token hoặc mật khẩu.

Chi tiết thiết kế tại [design.md](../architecture/design.md), cách chạy dự án tại [README](../../README.md), hướng dẫn AWS CLI tại [aws-cli-setup.md](../aws/aws-cli-setup.md).
