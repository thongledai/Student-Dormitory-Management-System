
CREATE DATABASE IF NOT EXISTS dormitory_management
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE dormitory_management;

CREATE TABLE roles (
  id TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role_id TINYINT UNSIGNED NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  token_version BIGINT UNSIGNED NOT NULL DEFAULT 0,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20),
  status ENUM('ACTIVE','LOCKED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB;

CREATE TABLE students (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  student_code VARCHAR(30) NOT NULL UNIQUE,
  date_of_birth DATE,
  gender ENUM('MALE','FEMALE','OTHER') NOT NULL,
  faculty VARCHAR(100),
  class_name VARCHAR(50),
  address VARCHAR(255),
  emergency_name VARCHAR(150),
  emergency_phone VARCHAR(20),
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE buildings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(255),
  status ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB;

CREATE TABLE room_types (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  default_capacity SMALLINT UNSIGNED NOT NULL,
  default_monthly_price DECIMAL(14,0) NOT NULL,
  description TEXT,
  CHECK (default_capacity > 0),
  CHECK (default_monthly_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE rooms (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  building_id BIGINT UNSIGNED NOT NULL,
  room_type_id BIGINT UNSIGNED NOT NULL,
  room_number VARCHAR(30) NOT NULL,
  floor SMALLINT UNSIGNED NOT NULL,
  capacity SMALLINT UNSIGNED NOT NULL,
  monthly_price DECIMAL(14,0) NOT NULL,
  gender_policy ENUM('MALE','FEMALE','ANY') NOT NULL DEFAULT 'ANY',
  status ENUM('ACTIVE','MAINTENANCE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  UNIQUE KEY uq_room_number (building_id, room_number),
  FOREIGN KEY (building_id) REFERENCES buildings(id),
  FOREIGN KEY (room_type_id) REFERENCES room_types(id),
  CHECK (capacity > 0),
  CHECK (monthly_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE registrations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  room_id BIGINT UNSIGNED NOT NULL,
  requested_start DATE NOT NULL,
  requested_end DATE NOT NULL,
  status ENUM('PENDING','APPROVED','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  note TEXT,
  reviewed_by BIGINT UNSIGNED,
  reviewed_at DATETIME,
  rejection_reason VARCHAR(500),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  pending_student_id BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN status='PENDING' THEN student_id ELSE NULL END) STORED,
  UNIQUE KEY uq_pending_student (pending_student_id),
  UNIQUE KEY uq_registration_identity (id, student_id, room_id),
  KEY idx_registration_status (status, created_at),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id),
  FOREIGN KEY (reviewed_by) REFERENCES users(id),
  CHECK (requested_end > requested_start),
  CHECK (status <> 'REJECTED' OR (rejection_reason IS NOT NULL AND CHAR_LENGTH(TRIM(rejection_reason)) > 0)),
  CHECK (status NOT IN ('APPROVED','REJECTED') OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
) ENGINE=InnoDB;

CREATE TABLE contracts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  contract_code VARCHAR(40) NOT NULL UNIQUE,
  registration_id BIGINT UNSIGNED NOT NULL UNIQUE,
  student_id BIGINT UNSIGNED NOT NULL,
  room_id BIGINT UNSIGNED NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  check_in_at DATETIME,
  check_out_at DATETIME,
  monthly_price DECIMAL(14,0) NOT NULL,
  status ENUM('RESERVED','ACTIVE','COMPLETED','CANCELLED') NOT NULL DEFAULT 'RESERVED',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  live_student_id BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN status IN ('RESERVED','ACTIVE') THEN student_id ELSE NULL END) STORED,
  UNIQUE KEY uq_live_student (live_student_id),
  KEY idx_contract_room_status (room_id, status),
  FOREIGN KEY (registration_id, student_id, room_id) REFERENCES registrations(id, student_id, room_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (room_id) REFERENCES rooms(id),
  CHECK (end_date > start_date),
  CHECK (monthly_price >= 0),
  CHECK (status NOT IN ('ACTIVE','COMPLETED') OR check_in_at IS NOT NULL),
  CHECK (status <> 'COMPLETED' OR check_out_at IS NOT NULL),
  CHECK (check_out_at IS NULL OR (check_in_at IS NOT NULL AND check_out_at >= check_in_at))
) ENGINE=InnoDB;

CREATE TABLE invoices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_code VARCHAR(40) NOT NULL UNIQUE,
  contract_id BIGINT UNSIGNED NOT NULL,
  billing_month DATE NOT NULL COMMENT 'First day of billing month',
  room_fee DECIMAL(14,0) NOT NULL DEFAULT 0,
  electricity_fee DECIMAL(14,0) NOT NULL DEFAULT 0,
  water_fee DECIMAL(14,0) NOT NULL DEFAULT 0,
  other_fee DECIMAL(14,0) NOT NULL DEFAULT 0,
  total_amount DECIMAL(16,0) GENERATED ALWAYS AS (room_fee + electricity_fee + water_fee + other_fee) STORED,
  due_date DATE NOT NULL,
  status ENUM('UNPAID','PAID','CANCELLED') NOT NULL DEFAULT 'UNPAID',
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_invoice_month (contract_id, billing_month),
  KEY idx_invoice_due (status, due_date),
  FOREIGN KEY (contract_id) REFERENCES contracts(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  CHECK (DAYOFMONTH(billing_month) = 1),
  CHECK (room_fee >= 0 AND electricity_fee >= 0 AND water_fee >= 0 AND other_fee >= 0),
  CHECK (due_date >= billing_month),
  CHECK (room_fee + electricity_fee + water_fee + other_fee > 0)
) ENGINE=InnoDB;

CREATE TABLE payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_id BIGINT UNSIGNED NOT NULL,
  transaction_code VARCHAR(64) NOT NULL UNIQUE,
  idempotency_key VARCHAR(64) NOT NULL UNIQUE,
  amount DECIMAL(16,0) NOT NULL,
  method ENUM('SIMULATED') NOT NULL DEFAULT 'SIMULATED',
  status ENUM('PENDING','SUCCESS','FAILED') NOT NULL DEFAULT 'PENDING',
  paid_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  successful_invoice_id BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN status='SUCCESS' THEN invoice_id ELSE NULL END) STORED,
  UNIQUE KEY uq_successful_invoice (successful_invoice_id),
  FOREIGN KEY (invoice_id) REFERENCES invoices(id),
  CHECK (amount > 0),
  CHECK (status <> 'SUCCESS' OR paid_at IS NOT NULL)
) ENGINE=InnoDB;

CREATE TABLE maintenance_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  contract_id BIGINT UNSIGNED NOT NULL,
  category ENUM('ELECTRICITY','WATER','INTERNET','FURNITURE','OTHER') NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  priority ENUM('LOW','MEDIUM','HIGH') NOT NULL DEFAULT 'MEDIUM',
  status ENUM('OPEN','IN_PROGRESS','RESOLVED','CLOSED') NOT NULL DEFAULT 'OPEN',
  assigned_to BIGINT UNSIGNED,
  resolution_note TEXT,
  resolved_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_incident_status (status, created_at),
  FOREIGN KEY (contract_id) REFERENCES contracts(id),
  FOREIGN KEY (assigned_to) REFERENCES users(id),
  CHECK (status NOT IN ('RESOLVED','CLOSED') OR resolved_at IS NOT NULL)
) ENGINE=InnoDB;

CREATE TABLE documents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  maintenance_request_id BIGINT UNSIGNED NOT NULL,
  uploaded_by BIGINT UNSIGNED NOT NULL,
  s3_bucket VARCHAR(63) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  s3_object_key VARCHAR(512) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  content_type VARCHAR(100) NOT NULL,
  size_bytes BIGINT UNSIGNED NOT NULL,
  status ENUM('PENDING','READY','FAILED') NOT NULL DEFAULT 'PENDING',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_s3_object (s3_bucket, s3_object_key),
  FOREIGN KEY (maintenance_request_id) REFERENCES maintenance_requests(id),
  FOREIGN KEY (uploaded_by) REFERENCES users(id),
  CHECK (size_bytes > 0)
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipient_id BIGINT UNSIGNED NOT NULL,
  sender_id BIGINT UNSIGNED,
  type ENUM('REGISTRATION','CONTRACT','INVOICE','PAYMENT','MAINTENANCE','GENERAL') NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  read_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notifications_recipient (recipient_id, read_at, created_at),
  FOREIGN KEY (recipient_id) REFERENCES users(id),
  FOREIGN KEY (sender_id) REFERENCES users(id)
) ENGINE=InnoDB;

INSERT INTO roles (code, name) VALUES
 ('ADMIN','Administrator'), ('STAFF','Dormitory staff'), ('STUDENT','Student');

CREATE VIEW v_room_availability AS
SELECT r.id AS room_id, r.building_id, r.room_number, r.capacity,
       r.status AS room_status, b.status AS building_status,
       COUNT(CASE WHEN c.status='ACTIVE' THEN 1 END) AS occupied,
       COUNT(CASE WHEN c.status='RESERVED' THEN 1 END) AS reserved,
       CAST(r.capacity AS SIGNED) - COUNT(CASE WHEN c.status IN ('ACTIVE','RESERVED') THEN 1 END) AS free_slots,
       CASE WHEN r.status='ACTIVE' AND b.status='ACTIVE' THEN
          GREATEST(0, CAST(r.capacity AS SIGNED) - COUNT(CASE WHEN c.status IN ('ACTIVE','RESERVED') THEN 1 END))
       ELSE 0 END AS available_for_registration
FROM rooms r JOIN buildings b ON b.id=r.building_id
LEFT JOIN contracts c ON c.room_id=r.id AND c.status IN ('ACTIVE','RESERVED')
GROUP BY r.id,r.building_id,r.room_number,r.capacity,r.status,b.status;
