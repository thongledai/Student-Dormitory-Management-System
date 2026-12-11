-- Các truy vấn chỉ đọc để kiểm tra dữ liệu mẫu.
USE dormitory_management;
SHOW FULL TABLES;
SELECT * FROM v_room_availability ORDER BY building_id, room_number;
-- Kỳ vọng: 5 chỗ đang ở / 16 sức chứa phòng hoạt động = 31.25%.
SELECT SUM(occupied) AS occupied, SUM(capacity) AS capacity,
 ROUND(100.0 * SUM(occupied) / NULLIF(SUM(capacity),0),2) AS occupancy_rate
FROM v_room_availability WHERE room_status='ACTIVE' AND building_status='ACTIVE';
-- Các truy vấn phát hiện bất nhất dưới đây phải trả về 0 dòng.
SELECT * FROM v_room_availability WHERE free_slots < 0;
SELECT c.id FROM contracts c JOIN registrations r ON r.id=c.registration_id WHERE r.status <> 'APPROVED';
SELECT i.id FROM invoices i LEFT JOIN payments p ON p.invoice_id=i.id AND p.status='SUCCESS'
WHERE (i.status='PAID' AND (p.id IS NULL OR p.amount<>i.total_amount))
 OR (i.status<>'PAID' AND p.id IS NOT NULL);
