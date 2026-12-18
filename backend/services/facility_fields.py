"""Writable fields and filters. Client keys never become unchecked SQL identifiers."""
import re
from datetime import date
from decimal import Decimal, InvalidOperation

from backend.services.errors import ValidationError


def integer(low=1, high=2**64 - 1):
    def parse(value):
        if type(value) is not int or not low <= value <= high:
            raise ValueError
        return value
    return parse


def text(limit):
    def parse(value):
        if not isinstance(value, str) or not 0 < len(value.strip()) <= limit:
            raise ValueError
        if len(value.strip().encode()) > 65535:
            raise ValueError
        return value.strip()
    return parse


def choice(*options):
    def parse(value):
        if value not in options:
            raise ValueError
        return value
    return parse


def number(digits, scale):
    def parse(value):
        if type(value) not in (int, Decimal, str) or len(str(value)) > 40:
            raise ValueError
        result = Decimal(value)
        if (not result.is_finite() or not 0 <= result < 10**digits
                or result.as_tuple().exponent < -scale):
            raise ValueError
        return result
    return parse


def month(value):
    if not isinstance(value, str) or not re.fullmatch(r"[1-9][0-9]{3}-[0-9]{2}-01", value):
        raise ValueError
    return date.fromisoformat(value)


ID = integer()
CAPACITY = integer(1, 65535)
MONEY = number(14, 0)
METER = number(10, 3)
STATUS = choice("ACTIVE", "INACTIVE", "MAINTENANCE")
UTILITY = choice("ELECTRICITY", "WATER")

FIELDS = {
    "room_types": dict(name=text(100), default_capacity=CAPACITY,
                       default_monthly_price=MONEY, description=text(65535)),
    "rooms": dict(building_id=ID, room_type_id=ID, room_number=text(30), floor=integer(0, 65535),
                  capacity=CAPACITY, monthly_price=MONEY, gender_policy=choice("MALE", "FEMALE", "ANY"),
                  status=STATUS),
    "beds": dict(room_id=ID, bed_number=text(20), status=STATUS),
    "utility_rates": dict(utility_type=UTILITY, effective_from=month, unit_price=number(10, 2)),
    "utility_readings": dict(room_id=ID, utility_type=UTILITY, billing_month=month,
                             previous_reading=METER, current_reading=METER, recorded_by=ID),
    "maintenance_requests": dict(
        building_id=ID, room_id=ID, bed_id=ID, contract_id=ID, reported_by=ID, assigned_to=ID,
        category=choice("ELECTRICITY", "WATER", "INTERNET", "FURNITURE", "OTHER"),
        title=text(200), description=text(65535), priority=choice("LOW", "MEDIUM", "HIGH"),
        status=choice("OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"),
        resolution_note=text(65535), repair_cost=MONEY),
}

DEFAULTS = {
    "room_types": dict(description=None),
    "rooms": dict(status="ACTIVE", gender_policy="ANY"),
    "beds": dict(status="ACTIVE"),
    "maintenance_requests": dict(room_id=None, bed_id=None, contract_id=None,
                                 assigned_to=None, priority="MEDIUM", status="OPEN",
                                 resolution_note=None, repair_cost=None),
}

FILTERS = {
    "room_types": (),
    "rooms": ("building_id", "room_type_id", "room_number", "floor", "gender_policy", "status"),
    "beds": ("room_id", "status"),
    "utility_rates": ("utility_type", "effective_from"),
    "utility_readings": ("room_id", "billing_month", "utility_type"),
    "maintenance_requests": ("building_id", "room_id", "bed_id", "contract_id", "status",
                             "category", "priority", "assigned_to", "reported_by"),
}


def validate(table, data, *, partial=False, query=False):
    if not isinstance(data, dict) or (not query and not data):
        raise ValidationError("Expected a non-empty JSON object")
    fields = FIELDS[table]
    defaults = DEFAULTS.get(table, {})
    unknown = data.keys() - set(FILTERS[table] if query else fields)
    if unknown:
        raise ValidationError("Unknown fields: " + ", ".join(sorted(unknown)))
    result = {}
    if not partial and not query:
        missing = fields.keys() - defaults.keys() - data.keys()
        if table == "rooms":
            missing -= {"capacity", "monthly_price"}
        if missing:
            raise ValidationError("Required fields: " + ", ".join(sorted(missing)))
        result.update(defaults)
    for key, value in data.items():
        try:
            if query and (key.endswith("_id") or key == "floor"):
                if not isinstance(value, str) or not re.fullmatch("[0-9]{1,20}", value):
                    raise ValueError
                value = int(value)
            if not query and value is None and key in defaults and defaults[key] is None:
                result[key] = None
            else:
                result[key] = fields[key](value)
        except (ValueError, InvalidOperation):
            raise ValidationError(f"Invalid {key}") from None
    return result
