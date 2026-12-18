# API quản lý ký túc xá

Các đường dẫn bên dưới nối vào `ApiUrl` của SAM. Dùng JSON UTF-8 và ký SigV4 khi gọi API Gateway. Chỉ cấp quyền gọi API quản lý cho IAM principal tin cậy. Hệ thống chưa ánh xạ IAM sang người dùng trong bảng `users`. Các ID `recorded_by` và `reported_by` do bên gọi cung cấp.

## Phương thức chung

- `GET /rooms` trả mảng dữ liệu theo ID tăng dần. Có thể lọc như `GET /rooms?building_id=1&status=ACTIVE`.
- `POST /rooms` tạo bản ghi, trả 201 và đối tượng mới.
- `GET /rooms/{id}`, `PUT /rooms/{id}` và `PATCH /rooms/{id}` trả 200 và đối tượng. PUT cần đủ trường bắt buộc và đặt lại trường tùy chọn về mặc định. PATCH chỉ sửa trường gửi lên.
- `DELETE /rooms/{id}` trả 204. Nếu có dữ liệu tham chiếu, dùng PATCH để ngừng sử dụng khi phù hợp.
- Các đường dẫn trong bảng dùng cùng quy ước. Lỗi có dạng `{"error":"..."}`. Mã 400 báo dữ liệu không hợp lệ, 404 không tìm thấy, 409 xung đột dữ liệu và 500 lỗi máy chủ.

| Đường dẫn | Trường bắt buộc khi tạo | Bộ lọc GET |
|---|---|---|
| [`/buildings`](building-api.md) | code, name | status |
| `/room-types` | name, default_capacity, default_monthly_price | Không có |
| `/rooms` | building_id, room_type_id, room_number, floor | building_id, room_type_id, room_number, floor, gender_policy, status, available |
| `/beds` | room_id, bed_number | room_id, status |
| `/utility-rates` | utility_type, effective_from, unit_price | utility_type, effective_from |
| `/utility-readings` | room_id, utility_type, billing_month, previous_reading, current_reading, recorded_by | room_id, utility_type, billing_month |
| `/maintenance-requests` | building_id, reported_by, category, title, description | building_id, room_id, bed_id, contract_id, status, category, priority, assigned_to, reported_by |

## Phòng và giường

Loại phòng có thể thêm `description`. Khi tạo phòng bằng `POST /rooms` hoặc thay thế bằng `PUT /rooms/{id}`, API lấy `capacity` và `monthly_price` từ loại phòng nếu thiếu từng trường. Giá trị nhập riêng được ưu tiên, kể cả giá 0. Với PATCH, đổi loại phòng vẫn giữ nguyên giá và sức chứa nếu không gửi các trường đó.

```json
{"building_id":1,"room_type_id":1,"room_number":"104","floor":1,"capacity":4,"monthly_price":500000,"gender_policy":"ANY"}
```

Chính sách giới tính gồm MALE, FEMALE, ANY (mặc định). Tạo từng giường bằng `POST /beds`, ví dụ `{"room_id":6,"bed_number":"G01"}` nếu phòng có ID 6. Phòng mới chưa có giường sẽ có 0 chỗ đăng ký. Không được tạo quá sức chứa hoặc giảm sức chứa xuống dưới số giường đã tạo.

Phòng và giường dùng ACTIVE (mặc định), MAINTENANCE hoặc INACTIVE. Giường có thêm `occupancy` là FREE, RESERVED hoặc OCCUPIED. Giường đã giữ hoặc đang ở phải duy trì ACTIVE. Phòng trả `occupied`, `reserved`, `free_slots` và `available_for_registration`. Chỉ dùng trường cuối để xác định số chỗ nhận đăng ký vì trường này tính cả trạng thái phòng và tòa nhà.

### Tra cứu và thống kê phòng

- `GET /rooms?building_id=1&room_number=101` tìm đúng số phòng trong một tòa. Kết quả trả thêm `building_code`, `building_name`, `building_status` và `room_type_name`.
- `GET /rooms?available=true&limit=10&offset=0` lấy tối đa 10 phòng còn nhận đăng ký, theo ID tăng dần. Dùng `available=false` để lấy cả phòng đầy, chưa có giường và phòng không mở đăng ký. Nếu bỏ `limit`, API trả toàn bộ kết quả. Khi phân trang, `limit` từ 1 đến 100, `offset` là số dòng bỏ qua, mặc định 0.
- `GET /rooms/summary?building_id=1` tổng hợp theo bộ lọc của danh sách, không nhận `limit` hoặc `offset`. Các trường trạng thái và sức chứa tính trên mọi phòng khớp bộ lọc. Trường `available_rooms` đếm phòng còn nhận đăng ký, `available_for_registration` đếm số chỗ tương ứng.

Ví dụ phản hồi `GET /rooms/summary` trên dữ liệu mẫu ban đầu

```json
{
  "total_rooms": 5, "active_rooms": 4, "maintenance_rooms": 1, "inactive_rooms": 0,
  "available_rooms": 3, "capacity": 22, "occupied": 5, "reserved": 1,
  "available_for_registration": 10
}
```

## Điện nước

Đơn giá áp dụng từ ngày đầu tháng. ELECTRICITY tính theo kWh, WATER theo m³. Số thập phân được trả dưới dạng chuỗi để giữ độ chính xác. Các ví dụ sau dùng dữ liệu mẫu phòng 1.

**POST /utility-rates**

```json
{"utility_type":"WATER","effective_from":"2027-01-01","unit_price":"12000.50"}
```

**POST /utility-readings**

```json
{"room_id":1,"utility_type":"WATER","billing_month":"2027-01-01","previous_reading":104,"current_reading":106,"recorded_by":2}
```

API chọn giá gần nhất đã có hiệu lực, kiểm tra chỉ số nối tiếp và trả `consumption` bằng "2.000", `total_amount` bằng "24001" đồng. Mỗi phòng chỉ có một bản ghi mỗi dịch vụ mỗi tháng. Chỉ có thể xóa bản ghi cuối chưa phân bổ.

**PUT /utility-readings/{id}/allocations** thay toàn bộ phần chia của bản ghi trong một giao dịch. GET cùng đường dẫn để xem kết quả.

```json
[{"contract_id":1,"amount":12000},{"contract_id":2,"amount":12001}]
```

Tổng phải khớp số tiền tiêu thụ, hợp đồng phải có thời gian ở trong tháng tại phòng này. PUT thay toàn bộ danh sách, hợp đồng bị bỏ khỏi danh sách nhận phí 0 cho dịch vụ đó. API cập nhật khoản phí tương ứng trên hóa đơn UNPAID cùng phòng và tháng trong cùng giao dịch. Không tự phát hành hóa đơn. Sau khi phân bổ, chỉ số bị khóa.

Hóa đơn CANCELLED được bỏ qua. Nếu phần chia làm thay đổi hóa đơn PAID, hóa đơn có thanh toán PENDING hoặc SUCCESS, hoặc khiến tổng hóa đơn về 0, API trả 409 và hủy toàn bộ thay đổi. Gửi lại cùng danh sách không cộng thêm tiền.

## Bảo trì

**POST /maintenance-requests**

```json
{"building_id":1,"room_id":1,"bed_id":1,"reported_by":3,"category":"FURNITURE","title":"Giường bị lỏng","description":"Kiểm tra ốc vít","priority":"HIGH"}
```

Có thể bỏ phòng và giường khi báo sự cố chung của tòa nhà. Nếu có `contract_id` hoặc `bed_id` thì phải có `room_id` phù hợp. Nhóm sự cố gồm ELECTRICITY, WATER, INTERNET, FURNITURE và OTHER. Mức ưu tiên LOW, MEDIUM (mặc định) hoặc HIGH.

Dùng `PATCH /maintenance-requests/{id}` để phân công bằng `{"assigned_to":2,"status":"IN_PROGRESS"}`, sau đó cập nhật `{"status":"RESOLVED","resolution_note":"Đã siết ốc","repair_cost":50000}`. Người nhận phải có vai trò STAFF hoặc ADMIN. Trạng thái mặc định OPEN. API ghi thời điểm xử lý theo UTC khi chuyển sang RESOLVED hoặc CLOSED. Không mở lại phiếu CLOSED. Phiếu bảo trì không tự thay đổi trạng thái phòng hoặc giường.
