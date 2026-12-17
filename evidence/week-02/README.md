# Minh chứng thực hiện tuần 2

## Thiết lập DB Subnet Group

- Region: us-east-1
- DB Subnet Group Name: sdms-db-subnet-group
- Description: DB subnet group for SDMS RDS MySQL
- VPC: sdms-vpc
- VPC CIDR: 10.0.0.0/16
- Số lượng Availability Zone: 2
- Số lượng Subnet: 2
- Status: Complete
- Network Type: IPv4
- Resource Tags: Project, Owner
- Kết quả: Tạo DB Subnet Group thành công

### Mục đích sử dụng

- Chuẩn bị hạ tầng mạng cho Amazon RDS MySQL.
- Tái sử dụng Private Subnet đã tạo trong tuần 1.
- Đáp ứng yêu cầu về Availability Zone của Amazon RDS.
- Hỗ trợ triển khai cơ sở dữ liệu trong mạng riêng.

### Thông tin cấu hình

| Subnet Name | Availability Zone | IPv4 CIDR |
|---|---|---|
| sdms-private-subnet-1 | us-east-1a | 10.0.1.0/24 |
| sdms-private-subnet-2 | us-east-1b | 10.0.2.0/24 |

### Minh chứng

#### Danh sách DB Subnet Group

![DB Subnet Group List](aws/db_subnet_group/aws-db-subnet-group-list.png)

#### Thông tin chi tiết DB Subnet Group

![DB Subnet Group Details](aws/db_subnet_group/aws-db-subnet-group-detail.png)


### Kết quả kiểm tra

- DB Subnet Group thuộc VPC của dự án.
- Hai Private Subnet thuộc hai Availability Zone khác nhau.
- DB Subnet Group có trạng thái Complete.
- Các Subnet có trạng thái Active.
- Đã kiểm tra cấu hình thông qua AWS Management Console.
- Chưa khởi tạo Amazon RDS MySQL Instance.

## Chuẩn bị backend với AWS SAM

Tuần 2 đã kiểm tra môi trường lab, rà soát IAM role và đóng gói hai hàm Lambda theo [hướng dẫn trong thư mục infra](../../infra/README.md).

### Kiểm tra môi trường và IAM

| Minh chứng | Kết quả quan sát |
|---|---|
| [01. Môi trường Docker](aws/sam/01-sam-environment-check.png) | Docker Client 29.6.1 sử dụng context `desktop-linux`. |
| [02. Danh tính AWS STS](aws/sam/02-aws-sts-identity.png) | Profile `default` sử dụng phiên làm việc của role `voclabs`. |
| [03. Trust policy của LabRole](aws/sam/03-iam-lab-role.png) | Danh sách dịch vụ được phép sử dụng role có `lambda.amazonaws.com`. |
| [04. Managed policy của LabRole](aws/sam/04-iam-attached-policies.png) | Có 7 policy được gắn vào role. |
| [05. Inline policy của LabRole](aws/sam/05-iam-inline-policies.png) | AWS CLI trả về danh sách rỗng. |

### Build hai hàm Lambda

Chạy `.\infra\build.ps1` từ thư mục gốc. SAM báo `Build Succeeded` sau khi đóng gói `HealthFunction` và `BuildingFunction` trong container Python 3.13 (`x86_64`). Template đầu ra nằm tại `.aws-sam/build/template.yaml`.

![Kết quả build hai hàm Lambda bằng AWS SAM](aws/sam/06-sam-build.png)

### Kiểm tra template

Lệnh `sam validate --lint` xác nhận `infra/template.yaml` hợp lệ với region `us-east-1` và profile `default`.

![Kết quả kiểm tra template bằng SAM CLI](aws/sam/07-sam-validate.png)

Các minh chứng trên xác nhận bước build và kiểm tra template. Chưa có minh chứng triển khai stack, gọi API hoặc kiểm tra kết nối từ Lambda đến RDS.
