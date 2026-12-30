# Triển khai giao diện SDMS lên AWS

Chạy các lệnh PowerShell dưới đây tại **thư mục gốc của dự án**. Mặc định script đọc `ApiUrl` từ stack backend `sdms-dev` tại `us-east-1`. Stack riêng `sdms-dev-frontend` quản lý S3 và CloudFront. Không cần chạy lại SAM Deploy hay thay đổi CORS của backend.

## Chuẩn bị

- Dùng Node.js 22.12 trở lên, npm và Python 3.13. Nếu đang chạy Vite, dừng bằng Ctrl+C vì `npm ci` sẽ cài lại các gói theo lockfile.
- Khởi động Learner Lab, cập nhật thông tin đăng nhập tạm thời của AWS CLI trên máy, kể cả session token. Giữ khóa AWS, JWT và mật khẩu ngoài Git và các biến `VITE_*`.
- Kiểm tra tài khoản và ngân sách lab. Việc triển khai tạo tài nguyên AWS có thể phát sinh phí. Tài khoản cần quyền đọc stack backend, quản lý stack frontend, S3, CloudFront và Origin Access Control (OAC) hoặc Origin Access Identity (OAI) theo cấu hình.

~~~powershell
python -m pip install boto3
aws sts get-caller-identity
aws cloudformation describe-stacks --stack-name sdms-dev --region us-east-1 --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" --output text
~~~

Lệnh cuối cần trả về URL API Gateway kèm stage, ví dụ kết thúc bằng `/dev`. Nếu dùng stack khác, thay tên trong lệnh trên và thêm `--backend-stack TEN_STACK` khi triển khai hoặc kiểm tra. Script cũng hỗ trợ `--region` và `--profile`.

## Build và xuất bản

Muốn chỉ kiểm thử và build trên máy, chạy `python infra/deploy_frontend.py`. Chế độ này không kết nối AWS.

Để triển khai lần đầu hoặc cập nhật bản đang chạy, dùng lệnh dưới đây. Lệnh đã bao gồm bước build.

~~~powershell
python infra/deploy_frontend.py --deploy
~~~

1. Script chạy `npm ci`, `npm test` và `npm run build` trong `frontend`. Nó đặt `VITE_API_BASE_URL=/api` riêng cho tiến trình build để ghi đè URL từng dùng ở máy cá nhân.
2. CloudFormation tạo hoặc cập nhật tài nguyên trong [frontend.yaml](frontend.yaml). Theo dõi **CloudFormation → sdms-dev-frontend → Events**. Bucket S3 chặn truy cập công khai. CloudFront đọc tệp bằng OAC hoặc OAI và phục vụ trang qua HTTPS.
3. Script tải các tệp có tên chứa mã băm lên S3 trước, rồi mới thay `index.html`. Các tệp cũ được giữ để những tab đang mở vẫn tải được tài nguyên. Khi chỉ đổi React, script vẫn xuất bản dù template không đổi.
4. Khi kiểm tra thành công, mở URL ở dòng `Frontend` hoặc **CloudFormation → sdms-dev-frontend → Outputs → WebsiteUrl**. Có thể tắt máy chủ Vite trên máy cá nhân.

CloudFront gửi `/api/*`, `/health` và các đường dẫn cơ sở vật chất, điện nước, bảo trì tới API Gateway kèm stage. Các yêu cầu API không dùng cache. CloudFront chuyển tiếp JWT, tham số truy vấn và `Idempotency-Key`. Không thêm `/dev` vào URL trang web.

## Learner Lab từ chối quyền tạo OAC

Nếu Events báo `AccessDenied` cho `cloudfront:CreateOriginAccessControl`, có thể chọn OAI cho stack mới. OAI vẫn cần quyền `cloudfront:CreateCloudFrontOriginAccessIdentity` và quyền tạo distribution. Bucket vẫn chặn truy cập công khai. Xem [hướng dẫn AWS về quyền truy cập S3](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html).

1. Trong CloudFormation tại `us-east-1`, xác nhận đúng tài khoản và stack frontend `sdms-dev-frontend`. Nếu stack tạo thất bại đang ở `ROLLBACK_COMPLETE`, kiểm tra Resources, xóa riêng stack này và chờ xóa xong. Nếu đã xóa thì bỏ qua. Giữ nguyên `sdms-dev`.
2. Từ thư mục gốc chạy `python infra/deploy_frontend.py --deploy --use-oai`. Kiểm tra dòng `CloudFront origin access: OAI`. Các lần cập nhật sau tự giữ cơ chế đã chọn. Script không tự xóa stack hay chuyển website OAC đang hoạt động sang OAI.
3. Nếu vẫn bị từ chối, kiểm tra tài nguyên và thao tác AWS báo lỗi trong terminal hoặc Events. Trao đổi với quản trị viên lab về quyền được cấp. Không công khai bucket hay chia sẻ log chứa thông tin tài khoản.

## Kiểm tra và chụp minh chứng

~~~powershell
python infra/deploy_frontend.py --verify
~~~

Lệnh chỉ đọc. HTML và JavaScript cần trả HTTP 200. Khi chưa đăng nhập, `/api/auth/me`, `/rooms/summary` và `/health` cần trả HTTP 401 với lỗi `Authentication required`. Bước này xác nhận đường dẫn đến backend. Để xác nhận kết nối RDS, cần đăng nhập.

- Chụp stack frontend ở trạng thái `CREATE_COMPLETE` hoặc `UPDATE_COMPLETE` cùng output `WebsiteUrl`.
- Mở URL bằng cửa sổ InPrivate. Chụp màn hình đăng nhập với thanh địa chỉ HTTPS.
- Đăng nhập bằng ADMIN hoặc STAFF, vào **Thông tin cá nhân → Kiểm tra kết nối**. Chụp hộp thoại hiển thị API `UP` và cơ sở dữ liệu `CONNECTED`.
- Trong **F12 → Network → Fetch/XHR**, tải lại **Tổng quan** và kiểm tra `GET /api/dashboard` trả 200 trên cùng tên miền. Che dữ liệu cá nhân. Không chụp header Authorization, thông tin đăng nhập hoặc token.

## Xử lý lỗi

| Dấu hiệu | Cách xử lý |
| --- | --- |
| `ExpiredToken` hoặc sai tài khoản | Cập nhật thông tin phiên Learner Lab và chạy lại `aws sts get-caller-identity`. |
| `AccessDenied` hoặc stack rollback | Xem sự kiện `CREATE_FAILED` đầu tiên trong Events để xác định quyền bị thiếu. Giữ S3 ở chế độ riêng tư. Nếu stack frontend mới ở `ROLLBACK_COMPLETE`, kiểm tra tài nguyên còn lại rồi xóa riêng stack thất bại trước khi tạo lại. |
| CloudFront chưa phục vụ bản mới | Chờ distribution triển khai xong và chạy lại `--verify`. Nếu tải tệp lên bị ngắt, chạy lại `--deploy`. |
| Kiểm tra ẩn danh đạt nhưng đăng nhập chậm hoặc gặp 503 | Kiểm tra trạng thái RDS, nhật ký Lambda và thời gian phản hồi trong Network. Nếu vừa gửi dữ liệu, kiểm tra kết quả đã lưu trước khi thử lại. |

Khi kết thúc demo và muốn gỡ website, xác minh đúng tên bucket trong output `BucketName` của stack frontend. Chỉ khi đã lưu những tệp cần giữ, làm trống bucket này rồi xóa stack `sdms-dev-frontend`. Giữ nguyên stack backend `sdms-dev` và RDS.
