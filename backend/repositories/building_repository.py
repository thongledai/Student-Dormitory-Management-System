"""Database operations for buildings."""

from backend.config.database import get_connection


class BuildingRepository:
    def list(self):
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT id, code, name, address, status FROM buildings ORDER BY id")
                return cursor.fetchall()
        finally:
            connection.close()

    def get(self, building_id):
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT id, code, name, address, status FROM buildings WHERE id = %s",
                    (building_id,),
                )
                return cursor.fetchone()
        finally:
            connection.close()

    def create(self, data):
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    "INSERT INTO buildings (code, name, address, status) VALUES (%s, %s, %s, %s)",
                    (data["code"], data["name"], data["address"], data["status"]),
                )
                building_id = cursor.lastrowid
                cursor.execute(
                    "SELECT id, code, name, address, status FROM buildings WHERE id = %s",
                    (building_id,),
                )
                building = cursor.fetchone()
            connection.commit()
            return building
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    def update(self, building_id, data):
        # Keys are selected from this fixed list, never interpolated from a request.
        fields = [field for field in ("code", "name", "address", "status") if field in data]
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                assignments = ", ".join(f"{field} = %s" for field in fields)
                cursor.execute(
                    f"UPDATE buildings SET {assignments} WHERE id = %s",
                    tuple(data[field] for field in fields) + (building_id,),
                )
                cursor.execute(
                    "SELECT id, code, name, address, status FROM buildings WHERE id = %s",
                    (building_id,),
                )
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
            connection.rollback()
            raise
        finally:
            connection.close()
