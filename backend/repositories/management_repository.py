"""One cursor per transaction. SQL identifiers come only from service allowlists."""

from contextlib import contextmanager

from backend.config.database import get_connection

PAYMENT_FIELDS = (
    "t.id,t.invoice_id,t.transaction_code,t.amount,t.method,"
    "t.status,t.paid_at,t.created_at"
)

SOURCES = {
    "users": (
        "users t JOIN roles r ON r.id=t.role_id",
        "t.id,t.email,t.full_name,t.phone,t.status,r.code AS role",
        None,
    ),
    "students": (
        """students t JOIN users u ON u.id=t.user_id
           LEFT JOIN contracts c ON c.student_id=t.id AND c.status IN ('ACTIVE','RESERVED')
           LEFT JOIN rooms rm ON rm.id=c.room_id
           LEFT JOIN buildings b ON b.id=rm.building_id""",
        """t.*,u.email,u.full_name,u.phone,u.status,c.status AS contract_status,
           c.start_date,c.end_date,rm.room_number,b.code AS building_code""",
        "t.user_id",
    ),
    "registrations": (
        "registrations t JOIN students s ON s.id=t.student_id",
        "t.*",
        "s.user_id",
    ),
    "contracts": (
        "contracts t JOIN students s ON s.id=t.student_id",
        "t.*",
        "s.user_id",
    ),
    "invoices": (
        "invoices t JOIN contracts c ON c.id=t.contract_id JOIN students s ON s.id=c.student_id",
        "t.*",
        "s.user_id",
    ),
    "payments": (
        """payments t JOIN invoices i ON i.id=t.invoice_id
           JOIN contracts c ON c.id=i.contract_id JOIN students s ON s.id=c.student_id""",
        PAYMENT_FIELDS,
        "s.user_id",
    ),
}


@contextmanager
def transaction():
    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            yield Repository(cursor)
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


class Repository:
    def __init__(self, cursor):
        self.cursor = cursor

    def one(self, sql, *params):
        self.cursor.execute(sql, params)
        return self.cursor.fetchone()

    def account(self, column, value):
        return self.one(
            f"""SELECT u.id,u.email,u.password_hash,u.status,u.token_version,
                            r.code AS role FROM users u JOIN roles r ON r.id=u.role_id
                            WHERE {column}=%s""",
            value,
        )

    def read(self, resource, identifier, owner=None, limit=50, offset=0):
        source, fields, scope = SOURCES[resource]
        sql = f"SELECT {fields} FROM {source} WHERE 1=1"
        args = []
        if owner is not None:
            assert scope
            sql += f" AND {scope}=%s"
            args.append(owner)
        if identifier is not None:
            return self.one(sql + " AND t.id=%s", *args, identifier)
        self.cursor.execute(
            sql + " ORDER BY t.id DESC LIMIT %s OFFSET %s", [*args, limit, offset]
        )
        return self.cursor.fetchall()

    def payment_for_key(self, key):
        return self.one(
            f"""SELECT {PAYMENT_FIELDS},t.idempotency_key FROM payments t
                WHERE t.idempotency_key=%s FOR UPDATE""",
            key,
        )

    def lock(self, table, identifier):
        return self.one(f"SELECT * FROM {table} WHERE id=%s FOR UPDATE", identifier)

    def insert(self, table, fields):
        columns = ",".join(fields)
        placeholders = ",".join(["%s"] * len(fields))
        self.cursor.execute(
            f"INSERT INTO {table} ({columns}) VALUES ({placeholders})",
            list(fields.values()),
        )
        return self.cursor.lastrowid

    def update(self, table, identifier, fields):
        changes = ",".join(f"{key}=%s" for key in fields)
        self.cursor.execute(
            f"UPDATE {table} SET {changes} WHERE id=%s", [*fields.values(), identifier]
        )

    def occupants(self, room_id):
        # Locking read sees commits made while waiting for the room lock.
        self.cursor.execute(
            """SELECT id FROM contracts WHERE room_id=%s
                             AND status IN ('RESERVED','ACTIVE') FOR UPDATE""",
            (room_id,),
        )
        return len(self.cursor.fetchall())

    def allocated_utilities(self, contract_id, month):
        # A completed room split assigns zero to contracts omitted from it.
        self.cursor.execute(
            """SELECT r.utility_type, a.contract_id, a.amount
               FROM contracts c
               JOIN utility_readings r ON r.room_id=c.room_id
               JOIN utility_allocations a ON a.reading_id=r.id
               WHERE c.id=%s AND r.billing_month=%s FOR UPDATE""",
            (contract_id, month),
        )
        amounts = {}
        for row in self.cursor.fetchall():
            kind = row["utility_type"]
            amounts.setdefault(kind, 0)
            if row["contract_id"] == contract_id:
                amounts[kind] = int(row["amount"])
        return amounts

    def notifications(self, uid):
        self.cursor.execute(
            """SELECT id,title,message,read_at,created_at FROM notifications
               WHERE recipient_id=%s ORDER BY created_at DESC,id DESC LIMIT 10""",
            (uid,),
        )
        return self.cursor.fetchall()

    def unlinked_accounts(self):
        self.cursor.execute(
            """SELECT u.id,u.email,u.full_name FROM users u
               JOIN roles r ON r.id=u.role_id
               LEFT JOIN students s ON s.user_id=u.id
               WHERE r.code='STUDENT' AND s.id IS NULL AND u.status='ACTIVE'
               ORDER BY u.id DESC"""
        )
        return self.cursor.fetchall()

    def room_totals(self):
        return self.one(
            """SELECT COUNT(*) AS total,
                      COALESCE(SUM(capacity),0) AS capacity,
                      COALESCE(SUM(occupied),0) AS occupied,
                      COALESCE(SUM(available_for_registration),0) AS available,
                      COUNT(CASE WHEN available_for_registration > 0 THEN 1 END) AS open_rooms,
                      COUNT(CASE WHEN room_status <> 'ACTIVE' OR building_status <> 'ACTIVE'
                            THEN 1 END) AS offline
               FROM v_room_availability"""
        )

    def arrivals(self, year):
        self.cursor.execute(
            """SELECT SUBSTR(CAST(check_in_at AS CHAR(19)),6,2) AS month_key, COUNT(*) AS arrivals
               FROM contracts WHERE check_in_at >= %s AND check_in_at < %s
               AND status IN ('ACTIVE','COMPLETED')
               GROUP BY month_key""",
            (f"{year}-01-01", f"{year+1}-01-01"),
        )
        return self.cursor.fetchall()
