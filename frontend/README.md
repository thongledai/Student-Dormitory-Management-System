# SDMS • Giao diện thử nghiệm

[Bản thiết kế trên Figma](https://www.figma.com/design/Tl0erKxqkN6vOd4wRfC4OE/SDMS)

Dùng Node.js 22.12+ với npm. Mở PowerShell ở thư mục gốc dự án.

```powershell
cd frontend
npm ci
npm run dev
```

Truy cập địa chỉ Vite in ra. Dùng `npm run build` để tạo thư mục dist, sau đó chạy `npm run preview` để kiểm tra bản build.

## Phạm vi demo

Chọn **Quản trị viên** hoặc **Sinh viên** rồi nhấn **Đăng nhập**. Biểu mẫu điền sẵn email theo vai trò và mật khẩu mẫu `sdms-demo`. Chỉ dùng tài khoản giả lập. Quản trị viên có thể đổi năm thống kê, tra cứu, thêm, sửa, khóa hoặc mở khóa tài khoản khác và xem hồ sơ sinh viên. Sinh viên xem phòng, thông báo và chỉnh sửa thông tin cá nhân. Trên màn hình hẹp, dùng nút menu mở thanh điều hướng.

Dữ liệu thử nghiệm nằm trong src/data.js và bộ nhớ React. Tải lại trang để khôi phục. Thống kê tổng hợp theo năm là dữ liệu minh họa riêng, không tính từ danh sách mẫu. Bản này chưa gọi API, xác thực JWT, lưu vào cơ sở dữ liệu hoặc triển khai lên AWS. Giao diện STAFF chưa nằm trong phạm vi demo.
