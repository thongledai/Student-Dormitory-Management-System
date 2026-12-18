"""Management operations for rooms, beds, maintenance and metering."""
from datetime import datetime, timezone

from backend.repositories.facility_repository import transaction
from backend.services.errors import ConflictError, ValidationError
from backend.services.facility_fields import validate
from backend.services.utility_service import check_reading, check_rate


class FacilityService:
    def __init__(self, table):
        self.table = table

    def list(self, query):
        filters = validate(self.table, query, query=True)
        with transaction() as db:
            return db.read(self.table, filters)

    def get(self, key):
        with transaction() as db:
            return db.read(self.table, {}, key)

    def create(self, data):
        return self._write(None, validate(self.table, data))

    def update(self, key, data, partial=True):
        return self._write(key, validate(self.table, data, partial=partial))

    def _write(self, key, data):
        with transaction() as db:
            old = db.lock(self.table, key) if key else {}
            row = {**old, **data}
            if self.table == "rooms" and old:
                count = db.one("SELECT COUNT(*) AS n FROM beds WHERE room_id=%s", (key,))["n"]
                if row["capacity"] < count:
                    raise ConflictError("Capacity cannot be lower than the number of beds")
            elif self.table == "beds":
                check_bed(db, old, row)
            elif self.table == "utility_rates":
                check_rate(db, old, row)
            elif self.table == "utility_readings":
                check_reading(db, old, row, data)
            elif self.table == "maintenance_requests":
                check_maintenance(db, old, row, data)
            return db.save(self.table, data, key)

    def delete(self, key):
        with transaction() as db:
            row = db.lock(self.table, key)
            if self.table == "utility_readings":
                check_reading(db, row, row, None)
            db.delete(self.table, key)


def check_bed(db, old, row):
    if old and row["room_id"] != old["room_id"]:
        raise ConflictError("Room of an existing bed cannot change")
    if not old:
        room = db.lock("rooms", row["room_id"])
        count = db.one("SELECT COUNT(*) AS n FROM beds WHERE room_id=%s", (room["id"],))
        if count["n"] >= room["capacity"]:
            raise ConflictError("Room has reached its bed capacity")
    elif row["status"] != "ACTIVE" and db.one(
            "SELECT id FROM contracts WHERE live_bed_id=%s FOR UPDATE", (old["id"],)):
        raise ConflictError("Bed is occupied or reserved")


def check_maintenance(db, old, row, data):
    if (row["bed_id"] or row["contract_id"]) and not row["room_id"]:
        raise ValidationError("room_id is required for a bed or contract")
    if row["assigned_to"] and not db.one(
            """SELECT u.id FROM users u JOIN roles r ON u.role_id=r.id
               WHERE u.id=%s AND r.code IN ('ADMIN','STAFF')""", (row["assigned_to"],)):
        raise ValidationError("Assignee must be staff or administrator")
    if old.get("status") == "CLOSED" and row["status"] != "CLOSED":
        raise ConflictError("Closed requests cannot be reopened")
    if row["status"] in ("RESOLVED", "CLOSED"):
        if not old.get("resolved_at"):
            data["resolved_at"] = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)
    elif old.get("resolved_at"):
        data["resolved_at"] = None
