"""Tầng truy cập dữ liệu cho quản lý tòa nhà."""

from contextlib import contextmanager

from backend.config.database import get_connection


class BuildingRepository:
    _fields = ("code", "name", "address", "status")
    _select = "SELECT id, code, name, address, status FROM buildings"

    @staticmethod
    @contextmanager
    def _cursor(write=False):
        # Đóng kết nối kể cả khi truy vấn hoặc commit thất bại.
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                yield cursor
            if write:
                connection.commit()
        except Exception:
            if write:
                connection.rollback()
            raise
        finally:
            connection.close()

    def list(self):
        with self._cursor() as cursor:
            cursor.execute(self._select + " ORDER BY id")
            return cursor.fetchall()

    def get(self, building_id):
        with self._cursor() as cursor:
            cursor.execute(self._select + " WHERE id = %s", (building_id,))
            return cursor.fetchone()

    def create(self, data):
        # Truyền giá trị qua tham số SQL, không nối chuỗi dữ liệu người dùng.
        with self._cursor(write=True) as cursor:
            cursor.execute(
                "INSERT INTO buildings (code, name, address, status) VALUES (%s, %s, %s, %s)",
                (data["code"], data["name"], data.get("address"), data.get("status", "ACTIVE")),
            )
            building_id = cursor.lastrowid
            cursor.execute(self._select + " WHERE id = %s", (building_id,))
            return cursor.fetchone()

    def update(self, building_id, data):
        # Chỉ cho phép tên cột cố định để tránh chèn mã SQL.
        if not data or set(data) - set(self._fields):
            raise ValueError("Invalid building update fields")
        fields = [field for field in self._fields if field in data]
        assignments = ", ".join(f"{field} = %s" for field in fields)
        values = tuple(data[field] for field in fields) + (building_id,)
        with self._cursor(write=True) as cursor:
            cursor.execute(f"UPDATE buildings SET {assignments} WHERE id = %s", values)
            # UPDATE không đổi giá trị có thể trả rowcount = 0 dù bản ghi tồn tại.
            cursor.execute(self._select + " WHERE id = %s", (building_id,))
            return cursor.fetchone()

    def delete(self, building_id):
        with self._cursor(write=True) as cursor:
            cursor.execute("DELETE FROM buildings WHERE id = %s", (building_id,))
            return cursor.rowcount > 0
