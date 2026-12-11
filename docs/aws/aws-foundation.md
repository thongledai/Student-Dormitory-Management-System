# AWS Foundation

## 1. Mục đích và phạm vi

Tài liệu ghi lại bước chuẩn bị môi trường AWS cho dự án **Student Dormitory Management System** (SDMS): truy cập Learner Lab, kiểm tra Region và IAM role, đồng thời đối chiếu với cấu hình hạ tầng trong mã nguồn. Các ảnh minh chứng chỉ phản ánh trạng thái tại thời điểm chụp, không chứng minh hệ thống đã được triển khai thành công.

## 2. Môi trường AWS

| Nội dung      | Ghi nhận                                                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------------------- |
| Môi trường    | AWS Learner Lab; phiên lab đã được khởi động tại thời điểm chụp.                                            |
| Region        | Console hiển thị US East (N. Virginia); cấu hình SAM dùng `us-east-1`.                                      |
| IAM role      | `LabRole` có sẵn trong tài khoản lab.                                                                       |
| Stack dự kiến | `sdms-dev`, theo `infra/samconfig.toml`.                                                                    |
| Ngân sách lab | Ảnh phiên lab hiển thị mức sử dụng $0 trên $50 tại thời điểm chụp; số dư và thời hạn phiên có thể thay đổi. |

AWS Learner Lab sử dụng phiên và thông tin xác thực tạm thời. Khi phiên hết hạn, cần khởi động lại lab và lấy thông tin xác thực mới theo hướng dẫn của môi trường học tập. Không lưu access key, secret key hoặc session token vào repository, ảnh chia sẻ hay tài liệu.

## Tiến độ kiểm tra AWS CLI

Ảnh chụp ngày 11/12/2026 ghi nhận profile `learner-lab` đã gọi STS thành công. Region hiển thị là `us-east-1`; ảnh cho thấy giá trị Region đến từ biến môi trường. Hướng dẫn thiết lập và chạy lại các lệnh nằm trong [aws-cli-setup.md](aws-cli-setup.md).

| Hạng mục                          | Tiến độ theo ảnh minh chứng                                                                                                 |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Danh tính và IAM                  | Đã kiểm tra danh tính phiên, `LabRole` và 7 managed policy được gắn. Chưa xác nhận đầy đủ quyền triển khai.                 |
| Mạng                              | Đã liệt kê VPC mặc định, 6 subnet và security group mặc định. Chưa xác nhận subnet riêng hoặc kết nối đến MySQL.            |
| S3, Lambda và API Gateway         | Danh sách bucket rỗng; có 5 Lambda được liệt kê nhưng chưa thấy tên Lambda SDMS; danh sách REST API và API Gateway v2 rỗng. |
| RDS                               | Chưa có kết quả rõ ràng trong ảnh; cần chạy lại và chụp kết quả.                                                            |
| CloudFormation và CloudWatch Logs | Có một stack `CREATE_COMPLETE` với tên khác `sdms-dev` và 3 nhóm log Lambda; chưa có minh chứng triển khai SDMS.            |
| Quyền tạo VPC                     | Chưa có minh chứng dry run: ảnh hiện tại chụp `git push`. Cần chạy lại dry run và chụp phản hồi.                            |

Các kết quả liệt kê chỉ phản ánh phạm vi và thời điểm kiểm tra. Chưa thể kết luận hệ thống SDMS đã triển khai, API hoạt động hoặc kết nối cơ sở dữ liệu thành công.

## 3. Kiểm tra IAM

Trang IAM xác nhận có role `LabRole`. Trong phần trust relationships, danh sách principal hiển thị có `lambda.amazonaws.com`; điều này cho thấy Lambda nằm trong các dịch vụ được tin cậy trên phần policy nhìn thấy, nhưng không tự chứng minh role có đủ quyền cho mọi thao tác của ứng dụng.

Trang permissions hiển thị 7 managed policy: 4 policy do AWS quản lý và 3 policy do môi trường lab quản lý. Nội dung chi tiết của các policy lab không được thể hiện trong ảnh, vì vậy quyền thực tế cần được kiểm tra theo từng thao tác. Ảnh cũng hiển thị lỗi từ chối `access-analyzer:ListPolicyGenerations`; đây là giới hạn quan sát được đối với chức năng Access Analyzer, không đủ để kết luận các dịch vụ khác bị chặn.

Khi triển khai, kiểm tra quyền của danh tính triển khai và role thực thi Lambda theo yêu cầu thực tế của lab. Ưu tiên quyền tối thiểu; không chỉnh sửa `LabRole` nếu không được môi trường lab cho phép. Template hiện tại không chỉ định `LabRole` cho các hàm Lambda; SAM sẽ xử lý role theo cấu hình của template và quyền triển khai có sẵn.

## 4. Hạ tầng trong mã nguồn

[`infra/template.yaml`](../../infra/template.yaml) mô tả backend serverless bằng AWS SAM:

```text
Client được cấp quyền IAM
        │
        ▼
API Gateway REST API (AWS_IAM)
        │
        ├── GET /health ──────────────► Health Lambda
        └── /buildings, /buildings/{id} ► Building Lambda
                                               │
                                               ▼
                                      MySQL / RDS có sẵn
```

- API Gateway sử dụng endpoint Regional, stage theo tham số `Environment` và authorizer mặc định `AWS_IAM`; client cần quyền gọi API và ký yêu cầu phù hợp.
- Hai Lambda dùng Python 3.13, bộ nhớ 256 MB và timeout 30 giây. Các hàm được cấu hình sử dụng subnet riêng và security group truyền qua tham số.
- Template nhận endpoint, cổng, tên cơ sở dữ liệu, người dùng và mật khẩu MySQL qua tham số. `DBPassword` có `NoEcho`, nhưng hiện vẫn được đưa vào biến môi trường Lambda; cần quản lý quyền truy cập cấu hình và cân nhắc dùng AWS Secrets Manager cho môi trường thực tế.
- Template **không tạo** VPC, subnet, security group hay RDS. Các tài nguyên này và kết nối mạng từ Lambda đến MySQL phải được chuẩn bị riêng. Cấu hình `DBPort` mặc định là `3306`.
- Các giá trị output gồm URL API, URL health, URL buildings và ARN của hai Lambda. Chi tiết API tòa nhà được mô tả trong [building-api.md](../architecture/building-api.md).

Các thành phần trên là cấu hình trong repository; chưa có minh chứng trong tài liệu này về stack, kết nối cơ sở dữ liệu hoặc API đang hoạt động trên AWS.

## 5. Chuẩn bị và kiểm tra trước triển khai

1. Khởi động Learner Lab, mở AWS Console và xác nhận Region `us-east-1` cùng thời hạn phiên còn hiệu lực.
2. Kiểm tra quyền triển khai CloudFormation/SAM, tạo hoặc sử dụng Lambda role theo quy định của lab; xác nhận quyền gọi API cho danh tính dùng để kiểm thử.
3. Chuẩn bị MySQL/RDS, subnet và security group cùng VPC phù hợp. Cho phép kết nối từ security group của Lambda đến cổng MySQL trên security group của cơ sở dữ liệu; kiểm tra đường mạng và thông tin đăng nhập.
4. Chuẩn bị các tham số `DBHost`, `DBPort`, `DBName`, `DBUser`, `DBPassword`, `PrivateSubnetIds` và `LambdaSecurityGroupId`. Không đưa mật khẩu vào mã nguồn hoặc lệnh được lưu trong lịch sử shell.
5. Build, validate và triển khai theo cấu hình SAM sau khi đã kiểm tra script build và các tham số. `infra/samconfig.toml` cấu hình stack `sdms-dev`, Region `us-east-1`, `CAPABILITY_IAM` và yêu cầu xác nhận changeset.
6. Sau khi triển khai, kiểm tra trạng thái CloudFormation, output, CloudWatch Logs và gọi API bằng danh tính IAM được cấp quyền. Kiểm tra `/health` và các route `/buildings`; một URL hiển thị trong output chưa đủ chứng minh kết nối cơ sở dữ liệu thành công.
7. Theo dõi chi phí và thời gian lab; khi kết thúc, xử lý tài nguyên theo quy định của lab và nhu cầu lưu dữ liệu.

## 6. Minh chứng

| Minh chứng                                                                               | Nội dung                                             |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [AWS Console Home](../evidence/aws-foundation/02-aws-console-home.jpg)                   | Console và Region N. Virginia.                       |
| [IAM LabRole](../evidence/aws-foundation/03-iam-lab-role.jpg)                            | Thông tin role và lỗi Access Analyzer được quan sát. |
| [Trust relationships](../evidence/aws-foundation/04-iam-trust-relationships.jpg)         | Phần danh sách trusted entities có Lambda.           |
| [Permissions](../evidence/aws-foundation/05-iam-permissions.jpg)                         | Danh sách 7 managed policy gắn với role.             |
| [AWS CLI identity](../evidence/aws-foundation/06-aws-cli-identity.png)                   | Profile, Region được dùng và danh tính STS.          |
| [AWS CLI IAM](../evidence/aws-foundation/07-aws-cli-iam-check.jpg.png)                   | `LabRole` và các managed policy được gắn.            |
| [AWS CLI VPC](../evidence/aws-foundation/08-aws-cli-vpc-check.png)                       | VPC, subnet và security group được liệt kê.          |
| [AWS CLI S3](../evidence/aws-foundation/09-aws-cli-s3-check.png)                         | Danh sách bucket rỗng.                               |
| [AWS CLI Lambda](../evidence/aws-foundation/10-aws-cli-lambda-check.png)                 | Danh sách Lambda được tìm thấy.                      |
| [AWS CLI API Gateway](../evidence/aws-foundation/11-aws-cli-api-gateway-check.png)       | Danh sách REST API và API Gateway v2 rỗng.           |
| [AWS CLI RDS](../evidence/aws-foundation/12-aws-cli-rds-check.png)                       | Chưa thấy kết quả; cần chụp lại.                     |
| [AWS CLI CloudFormation](../evidence/aws-foundation/13-aws-cli-cloudformation-check.png) | Một stack hoàn tất, tên khác `sdms-dev`.             |
| [AWS CLI CloudWatch Logs](../evidence/aws-foundation/14-aws-cli-cloudwatch-check.png)    | Ba nhóm log Lambda được liệt kê.                     |
