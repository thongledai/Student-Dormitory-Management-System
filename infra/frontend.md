# Triển khai giao diện SDMS lên AWS

Bản Learner Lab chạy trên [AWS Amplify Hosting](https://dev.d36u7u9egxngnr.amplifyapp.com), ứng dụng `sdms-dev-web`, nhánh Amplify `dev` tại `us-east-1`. Bản đầu tiên dùng các tệp React từ commit `b3c99cd`. Đây là bản tải lên thủ công. Push GitHub không tự cập nhật website.

React gọi API trên cùng tên miền HTTPS. Amplify chuyển tiếp 16 quy tắc đường dẫn đến `ApiUrl` của stack backend `sdms-dev`. Giao diện và tệp tĩnh được phục vụ trực tiếp trên Amplify. Backend vẫn kiểm tra JWT và vai trò. Giữ nguyên CORS, Lambda và RDS của dự án.

**Chạy các lệnh dưới đây tại thư mục gốc của dự án.** Trong Lab này, hai quyền tạo OAC và OAI đều bị từ chối. Luôn thêm `--amplify` khi kiểm tra hay triển khai. Stack CloudFormation cũ `sdms-dev-frontend` ở trạng thái `ROLLBACK_COMPLETE` không ảnh hưởng đến Amplify.

## Chuẩn bị

- Dùng Node.js 22.12 trở lên, npm và Python 3.13. Nếu đang chạy Vite, dừng bằng Ctrl+C vì `npm ci` sẽ cài lại các gói theo lockfile.
- Khởi động Learner Lab, cập nhật thông tin đăng nhập tạm thời của AWS CLI trên máy, kể cả session token. Giữ khóa AWS, JWT và mật khẩu ngoài Git và các biến `VITE_*`.
- Kiểm tra tài khoản và ngân sách lab. Cần quyền đọc stack backend và Amplify. Khi triển khai cần quyền tải bản build lên Amplify và tạo ứng dụng hoặc nhánh nếu chưa có. AWS có thể tính phí lưu trữ và lưu lượng.

~~~powershell
python -m pip install boto3
aws sts get-caller-identity
aws cloudformation describe-stacks --stack-name sdms-dev --region us-east-1 --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" --output text
~~~

Lệnh cuối cần trả về URL API Gateway kèm stage, ví dụ kết thúc bằng `/dev`. Nếu dùng stack khác, thay tên trong lệnh trên và thêm `--backend-stack TEN_STACK` khi triển khai hoặc kiểm tra. Script cũng hỗ trợ `--region` và `--profile`.

## Kiểm tra và cập nhật Amplify

Kiểm tra website hiện có, không thay đổi tài nguyên AWS.

~~~powershell
python infra/deploy_frontend.py --amplify --verify
aws amplify list-jobs --app-id d36u7u9egxngnr --branch-name dev --region us-east-1 --query "jobSummaries[0].[jobId,status]" --output text
~~~

Khi cần cập nhật React, chạy lệnh sau trên phiên bản mã nguồn muốn phát hành.

~~~powershell
python infra/deploy_frontend.py --amplify --deploy
~~~

1. Script đọc `ApiUrl`, chạy `npm ci`, `npm test` và `npm run build` với `VITE_API_BASE_URL=/api`. Chạy riêng `python infra/deploy_frontend.py` nếu chỉ cần kiểm tra bản build tại máy.
2. Script tìm ứng dụng theo tên stack thêm hậu tố `-web`. Nếu chưa có, chế độ triển khai tạo ứng dụng WEB với các quy tắc trong `amplify_rules()` và nhánh cùng tên stage. URL mới sẽ khác nếu tạo lại ứng dụng. Với ứng dụng hiện có, script kiểm tra tên, tag, kiểu triển khai và đích API trước khi tải tệp.
3. Tệp ZIP chỉ chứa `index.html` ở thư mục gốc và các tệp Vite trong `assets/`. Chờ Amplify báo `SUCCEED` và script kiểm tra website. Nếu hết thời gian chờ, kiểm tra job trong Console trước khi chạy lại.
4. HTML và JavaScript phải trả HTTP 200. Các đường dẫn `/api/auth/me`, `/rooms/summary` và `/health` trả 401 với `Authentication required` khi chưa đăng nhập. Kiểm tra có đăng nhập ở ảnh 30 và 31 để xác nhận luồng dữ liệu.

## Minh chứng tuần 4 trên Amplify

Lưu trong `evidence/week-04/frontend/`. Giữ thanh địa chỉ HTTPS trong ảnh trình duyệt. Che email, thông tin sinh viên, mã tài khoản AWS và các thông tin đăng nhập. Không chụp Authorization, JWT, mật khẩu hay URL tải lên tạm thời.

| Tên tệp đề xuất | Nội dung cần thấy |
| --- | --- |
| `25-amplify-verify.png` | PowerShell hiển thị kết quả hai lệnh kiểm tra ở trên, URL, dòng OK và trạng thái SUCCEED. |
| `26-amplify-app.png` | AWS Console → Amplify → sdms-dev-web. Chụp nhánh dev và tên miền website. |
| `27-amplify-deployment.png` | Mở nhánh dev và bản triển khai đã thành công. Chụp số job và trạng thái triển khai. |
| `28-amplify-rewrites.png` | Hosting → Rewrites and redirects. Chụp các quy tắc 200 chuyển tiếp `/api/<*>`, `/health` và `/rooms` đến API Gateway. |
| `29-frontend-online-login.png` | Mở website trong cửa sổ InPrivate, chụp trang đăng nhập trước khi nhập thông tin. |
| `30-frontend-online-dashboard-api.png` | ADMIN hoặc STAFF → Tổng quan → F12 → Network → Fetch/XHR. Lọc dashboard, tải lại và mở Headers → General để thấy GET /api/dashboard trả 200 trên tên miền Amplify. |
| `31-frontend-online-api-health.png` | Thông tin cá nhân → Kiểm tra kết nối. Hộp thoại hiển thị API UP và cơ sở dữ liệu CONNECTED. |

## Phương án S3 và CloudFront cho tài khoản có quyền

Chỉ dùng các lệnh bên dưới nếu cần một stack riêng trên tài khoản hỗ trợ S3, CloudFront và OAC hoặc OAI. Việc chạy chúng sẽ không cập nhật website Amplify.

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

### Nếu tài khoản chỉ cho phép OAI

Nếu Events báo `AccessDenied` cho `cloudfront:CreateOriginAccessControl`, có thể chọn OAI cho stack mới. OAI vẫn cần quyền `cloudfront:CreateCloudFrontOriginAccessIdentity` và quyền tạo distribution. Bucket vẫn chặn truy cập công khai. Xem [hướng dẫn AWS về quyền truy cập S3](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html).

1. Trong CloudFormation tại `us-east-1`, xác nhận đúng tài khoản và stack frontend `sdms-dev-frontend`. Nếu stack tạo thất bại đang ở `ROLLBACK_COMPLETE`, kiểm tra Resources, xóa riêng stack này và chờ xóa xong. Nếu đã xóa thì bỏ qua. Giữ nguyên `sdms-dev`.
2. Từ thư mục gốc chạy `python infra/deploy_frontend.py --deploy --use-oai`. Kiểm tra dòng `CloudFront origin access: OAI`. Các lần cập nhật sau tự giữ cơ chế đã chọn. Script không tự xóa stack hay chuyển website OAC đang hoạt động sang OAI.
3. Nếu vẫn bị từ chối, kiểm tra tài nguyên và thao tác AWS báo lỗi trong terminal hoặc Events. Trao đổi với quản trị viên lab về quyền được cấp. Không công khai bucket hay chia sẻ log chứa thông tin tài khoản.

### Kiểm tra website CloudFront

~~~powershell
python infra/deploy_frontend.py --verify
~~~

Lệnh chỉ đọc. HTML và JavaScript cần trả HTTP 200. Khi chưa đăng nhập, `/api/auth/me`, `/rooms/summary` và `/health` cần trả HTTP 401 với lỗi `Authentication required`. Bước này xác nhận đường dẫn đến backend. Để xác nhận kết nối RDS, cần đăng nhập.

- Chụp stack frontend ở trạng thái `CREATE_COMPLETE` hoặc `UPDATE_COMPLETE` cùng output `WebsiteUrl`.
- Mở URL bằng cửa sổ InPrivate. Chụp màn hình đăng nhập với thanh địa chỉ HTTPS.
- Đăng nhập bằng ADMIN hoặc STAFF, vào **Thông tin cá nhân → Kiểm tra kết nối**. Chụp hộp thoại hiển thị API `UP` và cơ sở dữ liệu `CONNECTED`.
- Trong **F12 → Network → Fetch/XHR**, tải lại **Tổng quan** và kiểm tra `GET /api/dashboard` trả 200 trên cùng tên miền. Che dữ liệu cá nhân. Không chụp header Authorization, thông tin đăng nhập hoặc token.

### Xử lý lỗi CloudFront

| Dấu hiệu | Cách xử lý |
| --- | --- |
| `ExpiredToken` hoặc sai tài khoản | Cập nhật thông tin phiên Learner Lab và chạy lại `aws sts get-caller-identity`. |
| `AccessDenied` hoặc stack rollback | Xem sự kiện `CREATE_FAILED` đầu tiên trong Events để xác định quyền bị thiếu. Giữ S3 ở chế độ riêng tư. Nếu stack frontend mới ở `ROLLBACK_COMPLETE`, kiểm tra tài nguyên còn lại rồi xóa riêng stack thất bại trước khi tạo lại. |
| CloudFront chưa phục vụ bản mới | Chờ distribution triển khai xong và chạy lại `--verify`. Nếu tải tệp lên bị ngắt, chạy lại `--deploy`. |
| Kiểm tra ẩn danh đạt nhưng đăng nhập chậm hoặc gặp 503 | Kiểm tra trạng thái RDS, nhật ký Lambda và thời gian phản hồi trong Network. Nếu vừa gửi dữ liệu, kiểm tra kết quả đã lưu trước khi thử lại. |

Khi kết thúc demo và muốn gỡ riêng website CloudFront, xác minh đúng tên bucket trong output `BucketName` của stack frontend. Chỉ khi đã lưu những tệp cần giữ, làm trống bucket này rồi xóa stack `sdms-dev-frontend`. Giữ nguyên stack backend `sdms-dev` và RDS.
