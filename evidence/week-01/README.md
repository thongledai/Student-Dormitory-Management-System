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
