"""Tầng truy cập dữ liệu cho quản lý tòa nhà."""
from backend.config.database import get_connection


class BuildingRepository:
    _columns = ("code", "name", "address", "status")
    _select = "SELECT id, code, name, address, status FROM buildings"

    def list(self):
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                cursor.execute(self._select + " ORDER BY id")
                return cursor.fetchall()
        finally:
            connection.close()

    def get(self, building_id):
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                cursor.execute(self._select + " WHERE id = %s", (building_id,))
                return cursor.fetchone()
        finally:
            connection.close()

    def create(self, data):
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                # Dùng tham số SQL thay vì nối trực tiếp giá trị đầu vào.
                cursor.execute(
                    "INSERT INTO buildings (code, name, address, status) VALUES (%s, %s, %s, %s)",
                    (data["code"], data["name"], data.get("address"), data.get("status", "ACTIVE")),
                )
                building_id = cursor.lastrowid
                cursor.execute(self._select + " WHERE id = %s", (building_id,))
                building = cursor.fetchone()
            connection.commit()
            return building
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    def update(self, building_id, data):
        # Chỉ cho phép các tên cột cố định; giá trị luôn được tham số hóa.
        if not data or set(data) - set(self._columns):
            raise ValueError("Invalid building fields")
        fields = [field for field in self._columns if field in data]
        assignments = ", ".join(field + " = %s" for field in fields)
        values = tuple(data[field] for field in fields) + (building_id,)
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                cursor.execute("UPDATE buildings SET " + assignments + " WHERE id = %s", values)
                # Đọc lại bản ghi: UPDATE không đổi giá trị vẫn là thành công.
                cursor.execute(self._select + " WHERE id = %s", (building_id,))
                building = cursor.fetchone()
            connection.commit()
            return building
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    def delete(self, building_id):
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM buildings WHERE id = %s", (building_id,))
                deleted = cursor.rowcount > 0
            connection.commit()
            return deleted
        except Exception:
            # Giữ nguyên lỗi khóa ngoại để tầng Service trả về HTTP 409.
            connection.rollback()
            raise
        finally:
            connection.close()
