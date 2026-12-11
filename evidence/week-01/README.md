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

#### Resource Tags

![VPC Tags](aws/vpc/aws-vpc-tags.png)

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

