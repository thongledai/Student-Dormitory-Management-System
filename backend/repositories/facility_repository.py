"""One MySQL transaction per API call, including business checks and readback."""
from contextlib import contextmanager

import pymysql

from backend.config.database import get_connection
from backend.services.errors import ConflictError, NotFoundError, ValidationError
from backend.services.facility_fields import FIELDS, FILTERS


@contextmanager
def transaction():
    connection = get_connection()
    try:
        with connection.cursor() as cursor:
            yield FacilityRepository(cursor)
        connection.commit()
    except pymysql.MySQLError as exc:
        connection.rollback()
        code = exc.args[0]
        if code in (1062, 1451, 1205, 1213):
            raise ConflictError("Duplicate, referenced or concurrently modified record") from exc
        if code in (1452, 3819, 1264, 1406, 1292):
            raise ValidationError("Invalid value or inconsistent reference") from exc
        raise
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


class FacilityRepository:
    def __init__(self, cursor):
        self.cursor = cursor

    def one(self, sql, values=()):
        self.cursor.execute(sql, values)
        return self.cursor.fetchone()

    def all(self, sql, values=()):
        self.cursor.execute(sql, values)
        return self.cursor.fetchall()

    def lock(self, table, key):
        if table not in FIELDS:
            raise ValueError("Unsupported table")
        row = self.one(f"SELECT * FROM {table} WHERE id=%s FOR UPDATE", (key,))
        if not row:
            raise NotFoundError("Record not found")
        return row

    def rooms(self, filters, *, available=None, limit=None, offset=0, summary=False, key=None):
        if filters.keys() - set(FILTERS["rooms"]):
            raise ValueError("Unsupported room filter")
        columns = """t.*, b.code AS building_code, b.name AS building_name,
                     rt.name AS room_type_name, v.building_status, v.occupied, v.reserved,
                     v.free_slots, v.available_for_registration"""
        if summary:
            columns = """COUNT(*) AS total_rooms,
                         COUNT(CASE WHEN t.status='ACTIVE' THEN 1 END) AS active_rooms,
                         COUNT(CASE WHEN t.status='MAINTENANCE' THEN 1 END) AS maintenance_rooms,
                         COUNT(CASE WHEN t.status='INACTIVE' THEN 1 END) AS inactive_rooms,
                         COUNT(CASE WHEN v.available_for_registration>0 THEN 1 END) AS available_rooms,
                         COALESCE(SUM(t.capacity),0) AS capacity,
                         COALESCE(SUM(v.occupied),0) AS occupied,
                         COALESCE(SUM(v.reserved),0) AS reserved,
                         COALESCE(SUM(v.available_for_registration),0) AS available_for_registration"""
        sql = f"""SELECT {columns} FROM rooms t
                  JOIN buildings b ON b.id=t.building_id
                  JOIN room_types rt ON rt.id=t.room_type_id
                  JOIN v_room_availability v ON v.room_id=t.id"""
        if key is not None:
            row = self.one(sql + " WHERE t.id=%s", (key,))
            if not row:
                raise NotFoundError("Room not found")
            return row
        conditions = [f"t.{field}=%s" for field in filters]
        values = tuple(filters.values())
        if available is not None:
            conditions.append("v.available_for_registration>0" if available
                              else "v.available_for_registration=0")
        if conditions:
            sql += " WHERE " + " AND ".join(conditions)
        if summary:
            return {k: int(v) for k, v in self.one(sql, values).items()}
        sql += " ORDER BY t.id"
        if limit is not None:
            sql += " LIMIT %s OFFSET %s"
            values += (limit, offset)
        return self.all(sql, values)

    def read(self, table, filters, key=None):
        if table not in FIELDS or filters.keys() - set(FILTERS[table]):
            raise ValueError("Unsupported filter")
        sql = f"SELECT t.* FROM {table} t"
        if table == "rooms":
            return self.rooms(filters, key=key)
        elif table == "beds":
            sql = """SELECT t.*, CASE WHEN c.status='ACTIVE' THEN 'OCCUPIED'
                     WHEN c.status='RESERVED' THEN 'RESERVED' ELSE 'FREE' END AS occupancy
                     FROM beds t LEFT JOIN contracts c ON c.live_bed_id=t.id"""
        if key is not None:
            row = self.one(sql + " WHERE t.id=%s", (key,))
            if not row:
                raise NotFoundError("Record not found")
            return row
        if filters:
            sql += " WHERE " + " AND ".join(f"t.{field}=%s" for field in filters)
        return self.all(sql + " ORDER BY t.id", tuple(filters.values()))

    def save(self, table, data, key):
        generated = {"utility_readings": {"rate_id", "unit_price"},
                     "maintenance_requests": {"resolved_at"}}
        if data.keys() - FIELDS[table].keys() - generated.get(table, set()):
            raise ValueError("Unsupported field")
        values = tuple(data.values())
        if key is None:
            fields = ", ".join(data)
            placeholders = ", ".join(["%s"] * len(data))
            self.cursor.execute(f"INSERT INTO {table} ({fields}) VALUES ({placeholders})", values)
            key = self.cursor.lastrowid
        else:
            assignments = ", ".join(f"{field}=%s" for field in data)
            self.cursor.execute(f"UPDATE {table} SET {assignments} WHERE id=%s", values + (key,))
        return self.read(table, {}, key)

    def delete(self, table, key):
        if table not in FIELDS:
            raise ValueError("Unsupported table")
        self.cursor.execute(f"DELETE FROM {table} WHERE id=%s", (key,))

    def allocations(self, key):
        return self.all("""SELECT reading_id, room_id, contract_id, amount
                           FROM utility_allocations WHERE reading_id=%s ORDER BY contract_id""", (key,))

    def update_invoice_utility(self, key, fee, amount):
        if fee not in ("electricity_fee", "water_fee"):
            raise ValueError("Unsupported utility fee")
        self.cursor.execute(f"UPDATE invoices SET {fee}=%s WHERE id=%s", (amount, key))

    def replace_allocations(self, reading, shares):
        self.cursor.execute("DELETE FROM utility_allocations WHERE reading_id=%s", (reading["id"],))
        self.cursor.executemany(
            "INSERT INTO utility_allocations (reading_id,room_id,contract_id,amount) VALUES (%s,%s,%s,%s)",
            [(reading["id"], reading["room_id"], k, v) for k, v in shares.items()])
        return self.allocations(reading["id"])
