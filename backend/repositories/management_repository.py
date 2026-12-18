"""One cursor per transaction. SQL identifiers come only from service allowlists."""

from contextlib import contextmanager

from backend.config.database import get_connection

SOURCES = {
    "users": (
        "users t JOIN roles r ON r.id=t.role_id",
        "t.id,t.email,t.full_name,t.phone,t.status,r.code AS role",
        None,
    ),
    "students": (
        "students t JOIN users u ON u.id=t.user_id",
        "t.*,u.email,u.full_name,u.phone",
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
