"""Management operations for rooms, beds, maintenance and metering."""
from datetime import datetime, timezone

from backend.repositories.facility_repository import transaction
from backend.services.errors import ConflictError, NotFoundError, ValidationError
from backend.services.facility_fields import validate
from backend.services.utility_service import check_reading, check_rate


class FacilityService:
    def __init__(self, table, actor=None):
        self.table = table
        self.actor = actor
        self.own_reports = table == "maintenance_requests" and actor and actor["role"] == "STUDENT"

    def list(self, query):
        filters = validate(self.table, query, query=True)
        if self.own_reports:
            filters["reported_by"] = self.actor["id"]
        with transaction() as db:
            return db.read(self.table, filters)

    def get(self, key):
        with transaction() as db:
            row = db.read(self.table, {}, key)
            if self.own_reports and row["reported_by"] != self.actor["id"]:
                raise NotFoundError("Record not found")
            return row

    def create(self, data):
        if isinstance(data, dict) and self.actor:
            if self.table == "utility_readings":
                data = {**data, "recorded_by": self.actor["id"]}
            if self.table == "maintenance_requests":
                if self.own_reports and data.keys() - {
                    "building_id", "room_id", "bed_id", "contract_id", "category", "title", "description"
                }:
                    raise ValidationError("Only incident details are allowed")
                data = {**data, "reported_by": self.actor["id"]}
        return self._write(None, validate(self.table, data))

    def update(self, key, data, partial=True):
        if isinstance(data, dict) and self.actor:
            if self.table == "utility_readings":
                data = {**data, "recorded_by": self.actor["id"]} if data else data
            if self.table == "maintenance_requests":
                if "reported_by" in data:
                    raise ValidationError("Reporter cannot change")
                if not partial:
                    data = {**data, "reported_by": self.actor["id"]}
        return self._write(key, validate(self.table, data, partial=partial), partial=partial)

    def _write(self, key, data, partial=False):
        with transaction() as db:
            old = db.lock(self.table, key) if key else {}
            row = {**old, **data}
            if self.table == "rooms":
                prepare_room(db, old, data, partial)
            elif self.table == "beds":
                check_bed(db, old, row)
            elif self.table == "utility_rates":
                check_rate(db, old, row)
            elif self.table == "utility_readings":
                check_reading(db, old, row, data)
            elif self.table == "maintenance_requests":
                if old:
                    data.pop("reported_by", None)
                if self.own_reports and not db.one(
                    """SELECT c.id FROM contracts c JOIN students s ON s.id=c.student_id
                       JOIN rooms r ON r.id=c.room_id
                       WHERE s.user_id=%s AND c.status='ACTIVE' AND r.building_id=%s
                       AND (%s IS NULL OR c.room_id=%s) AND (%s IS NULL OR c.id=%s)
                       AND (%s IS NULL OR c.bed_id=%s) FOR UPDATE""",
                    (self.actor["id"], row["building_id"], row["room_id"], row["room_id"],
                     row["contract_id"], row["contract_id"], row["bed_id"], row["bed_id"]),
                ):
                    raise ValidationError("Location must match an active contract")
                check_maintenance(db, old, row, data)
            return db.save(self.table, data, key)

    def delete(self, key):
        with transaction() as db:
            row = db.lock(self.table, key)
            if self.table == "utility_readings":
                check_reading(db, row, row, None)
            db.delete(self.table, key)


class RoomService(FacilityService):
    def __init__(self, *, summary=False):
        super().__init__("rooms")
        self.summary = summary

    def list(self, query):
        filters = dict(query)
        available = filters.pop("available", None)
        if available not in (None, "true", "false"):
            raise ValidationError("available must be true or false")
        options = {}
        if not self.summary:
            if "offset" in filters and "limit" not in filters:
                raise ValidationError("offset requires limit")
            for name, minimum, maximum in (("limit", 1, 100), ("offset", 0, 2**32 - 1)):
                if name in filters:
                    value = filters.pop(name)
                    if (not isinstance(value, str) or not value.isascii() or not value.isdigit()
                            or len(value) > 10 or not minimum <= int(value) <= maximum):
                        raise ValidationError(f"Invalid {name}")
                    options[name] = int(value)
        filters = validate("rooms", filters, query=True)
        with transaction() as db:
            return db.rooms(filters, available=None if available is None else available == "true",
                            summary=self.summary, **options)


def prepare_room(db, old, data, partial):
    # POST/PUT use the selected type's defaults. PATCH preserves omitted fields.
    if not partial and ("capacity" not in data or "monthly_price" not in data):
        kind = db.one("""SELECT default_capacity, default_monthly_price
                         FROM room_types WHERE id=%s FOR SHARE""", (data["room_type_id"],))
        if not kind:
            raise ValidationError("Invalid room_type_id")
        data.setdefault("capacity", kind["default_capacity"])
        data.setdefault("monthly_price", kind["default_monthly_price"])
    if old and "capacity" in data:
        count = db.one("SELECT COUNT(*) AS n FROM beds WHERE room_id=%s", (old["id"],))["n"]
        if data["capacity"] < count:
            raise ConflictError("Capacity cannot be lower than the number of beds")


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
