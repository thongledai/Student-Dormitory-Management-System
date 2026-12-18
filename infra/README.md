# Hạ tầng backend SDMS với AWS SAM

[template.yaml](template.yaml) khai báo REST API Regional trên Amazon API Gateway và bảy hàm Lambda. Các Lambda kiểm tra [JWT](../docs/management-api.md) ngoại trừ đăng nhập và OPTIONS. Tên stage lấy từ tham số `Environment` (`dev`, `staging` hoặc `prod`).

| Hàm Lambda | Phương thức | Đường dẫn |
|---|---|---|
| `HealthFunction` | GET | `/health` |
| `ManagementFunction` | ANY | `/api/{proxy+}` |
| `BuildingFunction` | GET, POST | `/buildings` |
| `BuildingFunction` | GET, PUT, PATCH, DELETE | `/buildings/{id}` |
| `RoomFunction` | CRUD | `/room-types`, `/rooms` |
| `RoomFunction` | GET | `/rooms/summary` |
| `BedFunction` | CRUD | `/beds` |
| `UtilityFunction` | CRUD | `/utility-rates`, `/utility-readings` |
| `UtilityFunction` | GET, PUT | `/utility-readings/{id}/allocations` |
| `MaintenanceFunction` | CRUD | `/maintenance-requests` |

Các nhóm CRUD hỗ trợ GET, POST trên danh sách và GET, PUT, PATCH, DELETE trên `/{id}`. Xem [ví dụ gọi API](../docs/architecture/facilities-api.md).

Các hàm chạy Python 3.13 trên kiến trúc `x86_64`, có 256 MB bộ nhớ và thời gian chờ 30 giây.

## Build và kiểm tra template

Cài AWS CLI, AWS SAM CLI và khởi động Docker ở chế độ Linux containers. Chạy các lệnh sau trong PowerShell tại thư mục gốc của dự án với AWS profile `default` đã cấu hình.

```powershell
docker info
aws sts get-caller-identity --profile default
.\infra\build.ps1
sam validate --lint --template-file infra/template.yaml --region us-east-1 --profile default
```

[build.ps1](build.ps1) tạo lại `infra/.sam-src/` sau mỗi lần chạy. Script sao chép `backend/`, lọc `pytest` khỏi danh sách phụ thuộc dùng để build và xóa các tệp `.env*` cùng thư mục `__pycache__` trong bản sao. Sau đó, SAM build trong container và ghi kết quả vào `.aws-sam/build/`.

Khi thành công, SAM báo `Build Succeeded` và tạo `.aws-sam/build/template.yaml`. Lệnh `sam validate` kiểm tra template nguồn. Xem [minh chứng tuần 2](../evidence/week-02/README.md).

## Cấu hình trước khi triển khai

[samconfig.toml](samconfig.toml) đặt stack mặc định là `sdms-dev` tại `us-east-1` và yêu cầu xác nhận change set. Template sử dụng VPC, IAM role và cơ sở dữ liệu có sẵn. Cần chuẩn bị các tham số sau trước khi triển khai.

| Tham số | Giá trị cần cung cấp |
|---|---|
| `PrivateSubnetIds` | Danh sách ID subnet riêng cho Lambda, phân cách bằng dấu phẩy |
| `LambdaSecurityGroupId` | ID security group của Lambda trong cùng VPC với các subnet |
| `LambdaExecutionRoleArn` | ARN của IAM role mà Lambda có thể sử dụng, ví dụ `LabRole` trong môi trường lab |
| `CorsOrigin` | Origin chính xác của frontend, ví dụ `https://portal.example.edu`, không có dấu `/` cuối. Mặc định `http://localhost:5173`. |
| `JwtSecret` | Khóa JWT riêng cho môi trường, gồm 64 ký tự hex. Không lưu vào Git. |
| `DBHost` | Endpoint của RDS MySQL |
| `DBPassword` | Mật khẩu của tài khoản ứng dụng, không lưu vào Git |

Giá trị mặc định cho môi trường `dev` là `DBPort=3306`, `DBName=dormitory_management` và `DBUser=dormitory_app`. Sau khi triển khai, xem các URL trong CloudFormation Outputs tại `ApiUrl`, `HealthApiUrl` và `BuildingApiUrl`.
