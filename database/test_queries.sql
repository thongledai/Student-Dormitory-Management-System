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

-- Phòng có số giường khác sức chứa hoặc giường đang dùng bị khóa.
SELECT r.id FROM rooms r LEFT JOIN beds d ON d.room_id=r.id
GROUP BY r.id, r.capacity HAVING COUNT(d.id) <> r.capacity;
SELECT c.id FROM contracts c JOIN beds d ON d.id=c.live_bed_id WHERE d.status <> 'ACTIVE';

-- Đối soát sau khi đã chia phí và lập hóa đơn.
SELECT u.id FROM utility_readings u LEFT JOIN utility_allocations a ON a.reading_id=u.id
GROUP BY u.id,u.total_amount HAVING COALESCE(SUM(a.amount),0) <> u.total_amount;
SELECT i.id FROM invoices i
LEFT JOIN utility_allocations a ON a.contract_id=i.contract_id
LEFT JOIN utility_readings u ON u.id=a.reading_id AND u.billing_month=i.billing_month
GROUP BY i.id,i.electricity_fee,i.water_fee
HAVING SUM(IF(u.utility_type='ELECTRICITY',a.amount,0)) <> i.electricity_fee
    OR SUM(IF(u.utility_type='WATER',a.amount,0)) <> i.water_fee;
