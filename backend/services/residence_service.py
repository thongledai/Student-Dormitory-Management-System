from datetime import UTC, datetime
from uuid import uuid4

from backend.services.account_service import day, fields, found, positive, string
from backend.services.security import require


def now():
    return datetime.now(UTC).replace(tzinfo=None, microsecond=0)


def available(db, sid, rid, requested_bed=None):
    student = found(db.lock("students", sid))
    room = found(db.lock("rooms", rid))
    building = found(db.lock("buildings", room["building_id"]))
    require(room["status"] == building["status"] == "ACTIVE", "Room unavailable", 409)
    require(
        room["gender_policy"] in ("ANY", student["gender"]), "Room policy mismatch", 409
    )
    require(
        not db.one(
            """SELECT id FROM contracts WHERE student_id=%s AND
                        status IN ('ACTIVE','RESERVED') FOR UPDATE""",
            sid,
        ),
        "Existing contract",
        409,
    )
    require(db.occupants(rid) < room["capacity"], "Room full", 409)
    bed = db.one(
        """SELECT b.id FROM beds b
           LEFT JOIN contracts c ON c.live_bed_id=b.id
           WHERE b.room_id=%s AND b.status='ACTIVE' AND c.id IS NULL
             AND (%s IS NULL OR b.id=%s)
           ORDER BY b.id LIMIT 1 FOR UPDATE""",
        rid, requested_bed, requested_bed,
    )
    require(bed is not None, "No available bed", 409)
    return room, bed["id"]


def register(db, owner, data):
    required = {"room_id", "requested_start", "requested_end"}
    if owner is None:
        required.add("student_id")
    fields(data, required | {"note"}, required)
    if owner:
        sid = found(db.one("SELECT id FROM students WHERE user_id=%s", owner))["id"]
    else:
        sid = positive(data["student_id"])
    rid = positive(data["room_id"])
    start, end = day(data["requested_start"]), day(data["requested_end"])
    require(end > start, "Invalid stay dates")
    available(db, sid, rid)
    note = string(data["note"], 2000) if "note" in data else None
    return db.insert(
        "registrations",
        {
            "student_id": sid,
            "room_id": rid,
            "requested_start": start,
            "requested_end": end,
            "note": note,
        },
    )


def review(db, actor, owner, identifier, data):
    fields(data, {"status", "rejection_reason"}, {"status"})
    status = data["status"]
    require(status in ("APPROVED", "REJECTED", "CANCELLED"))
    if owner:
        require(status == "CANCELLED", "Staff only", 403)
        found(db.read("registrations", identifier, owner))
    reg = found(db.lock("registrations", identifier))
    require(reg["status"] == "PENDING", "Already processed", 409)
    changes = {"status": status}
    if status == "REJECTED":
        changes["rejection_reason"] = string(data.get("rejection_reason"), 500)
    else:
        require("rejection_reason" not in data)
    if status != "CANCELLED":
        changes.update(reviewed_by=actor["id"], reviewed_at=now())
    db.update("registrations", identifier, changes)
    if status == "APPROVED":
        reserve(db, identifier)


def reserve(db, identifier):
    # Also supports pre-existing approved registrations without a contract.
    reg = found(db.lock("registrations", identifier))
    require(reg["status"] == "APPROVED", "Approval required", 409)
    room, bed_id = available(db, reg["student_id"], reg["room_id"], reg["bed_id"])
    return db.insert(
        "contracts",
        {
            "contract_code": "HD-" + uuid4().hex,
            "registration_id": identifier,
            "student_id": reg["student_id"],
            "room_id": room["id"],
            "bed_id": bed_id,
            "start_date": reg["requested_start"],
            "end_date": reg["requested_end"],
            "monthly_price": room["monthly_price"],
        },
    )


def contract(db, identifier, data):
    if not identifier:
        fields(data, {"registration_id"}, {"registration_id"})
        return reserve(db, positive(data["registration_id"]))
    fields(data, {"status"}, {"status"})
    current = found(db.lock("contracts", identifier))
    target = data["status"]
    require(target in ("ACTIVE", "CANCELLED", "COMPLETED"))
    allowed = {"RESERVED": ("ACTIVE", "CANCELLED"), "ACTIVE": ("COMPLETED",)}
    require(
        target in allowed.get(current["status"], ()), "Invalid contract transition", 409
    )
    changes = {"status": target}
    if target == "ACTIVE":
        room = found(db.lock("rooms", current["room_id"]))
        building = found(db.lock("buildings", room["building_id"]))
        require(
            room["status"] == building["status"] == "ACTIVE", "Room unavailable", 409
        )
        changes["check_in_at"] = now()
    if target == "COMPLETED":
        changes["check_out_at"] = now()
    db.update("contracts", identifier, changes)
    return identifier
