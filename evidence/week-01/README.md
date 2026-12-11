## Kiểm tra và Build AWS SAM

- Python Runtime: 3.13.6 (Local)
- AWS Lambda Runtime: Python 3.13
- SAM Validate: Thành công
- SAM Build: Thành công
- Lambda Functions: HealthFunction, BuildingFunction
- Build Artifacts: .aws-sam/build/

### Minh chứng

![SAM Validate and Build](sam-validate-and-build.png)

---

## Thiết lập Amazon VPC

- Region: us-east-1
- VPC Name: sdms-vpc
- IPv4 CIDR: 10.0.0.0/16
- IPv6 CIDR: Không sử dụng
- Tenancy: Default
- State: Available
- DNS Resolution: Enabled
- DNS Hostnames: Enabled
- Resource Tags: Project, Owner
- Kết quả: Tạo VPC thành công

### Minh chứng

#### Thông tin chi tiết VPC

![VPC Details](aws/vpc/aws-vpc-detail.png)

#### Resource Map

![VPC Map](aws/vpc/aws-vpc-resource-map.png)

#### VPC Tag

![VPC Tag](aws/vpc/aws-vpc-tag.png)

---

## Thiết lập Private Subnet

- Region: us-east-1
- VPC: sdms-vpc
- Số lượng Subnet: 2
- Auto-assign public IPv4: Disabled
- Resource Tags: Project, Owner
- Kết quả: Tạo hai Private Subnet thành công

### Thông tin cấu hình

| Subnet Name | Availability Zone | IPv4 CIDR |
|---|---|---|
| sdms-private-subnet-1 | us-east-1a | 10.0.1.0/24 |
| sdms-private-subnet-2 | us-east-1b | 10.0.2.0/24 |

### Minh chứng

#### Danh sách Subnet

![Subnet List](aws/subnet/aws-subnet-list.png)

#### Private Subnet 1

![Private Subnet 1](aws/subnet/aws-private-subnet-1.png)

#### Private Subnet 2

![Private Subnet 2](aws/subnet/aws-private-subnet-2.png)

---

## Thiết lập Private Route Table

- Region: us-east-1
- VPC: sdms-vpc
- Route Table Name: sdms-private-rt
- Destination: 10.0.0.0/16
- Target: local
- Route Status: Active
- Explicit Subnet Associations: 2
- Internet Gateway Route: Không sử dụng
- NAT Gateway Route: Không sử dụng
- Resource Tags: Project, Owner
- Kết quả: Tạo và cấu hình Route Table thành công

### Subnet Associations

| Subnet Name | IPv4 CIDR |
|---|---|
| sdms-private-subnet-1 | 10.0.1.0/24 |
| sdms-private-subnet-2 | 10.0.2.0/24 |

### Minh chứng

#### Thông tin chi tiết Route Table

![Route Table Details](aws/route_table/aws-route-table-detail.png)

#### Subnet Associations

![Subnet Associations](aws/route_table/aws-route-table-associations.png)

#### Subnet Tag
![Subnet Tag](aws\route_table\aws-route-table-tag.png)

---

## Thiết lập Security Group

- Region: us-east-1
- VPC: sdms-vpc
- Số lượng Security Group: 2
- Resource Tags: Project, Owner
- Kết quả: Tạo và cấu hình Security Group thành công

### Lambda Security Group

- Security Group Name: sdms-lambda-sg
- Inbound Rules: Không có
- Outbound Rules: All traffic
- Outbound Destination: 0.0.0.0/0

### RDS Security Group

- Security Group Name: sdms-rds-sg
- Inbound Type: MySQL/Aurora
- Protocol: TCP
- Port: 3306
- Source: sdms-lambda-sg
- Outbound Rules: All traffic
- Outbound Destination: 0.0.0.0/0

### Mục đích bảo mật

- Chỉ cho phép các tài nguyên thuộc Lambda Security Group kết nối MySQL đến Amazon RDS.
- Không mở cổng MySQL 3306 cho Internet.
- Kiểm soát lưu lượng mạng giữa Lambda và RDS.

### Minh chứng

#### Danh sách Security Group

![Security Group List](aws/security_group/aws-sg-list.png)

#### Lambda Security Group - Outbound Rules

![Lambda Outbound Rules](aws/security_group/aws-lambda-sg-outbound.png)

#### RDS Security Group - Inbound Rules

![RDS Inbound Rules](aws/security_group/aws-rds-sg-inbound.png)

#### RDS Security Group - Outbound Rules

![RDS Outbound Rules](aws/security_group/aws-rds-sg-outbound.png)

#### RDS Tag

![RDS Tag](aws\security_group\aws-rds-sg-tag.png)

#### Lambda Tag

![RDS Tag](aws\security_group\aws-lambda-sg-tag.png)
---

## Thiết lập Amazon S3

- Region: us-east-1
- Bucket Name: sdms-fault-images-82641
- Bucket Type: General purpose
- Object Ownership: Bucket owner enforced
- ACLs: Disabled
- Block Public Access: Enabled
- Bucket Versioning: Disabled
- Default Encryption: SSE-S3
- Object Lock: Disabled
- Resource Tags: Project, Owner
- Kết quả: Tạo Amazon S3 Bucket thành công

### Mục đích sử dụng

- Lưu trữ hình ảnh báo cáo hư hỏng thiết bị.
- Quản lý hình ảnh thông qua S3 Object Key.
- Không cho phép truy cập hình ảnh công khai.
- Tích hợp với AWS Lambda trong các giai đoạn tiếp theo.

### Kiểm thử Amazon S3

| Test Case | Expected Result | Actual Result |
|---|---|---|
| Create Bucket | Success | Success |
| Upload Object | Success | Success |
| Open Object via AWS Console | Success | Success |
| Anonymous Object Access | AccessDenied | AccessDenied |
| Default Encryption | SSE-S3 | SSE-S3 |

### Minh chứng

#### Thông tin S3 Bucket

![S3 Bucket Details](aws/s3/aws-s3-properties.png)

#### Cấu hình quyền truy cập

![S3 Permissions](aws/s3/aws-s3-permissions.png)


#### Kiểm thử Upload Object

![S3 Upload Test](aws/s3/aws-s3-upload-test.png)

#### Kiểm thử truy cập công khai

![S3 Access Denied](aws/s3/aws-s3-access-denied.png)

#### S3 Tag

![S3 Tag](aws/s3/aws-s3-tag.png)


