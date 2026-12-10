# API quản lý tòa nhà

Lambda handler: `backend.handlers.building.lambda_handler`. Cấu hình API Gateway chuyển các route dưới đây tới handler và đặt tham số đường dẫn `id` cho route `/buildings/{id}`. Handler hỗ trợ sự kiện API Gateway REST API (v1) và HTTP API (v2).

| Phương thức | Đường dẫn | Chức năng | Thành công |
| --- | --- | --- | --- |
| GET | `/buildings` | Danh sách theo ID | 200 |
| POST | `/buildings` | Tạo tòa nhà | 201 |
| GET | `/buildings/{id}` | Chi tiết | 200 |
| PUT | `/buildings/{id}` | Thay thế thông tin | 200 |
| PATCH | `/buildings/{id}` | Cập nhật các trường gửi lên | 200 |
| DELETE | `/buildings/{id}` | Xóa tòa nhà | 204 |

Ví dụ body cho POST hoặc PUT:

```json
{"code":"A1","name":"Tòa A","address":"Hà Nội","status":"ACTIVE"}
```

`code` và `name` bắt buộc, lần lượt tối đa 20 và 100 ký tự; `address` tùy chọn, tối đa 255 ký tự hoặc `null`; `status` là `ACTIVE` hoặc `INACTIVE`, mặc định `ACTIVE`. PUT áp dụng lại các giá trị mặc định cho trường tùy chọn bị bỏ qua; PATCH chỉ sửa các trường được gửi. Mã tòa nhà là duy nhất theo collation của MySQL. Xóa tòa nhà có phòng tham chiếu sẽ bị từ chối.

Lỗi trả về JSON dạng `{"error":"..."}`: 400 cho dữ liệu không hợp lệ, 404 khi không tìm thấy, 405 cho phương thức không hỗ trợ, 409 khi trùng mã hoặc bị ràng buộc khóa ngoại, 500 cho lỗi máy chủ.

Chạy kiểm thử bằng `python -m pytest -q -p no:cacheprovider`. Kiểm thử tích hợp MySQL được bỏ qua mặc định; để chạy trên cơ sở dữ liệu đã cấu hình và có bảng `buildings`, đặt `RUN_MYSQL_INTEGRATION=1` rồi chạy pytest. Test tạo và xóa một tòa nhà thử có mã ngẫu nhiên.
