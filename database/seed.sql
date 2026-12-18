-- Dữ liệu giả lập dành riêng cho cơ sở dữ liệu phát triển mới.
-- Chạy sau sdms_schema.sql, đúng một lần trên schema chưa có dữ liệu nghiệp vụ.
-- Không sử dụng dữ liệu cá nhân thật; tài khoản mẫu chưa thể đăng nhập.
USE dormitory_management;
START TRANSACTION;
INSERT INTO users (id,role_id,email,password_hash,full_name,status) VALUES
(1,(SELECT id FROM roles WHERE code='ADMIN'),'admin@example.invalid','DISABLED_DEMO','Quản trị mẫu','LOCKED'),
(2,(SELECT id FROM roles WHERE code='STAFF'),'staff@example.invalid','DISABLED_DEMO','Nhân viên mẫu','LOCKED'),
(3,(SELECT id FROM roles WHERE code='STUDENT'),'sv1@example.invalid','DISABLED_DEMO','Sinh viên mẫu 1','LOCKED'),
(4,(SELECT id FROM roles WHERE code='STUDENT'),'sv2@example.invalid','DISABLED_DEMO','Sinh viên mẫu 2','LOCKED'),
(5,(SELECT id FROM roles WHERE code='STUDENT'),'sv3@example.invalid','DISABLED_DEMO','Sinh viên mẫu 3','LOCKED'),
(6,(SELECT id FROM roles WHERE code='STUDENT'),'sv4@example.invalid','DISABLED_DEMO','Sinh viên mẫu 4','LOCKED'),
(7,(SELECT id FROM roles WHERE code='STUDENT'),'sv5@example.invalid','DISABLED_DEMO','Sinh viên mẫu 5','LOCKED'),
(8,(SELECT id FROM roles WHERE code='STUDENT'),'sv6@example.invalid','DISABLED_DEMO','Sinh viên mẫu 6','LOCKED'),
(9,(SELECT id FROM roles WHERE code='STUDENT'),'sv7@example.invalid','DISABLED_DEMO','Sinh viên mẫu 7','LOCKED'),
(10,(SELECT id FROM roles WHERE code='STUDENT'),'sv8@example.invalid','DISABLED_DEMO','Sinh viên mẫu 8','LOCKED'),
(11,(SELECT id FROM roles WHERE code='STUDENT'),'sv9@example.invalid','DISABLED_DEMO','Sinh viên mẫu 9','LOCKED'),
(12,(SELECT id FROM roles WHERE code='STUDENT'),'sv10@example.invalid','DISABLED_DEMO','Sinh viên mẫu 10','LOCKED');
INSERT INTO students (id,user_id,student_code,gender,faculty) VALUES
(1,3,'SV-DEMO-001','MALE','Công nghệ thông tin'),
(2,4,'SV-DEMO-002','FEMALE','Công nghệ thông tin'),
(3,5,'SV-DEMO-003','MALE','Công nghệ thông tin'),
(4,6,'SV-DEMO-004','FEMALE','Công nghệ thông tin'),
(5,7,'SV-DEMO-005','MALE','Công nghệ thông tin'),
(6,8,'SV-DEMO-006','FEMALE','Công nghệ thông tin'),
(7,9,'SV-DEMO-007','MALE','Công nghệ thông tin'),
(8,10,'SV-DEMO-008','FEMALE','Công nghệ thông tin'),
(9,11,'SV-DEMO-009','MALE','Công nghệ thông tin'),
(10,12,'SV-DEMO-010','FEMALE','Công nghệ thông tin');
INSERT INTO buildings (id,code,name) VALUES (1,'A','Tòa A'),(2,'B','Tòa B');
INSERT INTO room_types (id,name,default_capacity,default_monthly_price) VALUES
(1,'Phòng tiêu chuẩn',4,500000),(2,'Phòng lớn',6,350000);
INSERT INTO rooms (id,building_id,room_type_id,room_number,floor,capacity,monthly_price,status) VALUES
(1,1,1,'101',1,2,500000,'ACTIVE'),
(2,1,1,'102',1,4,500000,'ACTIVE'),
(3,1,1,'103',1,4,500000,'ACTIVE'),
(4,2,2,'101',1,6,350000,'ACTIVE'),
(5,2,2,'102',1,6,350000,'MAINTENANCE');
INSERT INTO beds (id,room_id,bed_number) VALUES
(1,1,'1'),
(2,1,'2'),
(3,2,'1'),
(4,2,'2'),
(5,2,'3'),
(6,2,'4'),
(7,3,'1'),
(8,3,'2'),
(9,3,'3'),
(10,3,'4'),
(11,4,'1'),
(12,4,'2'),
(13,4,'3'),
(14,4,'4'),
(15,4,'5'),
(16,4,'6'),
(17,5,'1'),
(18,5,'2'),
(19,5,'3'),
(20,5,'4'),
(21,5,'5'),
(22,5,'6');
-- Sáu đăng ký được duyệt, hai chờ duyệt, một bị từ chối và một đã hủy.
INSERT INTO registrations (id,student_id,room_id,requested_start,requested_end,status,reviewed_by,reviewed_at,rejection_reason) VALUES
(1,1,1,'2026-12-01','2027-06-01','APPROVED',2,'2026-11-25 09:00:00',NULL),
(2,2,1,'2026-12-01','2027-06-01','APPROVED',2,'2026-11-25 09:00:00',NULL),
(3,3,2,'2026-12-01','2027-06-01','APPROVED',2,'2026-11-25 09:00:00',NULL),
(4,4,3,'2026-12-01','2027-06-01','APPROVED',2,'2026-11-25 09:00:00',NULL),
(5,5,3,'2026-12-01','2027-06-01','APPROVED',2,'2026-11-25 09:00:00',NULL),
(6,6,4,'2026-12-01','2027-06-01','APPROVED',2,'2026-11-25 09:00:00',NULL),
(7,7,2,'2026-12-01','2027-06-01','PENDING',NULL,NULL,NULL),
(8,8,3,'2026-12-01','2027-06-01','PENDING',NULL,NULL,NULL),
(9,9,1,'2026-12-01','2027-06-01','REJECTED',2,'2026-11-25 09:00:00','Phòng đã đầy'),
(10,10,4,'2026-12-01','2027-06-01','CANCELLED',NULL,NULL,NULL);
INSERT INTO contracts (id,contract_code,registration_id,student_id,room_id,bed_id,start_date,end_date,check_in_at,monthly_price,status) VALUES
(1,'HD-DEMO-1',1,1,1,1,'2026-12-01','2027-06-01','2026-12-01 08:00:00',500000,'ACTIVE'),
(2,'HD-DEMO-2',2,2,1,2,'2026-12-01','2027-06-01','2026-12-01 08:00:00',500000,'ACTIVE'),
(3,'HD-DEMO-3',3,3,2,3,'2026-12-01','2027-06-01','2026-12-01 08:00:00',500000,'ACTIVE'),
(4,'HD-DEMO-4',4,4,3,7,'2026-12-01','2027-06-01','2026-12-01 08:00:00',500000,'ACTIVE'),
(5,'HD-DEMO-5',5,5,3,8,'2026-12-01','2027-06-01',NULL,500000,'RESERVED'),
(6,'HD-DEMO-6',6,6,4,11,'2026-12-01','2027-06-01','2026-12-01 08:00:00',350000,'ACTIVE');
-- Hóa đơn của hợp đồng đang cư trú; tổng tiền được MySQL tự tính.
INSERT INTO invoices (id,invoice_code,contract_id,billing_month,room_fee,electricity_fee,water_fee,due_date,status,created_by) VALUES
(1,'INV-DEMO-1',1,'2026-12-01',500000,50000,20000,'2026-12-15','PAID',2),
(2,'INV-DEMO-2',2,'2026-12-01',500000,50000,20000,'2026-12-15','PAID',2),
(3,'INV-DEMO-3',3,'2026-12-01',500000,50000,20000,'2026-12-15','UNPAID',2),
(4,'INV-DEMO-4',4,'2026-12-01',500000,50000,20000,'2026-12-15','UNPAID',2),
(5,'INV-DEMO-5',6,'2026-12-01',350000,50000,20000,'2026-12-15','UNPAID',2);
INSERT INTO utility_rates (id,utility_type,effective_from,unit_price) VALUES
(1,'ELECTRICITY','2026-12-01',2500),(2,'WATER','2026-12-01',10000);
INSERT INTO utility_readings
(id,room_id,billing_month,utility_type,rate_id,unit_price,previous_reading,current_reading,recorded_by) VALUES
(1,1,'2026-12-01','ELECTRICITY',1,2500,100,140,2),
(2,1,'2026-12-01','WATER',2,10000,100,104,2),
(3,2,'2026-12-01','ELECTRICITY',1,2500,100,120,2),
(4,2,'2026-12-01','WATER',2,10000,100,102,2),
(5,3,'2026-12-01','ELECTRICITY',1,2500,100,120,2),
(6,3,'2026-12-01','WATER',2,10000,100,102,2),
(7,4,'2026-12-01','ELECTRICITY',1,2500,100,120,2),
(8,4,'2026-12-01','WATER',2,10000,100,102,2);
INSERT INTO utility_allocations (reading_id,contract_id,room_id,amount) VALUES
(1,1,1,50000),
(2,1,1,20000),
(1,2,1,50000),
(2,2,1,20000),
(3,3,2,50000),
(4,3,2,20000),
(5,4,3,50000),
(6,4,3,20000),
(7,6,4,50000),
(8,6,4,20000);
INSERT INTO payments (invoice_id,transaction_code,idempotency_key,amount,status,paid_at) VALUES
(1,'TX-DEMO-1','KEY-DEMO-1',570000,'SUCCESS','2026-12-05 09:00:00'),
(2,'TX-DEMO-2','KEY-DEMO-2',570000,'SUCCESS','2026-12-05 10:00:00'),
(3,'TX-DEMO-3','KEY-DEMO-3',570000,'FAILED',NULL),
(4,'TX-DEMO-4','KEY-DEMO-4',570000,'PENDING',NULL);
INSERT INTO maintenance_requests (id,contract_id,building_id,room_id,reported_by,category,title,description,status,assigned_to,resolved_at) VALUES
(1,1,1,1,3,'ELECTRICITY','Đèn hỏng','Dữ liệu minh họa','OPEN',NULL,NULL),
(2,2,1,1,4,'WATER','Vòi nước rò rỉ','Dữ liệu minh họa','IN_PROGRESS',2,NULL),
(3,3,1,2,5,'INTERNET','Mất kết nối','Dữ liệu minh họa','RESOLVED',2,'2026-12-06 09:00:00'),
(4,4,1,3,6,'FURNITURE','Ghế hỏng','Dữ liệu minh họa','OPEN',NULL,NULL);
-- Metadata giả lập; không khẳng định ảnh đã tồn tại trên S3.
INSERT INTO documents (maintenance_request_id,uploaded_by,s3_bucket,s3_object_key,original_name,content_type,size_bytes,status) VALUES
(1,3,'sdms-demo-placeholder','demo/1.jpg','1.jpg','image/jpeg',1024,'PENDING'),
(2,4,'sdms-demo-placeholder','demo/2.jpg','2.jpg','image/jpeg',2048,'PENDING'),
(3,5,'sdms-demo-placeholder','demo/3.jpg','3.jpg','image/jpeg',3072,'PENDING');
INSERT INTO notifications (recipient_id,sender_id,type,title,message) VALUES
(3,2,'REGISTRATION','Đăng ký','Đã duyệt đăng ký mẫu'),
(4,2,'PAYMENT','Thanh toán','Đã nhận thanh toán giả lập'),
(5,2,'INVOICE','Hóa đơn','Hóa đơn chưa thanh toán'),
(6,2,'MAINTENANCE','Sửa chữa','Đã tiếp nhận yêu cầu mẫu'),
(7,2,'CONTRACT','Hợp đồng','Đã giữ chỗ mẫu');
COMMIT;
