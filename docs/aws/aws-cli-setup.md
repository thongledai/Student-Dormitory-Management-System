# Thiết lập và kiểm tra AWS CLI

Hướng dẫn này dùng PowerShell trên Windows để kết nối AWS CLI với AWS Learner Lab, kiểm tra môi trường trước khi triển khai Student Dormitory Management System (SDMS). Kết quả chỉ phản ánh tài khoản, Region và thời điểm chạy lệnh; các lệnh liệt kê không chứng minh ứng dụng đã hoạt động.

## 1. Chuẩn bị

- Khởi động Learner Lab và lấy thông tin AWS tạm thời theo hướng dẫn của lab. Bộ thông tin gồm access key ID, secret access key và session token; cần thay mới khi phiên hoặc thông tin xác thực hết hạn.
- Cài AWS CLI phiên bản 2 theo [hướng dẫn chính thức của AWS](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html), sau đó mở PowerShell mới và kiểm tra:

```powershell
aws --version
```

## 2. Cấu hình profile

Trong Windows, mở `%USERPROFILE%\.aws\credentials` bằng trình soạn thảo cục bộ, tạo thư mục hoặc file nếu chưa có. Điền ba giá trị từ Learner Lab vào profile sau; các giá trị trong ngoặc nhọn là chỗ giữ chỗ, không phải thông tin xác thực thực tế:

```ini
[learner-lab]
aws_access_key_id = <access-key-id>
aws_secret_access_key = <secret-access-key>
aws_session_token = <session-token>
```

Khi làm mới phiên, thay cả ba giá trị bằng bộ mới. Không lưu file credentials, khóa hoặc token vào repository, ảnh minh chứng hay tài liệu; không nhập giá trị bí mật trực tiếp trong lệnh để tránh lưu vào lịch sử shell. Xem [hướng dẫn dùng thông tin xác thực ngắn hạn của AWS](https://docs.aws.amazon.com/cli/latest/userguide/cli-authentication-short-term.html).

Đặt Region và định dạng đầu ra cho profile, rồi kiểm tra danh tính:

```powershell
aws configure set region us-east-1 --profile learner-lab
aws configure set output json --profile learner-lab
aws configure list --profile learner-lab
aws sts get-caller-identity --profile learner-lab --region us-east-1
```

Đối chiếu tài khoản và ARN trả về với Learner Lab. Trong ảnh [06](../evidence/aws-foundation/06-aws-cli-identity.png), lệnh STS đã trả về danh tính phiên; Region hiển thị trong `configure list` được lấy từ biến môi trường. Các lệnh kiểm tra dưới đây chỉ định `--region us-east-1` để tránh nhầm Region. `aws configure list` có thể hiển thị một phần khóa; che thông tin định danh trước khi chia sẻ ảnh.

## 3. Kiểm tra tài nguyên trước triển khai

Chạy các lệnh sau khi đã xác nhận danh tính. `--profile learner-lab` chọn profile; kết quả phụ thuộc quyền của phiên và có thể thay đổi. Một danh sách rỗng chỉ áp dụng cho phạm vi lệnh, tài khoản và Region được kiểm tra tại thời điểm chạy.

### IAM và mạng

```powershell
aws iam get-role --role-name LabRole --profile learner-lab --query "Role.{RoleName:RoleName,Arn:Arn,MaxSessionDuration:MaxSessionDuration}" --output table
aws iam list-attached-role-policies --role-name LabRole --profile learner-lab --output table
aws ec2 describe-vpcs --profile learner-lab --region us-east-1 --output json
aws ec2 describe-subnets --profile learner-lab --region us-east-1 --output json
aws ec2 describe-security-groups --profile learner-lab --region us-east-1 --output json
```

Ảnh [07](../evidence/aws-foundation/07-aws-cli-iam-check.jpg.png) cho thấy `LabRole` và 7 managed policy được gắn; danh sách này không chứng minh mọi quyền cần thiết. Ảnh [08](../evidence/aws-foundation/08-aws-cli-vpc-check.png) cho thấy VPC mặc định, 6 subnet và security group mặc định. Cần kiểm tra route table, đường mạng và các quy tắc security group trước khi chọn subnet và kết nối MySQL.

### Dịch vụ ứng dụng

```powershell
aws s3api list-buckets --profile learner-lab
aws lambda list-functions --profile learner-lab --region us-east-1 --query "Functions[*].FunctionName" --output json
aws apigateway get-rest-apis --profile learner-lab --region us-east-1 --output json
aws apigatewayv2 get-apis --profile learner-lab --region us-east-1 --output json
aws rds describe-db-instances --profile learner-lab --region us-east-1 --query "DBInstances[*].{Name:DBInstanceIdentifier,Engine:Engine,Status:DBInstanceStatus}" --output json
aws cloudformation list-stacks --profile learner-lab --region us-east-1 --query "StackSummaries[*].{Name:StackName,Status:StackStatus}" --output json
aws logs describe-log-groups --profile learner-lab --region us-east-1 --query "logGroups[*].logGroupName" --output json
```

- Ảnh [09](../evidence/aws-foundation/09-aws-cli-s3-check.png) trả về danh sách bucket rỗng; lệnh `list-buckets` kiểm tra phạm vi tài khoản, không chỉ một Region.
- Ảnh [10](../evidence/aws-foundation/10-aws-cli-lambda-check.png) liệt kê 5 Lambda; tên hiển thị chưa cho thấy Lambda của SDMS. Ảnh [11](../evidence/aws-foundation/11-aws-cli-api-gateway-check.png) trả về danh sách rỗng cho cả REST API và API Gateway v2.
- Ảnh [12](../evidence/aws-foundation/12-aws-cli-rds-check.png) chỉ có lệnh RDS, chưa có kết quả rõ ràng. Chạy lại lệnh RDS với `--output json` và chụp cả lệnh lẫn kết quả; `[]` thể hiện danh sách DB instance rỗng trong phạm vi kiểm tra.
- Ảnh [13](../evidence/aws-foundation/13-aws-cli-cloudformation-check.png) có một stack `CREATE_COMPLETE`, nhưng tên không phải stack dự kiến `sdms-dev`. Ảnh [14](../evidence/aws-foundation/14-aws-cli-cloudwatch-check.png) cho thấy 3 nhóm log Lambda, chưa thấy nhóm log SDMS.

### Kiểm tra quyền tạo VPC bằng dry run

```powershell
aws ec2 create-vpc --cidr-block 10.0.0.0/16 --dry-run --profile learner-lab --region us-east-1
```

Lệnh này kiểm tra quyền mà không tạo VPC. Phản hồi `DryRunOperation` cho biết được phép thực hiện thao tác được kiểm tra; `UnauthorizedOperation` cho biết không được phép. Lỗi khác cần được xem xét riêng. Kết quả không chứng minh quyền tạo các tài nguyên mạng khác. Xem [tài liệu CreateVpc của AWS](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_CreateVpc.html).

Ảnh [15](../evidence/aws-foundation/15-aws-cli-vpc-dry-run.png) hiện chỉ hiển thị `git push`, nên cần chụp lại cả lệnh và phản hồi dry run.

## 4. Xử lý lỗi thường gặp

- `ExpiredToken` hoặc thông tin xác thực không hợp lệ: kiểm tra phiên Learner Lab, lấy lại bộ ba giá trị và cập nhật profile; chạy lại `sts get-caller-identity`.
- `Unable to locate credentials`: kiểm tra tên profile, vị trí file credentials và đủ ba trường của bộ thông tin tạm thời. Không in nội dung file để kiểm tra hoặc chụp màn hình.
- `AccessDenied` hoặc `UnauthorizedOperation`: ghi lại thao tác và lỗi, kiểm tra quyền của danh tính theo quy định lab; không suy rộng thành kết luận cho các dịch vụ khác.
- Không thấy tài nguyên: đối chiếu tài khoản qua STS, Region được chỉ định và quyền liệt kê trước khi kết luận.

Tiến độ tổng thể và các bước triển khai còn lại được ghi trong [AWS Foundation](aws-foundation.md).
