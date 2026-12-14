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
