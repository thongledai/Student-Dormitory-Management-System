# SDMS • Giao diện React và API Python

[Bản thiết kế Figma](https://www.figma.com/design/Tl0erKxqkN6vOd4wRfC4OE/SDMS) · [Hướng dẫn backend](../docs/management-api.md)

## Chạy trên Windows

Dùng Python 3.13, Node.js 22.12+ và MySQL 8. Mở hai terminal tại thư mục gốc. Dừng bản local_api.py cũ nếu cổng 3000 đang bận. Dùng database thử nghiệm vì tạo, sửa và khóa tài khoản đều ghi thật.

### Terminal 1 • Backend

Dùng lại .env ở thư mục gốc với DB_HOST, DB_PORT, DB_NAME, DB_USER và DB_PASSWORD. Nếu chưa có môi trường ảo, chạy `python -m venv .venv`.

~~~powershell
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
python -m backend.local_server
~~~

Chờ dòng `MySQL OK`. Khi khởi động, máy chủ chỉ đọc dữ liệu để kiểm tra các bảng và view cần thiết. Nếu thiếu cột token_version hoặc view v_room_availability, đối chiếu [schema](../database/sdms_schema.sql) và sao lưu trước khi nâng cấp. Không nạp lại seed trên database đang có dữ liệu.

JWT_SECRET nhận 64 ký tự hex trong .env. Có thể tạo riêng một lần bằng `python -c "import secrets; print(secrets.token_hex(32))"`. Nếu để trống, máy chủ local dùng khóa ngẫu nhiên, cần đăng nhập lại sau khi khởi động lại Python. Không đưa khóa hoặc thông tin MySQL vào thư mục frontend.

### Terminal 2 • Frontend

~~~powershell
cd frontend
npm ci
npm run dev
~~~

Mở http://127.0.0.1:5173 và đăng nhập bằng tài khoản ACTIVE đã tạo từ backend. Với database mới chưa có ADMIN hoạt động, dùng `python -m backend.bootstrap_admin` tại thư mục gốc. Không dùng tài khoản demo cũ của React.

Vite chuyển /api sang 127.0.0.1:3000. Với bản triển khai khác, dùng cùng origin có reverse proxy /api hoặc cấu hình VITE_API_BASE_URL có cả tiền tố /api trước khi chạy `npm run build` và cấu hình CORS_ORIGIN phía backend đúng origin giao diện. Máy chủ local chỉ hỗ trợ các route quản lý /api và /health, dùng cho phát triển.

## Kiểm tra nhanh

1. Đăng nhập ADMIN. Tổng quan lấy số phòng và số chỗ từ v_room_availability. Tỷ lệ lấp đầy bằng số sinh viên đang ở chia tổng sức chứa. Bộ lọc năm chỉ áp dụng cho lượt nhận phòng theo check_in_at.
2. Vào Tài khoản, tạo người dùng STUDENT với mật khẩu từ 12 đến 128 ký tự. Trong Sinh viên, chọn Thêm sinh viên và liên kết tài khoản đó. Chỉ tài khoản sinh viên đang hoạt động, chưa có hồ sơ mới xuất hiện trong danh sách này.
3. Đăng nhập sinh viên ở cửa sổ riêng. Kiểm tra phòng từ hợp đồng, thông báo của chính mình và chỉnh sửa họ tên, số điện thoại. Tải lại để kiểm tra dữ liệu đã lưu. STAFF có thể quản lý hồ sơ sinh viên nhưng không thấy trang quản lý tài khoản.
4. Khóa tài khoản thử bằng ADMIN. Ở cửa sổ sinh viên, truy vấn tiếp theo sẽ trả 401 và đưa người dùng về đăng nhập. Mở lại tài khoản nếu cần.

JWT được lưu trong sessionStorage của tab. Backend kiểm tra vai trò và trạng thái tài khoản trên từng yêu cầu. Đăng xuất xóa token trong tab. Khi token hết hạn sau 15 phút hoặc bị thu hồi, cần đăng nhập lại.

## Kiểm thử

Từ thư mục gốc chạy `python -m pytest tests/test_management.py -q`. Theo mặc định test sử dụng SQLite cô lập. Xem hướng dẫn backend để chạy kiểm thử MySQL với tài khoản riêng có quyền tạo database thử nghiệm và tạo view.
