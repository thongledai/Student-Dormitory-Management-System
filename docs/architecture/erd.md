# Sơ đồ quan hệ thực thể (ERD)

Sinh từ `database/sdms_schema.sql`: 17 bảng; quan hệ theo khóa ngoại, gồm khóa ghép giữa contracts và registrations. View `v_room_availability` là view tổng hợp, không phải bảng. Các FK nullable (ví dụ reviewed_by, assigned_to, reported_by) cho phép không có bản ghi cha; ký hiệu trong sơ đồ thể hiện liên kết khi có giá trị.

```mermaid
erDiagram
    roles {
        TINYINT id PK
        VARCHAR code UK
        VARCHAR name
    }
    users {
        BIGINT id PK
        TINYINT role_id FK
        VARCHAR email UK
        VARCHAR password_hash
        VARCHAR full_name
        VARCHAR phone
        ENUM status
        DATETIME created_at
        DATETIME updated_at
    }
    students {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR student_code UK
        DATE, date_of_birth
        ENUM gender
        VARCHAR faculty
        VARCHAR class_name
        VARCHAR address
        VARCHAR emergency_name
        VARCHAR emergency_phone
    }
    buildings {
        BIGINT id PK
        VARCHAR code UK
        VARCHAR name
        VARCHAR address
        ENUM status
    }
    room_types {
        BIGINT id PK
        VARCHAR name UK
        SMALLINT default_capacity
        DECIMAL default_monthly_price
        TEXT, description
    }
    rooms {
        BIGINT id PK
        BIGINT building_id FK
        BIGINT room_type_id FK
        VARCHAR room_number
        SMALLINT floor
        SMALLINT capacity
        DECIMAL monthly_price
        ENUM gender_policy
        ENUM status
    }
    beds {
        BIGINT id PK
        BIGINT room_id FK
        VARCHAR bed_number
        ENUM status
        DATETIME created_at
        DATETIME updated_at
    }
    registrations {
        BIGINT id PK
        BIGINT student_id FK
        BIGINT room_id FK
        BIGINT bed_id FK
        DATE requested_start
        DATE requested_end
        ENUM status
        TEXT, note
        BIGINT reviewed_by FK
        DATETIME, reviewed_at
        VARCHAR rejection_reason
        DATETIME created_at
        BIGINT pending_student_id
    }
    contracts {
        BIGINT id PK
        VARCHAR contract_code UK
        BIGINT registration_id FK
        BIGINT student_id FK
        BIGINT room_id FK
        BIGINT bed_id FK
        DATE start_date
        DATE end_date
        DATETIME, check_in_at
        DATETIME, check_out_at
        DECIMAL monthly_price
        ENUM status
        DATETIME created_at
        BIGINT live_student_id
        BIGINT live_bed_id
    }
    utility_rates {
        BIGINT id PK
        ENUM utility_type
        DATE effective_from
        DECIMAL unit_price
        DATETIME created_at
    }
    utility_readings {
        BIGINT id PK
        BIGINT room_id FK
        DATE billing_month
        ENUM utility_type FK
        BIGINT rate_id FK
        DECIMAL unit_price FK
        DECIMAL previous_reading
        DECIMAL current_reading
        DECIMAL consumption
        DECIMAL total_amount
        BIGINT recorded_by FK
        DATETIME created_at
        DATETIME updated_at
    }
    utility_allocations {
        BIGINT reading_id PK, FK
        BIGINT contract_id PK, FK
        BIGINT room_id FK
        DECIMAL amount
    }
    invoices {
        BIGINT id PK
        VARCHAR invoice_code UK
        BIGINT contract_id FK
        DATE billing_month
        DECIMAL room_fee
        DECIMAL electricity_fee
        DECIMAL water_fee
        DECIMAL other_fee
        DECIMAL total_amount
        DATE due_date
        ENUM status
        BIGINT created_by FK
        DATETIME created_at
    }
    payments {
        BIGINT id PK
        BIGINT invoice_id FK
        VARCHAR transaction_code UK
        VARCHAR idempotency_key UK
        DECIMAL amount
        ENUM method
        ENUM status
        DATETIME, paid_at
        DATETIME created_at
        BIGINT successful_invoice_id
    }
    maintenance_requests {
        BIGINT id PK
        BIGINT contract_id FK
        BIGINT building_id FK
        BIGINT room_id FK
        BIGINT bed_id FK
        BIGINT reported_by FK
        DECIMAL repair_cost
        ENUM category
        VARCHAR title
        TEXT description
        ENUM priority
        ENUM status
        BIGINT assigned_to FK
        TEXT, resolution_note
        DATETIME, resolved_at
        DATETIME created_at
        DATETIME updated_at
    }
    documents {
        BIGINT id PK
        BIGINT maintenance_request_id FK
        BIGINT uploaded_by FK
        VARCHAR s3_bucket
        VARCHAR s3_object_key
        VARCHAR original_name
        VARCHAR content_type
        BIGINT size_bytes
        ENUM status
        DATETIME created_at
    }
    notifications {
        BIGINT id PK
        BIGINT recipient_id FK
        BIGINT sender_id FK
        ENUM type
        VARCHAR title
        TEXT message
        DATETIME, read_at
        DATETIME created_at
    }
    roles ||--o{ users : "role_id"
    users ||--o| students : "user_id"
    buildings ||--o{ rooms : "building_id"
    room_types ||--o{ rooms : "room_type_id"
    students ||--o{ registrations : "student_id"
    rooms ||--o{ registrations : "room_id"
    users |o--o{ registrations : "reviewed_by"
    registrations ||--o| contracts : "registration_id, student_id, room_id"
    students ||--o{ contracts : "student_id"
    rooms ||--o{ contracts : "room_id"
    contracts ||--o{ invoices : "contract_id"
    users ||--o{ invoices : "created_by"
    invoices ||--o{ payments : "invoice_id"
    rooms ||--o{ beds : "room_id"
    beds |o--o{ registrations : "bed_id, room_id"
    beds |o--o{ contracts : "bed_id, room_id"
    rooms ||--o{ utility_readings : "room_id"
    users ||--o{ utility_readings : "recorded_by"
    utility_rates ||--o{ utility_readings : "rate_id, utility_type, unit_price"
    utility_readings ||--o{ utility_allocations : "reading_id, room_id"
    contracts ||--o{ utility_allocations : "contract_id, room_id"
    buildings ||--o{ maintenance_requests : "building_id"
    rooms |o--o{ maintenance_requests : "room_id, building_id"
    beds |o--o{ maintenance_requests : "bed_id, room_id"
    users |o--o{ maintenance_requests : "reported_by"
    contracts |o--o{ maintenance_requests : "contract_id"
    users |o--o{ maintenance_requests : "assigned_to"
    maintenance_requests ||--o{ documents : "maintenance_request_id"
    users ||--o{ documents : "uploaded_by"
    users ||--o{ notifications : "recipient_id"
    users |o--o{ notifications : "sender_id"
```

Các ràng buộc CHECK, UNIQUE ghép và cột sinh tự động được định nghĩa đầy đủ trong SQL schema.
