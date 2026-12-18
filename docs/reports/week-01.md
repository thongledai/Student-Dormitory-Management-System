# BÁO CÁO TIẾN ĐỘ ĐỒ ÁN – TUẦN 01

**Môn học:** Điện toán đám mây

**Đề tài:** Student Dormitory Management System – Hệ thống quản lý ký túc xá sinh viên trên AWS

**Thời gian báo cáo:** 07/12/2026 – 11/12/2026

**Repository:** https://github.com/thongledai/Student-Dormitory-Management-System

## 1. Mục tiêu tuần 1

- Khảo sát và phân tích yêu cầu nghiệp vụ của hệ thống.
- Nghiên cứu các dịch vụ điện toán đám mây trên nền tảng AWS.
- Lựa chọn công nghệ và định hướng kiến trúc Serverless.
- Thiết kế cơ sở dữ liệu phục vụ quản lý ký túc xá sinh viên.
- Khởi tạo mã nguồn Backend và xây dựng chức năng quản lý tòa nhà.
- Thiết lập môi trường AWS Learner Lab và các tài nguyên hạ tầng ban đầu.
- Khởi tạo cấu hình Infrastructure as Code bằng AWS SAM.

## 2. Công việc đã thực hiện

### 2.1. Phân tích nghiệp vụ

Nhóm đã xác định các nhóm chức năng chính của hệ thống, bao gồm:

- Quản lý tài khoản và phân quyền.
- Quản lý sinh viên, tòa nhà và phòng ở.
- Quản lý đăng ký cư trú và hợp đồng.
- Quản lý hóa đơn và thanh toán giả lập.
- Quản lý yêu cầu sửa chữa, báo cáo hư hỏng.
- Quản lý hình ảnh, thông báo và thống kê tỷ lệ lấp đầy.

### 2.2. Lựa chọn công nghệ

| Thành phần             | Công nghệ          |
| ---------------------- | ------------------ |
| Backend                | Python 3.13        |
| Cơ sở dữ liệu          | MySQL 8.0          |
| Database Connector     | PyMySQL            |
| Serverless Computing   | AWS Lambda         |
| API Management         | Amazon API Gateway |
| Cloud Database         | Amazon RDS         |
| Object Storage         | Amazon S3          |
| Networking             | Amazon VPC         |
| Notification           | Amazon SNS         |
| Monitoring             | Amazon CloudWatch  |
| Infrastructure as Code | AWS SAM            |
| Testing                | Pytest             |
| Version Control        | Git và GitHub      |

### 2.3. Thiết kế cơ sở dữ liệu

Nhóm đã thiết kế cơ sở dữ liệu quan hệ gồm 13 bảng, xác định các khóa chính, khóa ngoại, ràng buộc dữ liệu và mối quan hệ giữa các thực thể.

Các sản phẩm đã xây dựng:

- database/sdms_schema.sql
- database/seed.sql
- database/test_queries.sql
- docs/architecture/erd.md

Cơ sở dữ liệu được thiết kế nhằm hỗ trợ quản lý thông tin sinh viên, phòng ở, hợp đồng, hóa đơn, thanh toán và các yêu cầu bảo trì.

### 2.4. Xây dựng Backend

Nhóm đã khởi tạo cấu trúc Backend theo mô hình phân tầng Handler – Service – Repository.

Các kết quả đạt được:

- Xây dựng cấu hình kết nối MySQL.
- Xây dựng API Health Check.
- Xây dựng chức năng CRUD quản lý tòa nhà.
- Xử lý kiểm tra dữ liệu và các giao dịch với cơ sở dữ liệu.
- Xây dựng mã nguồn Unit Test và Integration Test.

Kết quả chạy kiểm thử trên phiên bản mã nguồn cuối tuần sẽ được bổ sung vào thư mục minh chứng.

### 2.5. Thiết lập nền tảng AWS

Nhóm đã thực hiện các công việc chuẩn bị môi trường triển khai trên AWS Learner Lab:

- Khởi động Learner Lab.
- Kiểm tra IAM LabRole và các quyền được cấp.
- Thiết lập và kiểm tra kết nối AWS CLI.
- Lựa chọn Region us-east-1.
- Khởi tạo Amazon VPC với CIDR 10.0.0.0/16.
- Tạo hai Private Subnet tại hai Availability Zone.
- Thiết lập Private Route Table.
- Tạo Security Group cho Lambda và RDS.
- Khởi tạo Amazon S3 Bucket phục vụ lưu trữ hình ảnh.
- Kiểm tra upload đối tượng và hạn chế truy cập công khai trên S3.

Các thông tin cấu hình và ảnh minh chứng được lưu trong repository của dự án.

### 2.6. Khởi tạo Infrastructure as Code

Nhóm đã sử dụng AWS SAM để xây dựng cấu hình hạ tầng Serverless ban đầu.

Các thành phần được định nghĩa:

- Amazon API Gateway REST API.
- Health Check Lambda Function.
- Building Management Lambda Function.
- Cấu hình VPC và các tham số kết nối cơ sở dữ liệu.
- Script đóng gói và build mã nguồn.

Nhóm đã ghi nhận kết quả SAM Validate và SAM Build thành công trong tài liệu minh chứng. Hệ thống chưa được xác nhận triển khai hoàn chỉnh trên AWS.

### 2.7. Quản lý mã nguồn

Nhóm sử dụng GitHub để quản lý mã nguồn và phối hợp phát triển dự án.

Tại thời điểm tổng hợp báo cáo:

- Tổng số nhánh: 9.
- Số nhánh công việc đã được hợp nhất vào main: 8.
- Tổng số Pull Request: 11.
- Số Pull Request đã merge: 10.
- Số Pull Request đã đóng không merge: 1.
- Số Pull Request đang mở: 0.

Toàn bộ commit trên các nhánh công việc hiện tại đã được tích hợp vào nhánh main.

## 3. Phân công công việc và thời gian thực hiện

### 3.1. Thành viên 1 – Lê Châu Dưỡng

**Vai trò:** Phát triển Backend, xây dựng cấu hình AWS SAM và thiết lập nền tảng AWS.

| STT | Công việc thực hiện                                               | Ngày thực hiện | Thời lượng dự kiến |
| --- | ----------------------------------------------------------------- | -------------- | -----------------: |
| 1   | Khởi tạo dự án và cấu trúc thư mục trên GitHub                    | 08/12/2026     |            0,5 giờ |
| 2   | Phân tích nghiệp vụ và thiết kế cấu trúc cơ sở dữ liệu MySQL      | 09/12/2026     |              2 giờ |
| 3   | Khởi tạo Backend, cấu hình kết nối MySQL và xây dựng Health Check | 09/12/2026     |            1,5 giờ |
| 4   | Xây dựng Service và API quản lý tòa nhà                           | 10/12/2026     |              2 giờ |
| 5   | Xây dựng mã nguồn kiểm thử kết nối cơ sở dữ liệu                  | 10/12/2026     |              1 giờ |
| 6   | Khởi tạo AWS SAM Template và script Build                         | 10/12/2026     |            1,5 giờ |
| 7   | Thực hiện SAM Validate và SAM Build, lưu minh chứng               | 10/12/2026     |            0,5 giờ |
| 8   | Khởi động AWS Learner Lab, kiểm tra IAM LabRole                   | 11/12/2026     |              1 giờ |
| 9   | Cấu hình AWS CLI và kiểm tra quyền truy cập các dịch vụ AWS       | 11/12/2026     |            1,5 giờ |
| 10  | Viết tài liệu AWS Foundation, hướng dẫn AWS CLI và lưu minh chứng | 11/12/2026     |              1 giờ |
|     | **Tổng thời gian dự kiến**                                        |                |       **12,5 giờ** |

**Kết quả đạt được:**

- Hoàn thành cấu trúc Backend ban đầu.
- Xây dựng cấu trúc cơ sở dữ liệu gồm 13 bảng.
- Xây dựng API Health Check và API quản lý tòa nhà.
- Khởi tạo cấu hình hạ tầng Serverless bằng AWS SAM.
- Chuẩn bị môi trường AWS Learner Lab, IAM và AWS CLI.
- Cập nhật tài liệu kỹ thuật và minh chứng thực hiện.

### 3.2. Thành viên 2 – Lê Đại Thông (thongledai)

**Vai trò:** Hoàn thiện tầng Repository, dữ liệu mẫu, thiết lập hạ tầng mạng và lưu trữ trên AWS.

| STT | Công việc thực hiện                                        | Ngày ghi nhận trên GitHub | Thời lượng dự kiến |
| --- | ---------------------------------------------------------- | ------------------------- | -----------------: |
| 1   | Hoàn thiện tầng Repository quản lý tòa nhà                 | 11/12/2026                |            1,5 giờ |
| 2   | Hoàn thiện giao dịch CRUD và xử lý lỗi cơ sở dữ liệu       | 11/12/2026                |            1,5 giờ |
| 3   | Xây dựng và bổ sung mã nguồn kiểm thử CRUD tòa nhà         | 11/12/2026                |              1 giờ |
| 4   | Xây dựng dữ liệu giả lập seed.sql và test_queries.sql      | 11/12/2026                |            1,5 giờ |
| 5   | Xây dựng sơ đồ quan hệ thực thể ERD                        | 11/12/2026                |              1 giờ |
| 6   | Cập nhật README và hướng dẫn thiết lập dự án               | 11/12/2026                |            0,5 giờ |
| 7   | Khởi tạo và cấu hình Amazon VPC                            | 11/12/2026                |              1 giờ |
| 8   | Thiết lập hai Private Subnet tại hai Availability Zone     | 11/12/2026                |            0,5 giờ |
| 9   | Thiết lập Private Route Table                              | 11/12/2026                |            0,5 giờ |
| 10  | Cấu hình Security Group cho Lambda và RDS                  | 11/12/2026                |              1 giờ |
| 11  | Khởi tạo Amazon S3, cấu hình bảo mật và kiểm thử truy cập  | 11/12/2026                |            1,5 giờ |
| 12  | Bổ sung Resource Tags, tài liệu và hình ảnh minh chứng AWS | 11/12/2026                |              1 giờ |
|     | **Tổng thời gian dự kiến**                                 |                           |       **12,5 giờ** |

**Kết quả đạt được:**

- Hoàn thiện tầng Repository và giao dịch CRUD quản lý tòa nhà.
- Bổ sung dữ liệu giả lập và truy vấn kiểm tra cơ sở dữ liệu.
- Hoàn thiện sơ đồ ERD và tài liệu README.
- Thiết lập hạ tầng mạng riêng trên AWS.
- Thiết lập Security Group bảo vệ kết nối giữa Lambda và RDS.
- Khởi tạo S3 Bucket phục vụ lưu trữ hình ảnh.
- Bổ sung tài liệu và hình ảnh minh chứng cấu hình AWS.

### 3.3. Tổng hợp thời gian thực hiện

| Thành viên    | Số công việc | Thời lượng dự kiến | Tỷ lệ thời lượng |
| ------------- | -----------: | -----------------: | ---------------: |
| Lê Châu Dưỡng     |           10 |           12,5 giờ |              50% |
| Lê Đại Thông  |           12 |           12,5 giờ |              50% |
| **Tổng cộng** |       **22** |         **25 giờ** |         **100%** |

Hai thành viên phối hợp phát triển dự án thông qua GitHub, sử dụng các nhánh riêng theo từng nhiệm vụ và Pull Request để tích hợp mã nguồn vào nhánh main.

Việc phân công tập trung vào hai nhóm nhiệm vụ chính: phát triển Backend và xây dựng hạ tầng điện toán đám mây. Qua đó, các thành viên có thể thực hiện công việc song song, hạn chế xung đột mã nguồn và đảm bảo tiến độ chung của dự án.

_Ghi chú: Ngày ghi nhận công việc được tham chiếu từ lịch sử commit trên GitHub. Thời lượng trong bảng là số giờ ước tính, cần được từng thành viên xác nhận và thay thế bằng thời gian thực tế trước khi nộp báo cáo._

## 4. Kết quả đạt được

Nhóm đã xây dựng nền tảng ban đầu cho hệ thống quản lý ký túc xá sinh viên, bao gồm cơ sở dữ liệu, Backend, cấu hình AWS SAM và các tài nguyên mạng, lưu trữ trên AWS.

Kiến trúc hệ thống được định hướng theo mô hình Serverless nhằm tận dụng các dịch vụ quản lý của AWS, hạn chế công việc quản trị máy chủ và hỗ trợ khả năng mở rộng trong các giai đoạn tiếp theo.

## 5. Khó khăn và hạn chế

- AWS Learner Lab giới hạn một số quyền IAM và sử dụng thông tin xác thực tạm thời.
- Cần tiếp tục kiểm tra quyền triển khai AWS Lambda và CloudFormation.
- Chưa có minh chứng triển khai và kết nối thành công giữa AWS Lambda với Amazon RDS.
- Các chức năng nghiệp vụ ngoài quản lý tòa nhà chưa được triển khai đầy đủ.
- Cần bổ sung kết quả kiểm thử Backend trên phiên bản mã nguồn cuối tuần.

## 6. Kế hoạch tuần 2

- Khởi tạo DB Subnet Group và Amazon RDS MySQL.
- Triển khai cấu trúc cơ sở dữ liệu và dữ liệu giả lập lên RDS.
- Hoàn thiện cấu hình AWS SAM phù hợp với quyền của Learner Lab.
- Triển khai AWS Lambda và API Gateway.
- Kiểm tra kết nối từ Lambda đến RDS.
- Kiểm thử API Health Check và API quản lý tòa nhà trên AWS.
- Phát triển chức năng quản lý phòng và sinh viên.
- Tiếp tục cập nhật tài liệu và minh chứng thực hiện.

## 7. Kết luận

Trong tuần đầu tiên, nhóm đã cơ bản hoàn thành các công việc nghiên cứu, thiết kế, khởi tạo mã nguồn và thiết lập hạ tầng AWS ban đầu. Những kết quả đạt được tạo nền tảng để triển khai hệ thống lên môi trường điện toán đám mây và phát triển các chức năng nghiệp vụ trong những tuần tiếp theo.
