"""Monthly meter readings and explicit, atomic allocation of whole VND amounts."""
from decimal import InvalidOperation

from backend.repositories.facility_repository import transaction
from backend.services.errors import ConflictError, ValidationError
from backend.services.facility_fields import ID, MONEY


def check_rate(db, old, row):
    if old and any(old[k] != row[k] for k in ("utility_type", "effective_from")):
        raise ConflictError("Create a new rate for a different service or month")
    if not old and db.one(
            """SELECT u.id FROM utility_readings u JOIN utility_rates r ON r.id=u.rate_id
               WHERE u.utility_type=%s AND u.billing_month >= %s AND r.effective_from < %s
               LIMIT 1 FOR UPDATE""",
            (row["utility_type"], row["effective_from"], row["effective_from"])):
        raise ConflictError("Rate would change an existing reading")


def check_reading(db, old, row, data):
    if old:
        if any(old[k] != row[k] for k in ("room_id", "billing_month", "utility_type")):
            raise ConflictError("Room, month and service cannot change")
        if db.one("SELECT contract_id FROM utility_allocations WHERE reading_id=%s LIMIT 1 FOR UPDATE",
                  (old["id"],)):
            raise ConflictError("Reading is already allocated")
    db.lock("rooms", row["room_id"])
    args = (row["room_id"], row["utility_type"], row["billing_month"])
    following = db.one("""SELECT previous_reading FROM utility_readings
                          WHERE room_id=%s AND utility_type=%s AND billing_month>%s
                          ORDER BY billing_month LIMIT 1 FOR UPDATE""", args)
    if data is None:
        if following:
            raise ConflictError("Only the last reading can be deleted")
        return
    if row["current_reading"] < row["previous_reading"]:
        raise ValidationError("Current reading cannot decrease")
    previous = db.one("""SELECT current_reading FROM utility_readings
                         WHERE room_id=%s AND utility_type=%s AND billing_month<%s
                         ORDER BY billing_month DESC LIMIT 1 FOR UPDATE""", args)
    if previous and previous["current_reading"] != row["previous_reading"]:
        raise ConflictError("Previous value differs from earlier reading")
    if following and following["previous_reading"] != row["current_reading"]:
        raise ConflictError("Current value differs from later reading")
    rate = db.one("""SELECT id, unit_price FROM utility_rates
                     WHERE utility_type=%s AND effective_from<=%s
                     ORDER BY effective_from DESC LIMIT 1 FOR UPDATE""", args[1:])
    if not rate:
        raise ConflictError("No applicable rate for month")
    data.update(rate_id=rate["id"], unit_price=rate["unit_price"])


def parse_shares(data):
    if not isinstance(data, list) or not data:
        raise ValidationError("Expected a non-empty array of allocations")
    shares = {}
    for item in data:
        if not isinstance(item, dict) or set(item) != {"contract_id", "amount"}:
            raise ValidationError("Provide contract_id and amount for every share")
        try:
            key = ID(item["contract_id"])
            amount = MONEY(item["amount"])
        except (ValueError, InvalidOperation):
            raise ValidationError("Invalid contract or amount") from None
        if key in shares:
            raise ValidationError("Duplicate contract")
        shares[key] = amount
    return shares


class AllocationService:
    def get(self, key):
        with transaction() as db:
            db.lock("utility_readings", key)
            return db.allocations(key)

    def update(self, key, data, partial=False):
        shares = parse_shares(data)
        with transaction() as db:
            row = db.lock("utility_readings", key)
            if sum(shares.values()) != row["total_amount"]:
                raise ValidationError("Shares must add up to the reading total")
            month = row["billing_month"]
            contracts = db.all(
                """SELECT id FROM contracts WHERE room_id=%s AND status IN ('ACTIVE','COMPLETED')
                   AND start_date<=LAST_DAY(%s) AND end_date>%s
                   AND check_in_at<DATE_ADD(%s, INTERVAL 1 MONTH)
                   AND (check_out_at IS NULL OR check_out_at>%s) FOR UPDATE""",
                (row["room_id"], month, month, month, month))
            if shares.keys() - {c["id"] for c in contracts}:
                raise ValidationError("Contract is not eligible for this room and month")
            invoices = db.all(
                """SELECT i.id,i.contract_id,i.status,i.total_amount,i.electricity_fee,i.water_fee FROM invoices i
                   JOIN contracts c ON c.id=i.contract_id WHERE c.room_id=%s
                   AND i.billing_month=%s AND i.status<>'CANCELLED' FOR UPDATE""",
                (row["room_id"], month))
            fee = "electricity_fee" if row["utility_type"] == "ELECTRICITY" else "water_fee"
            changes = []
            for invoice in invoices:
                amount = shares.get(invoice["contract_id"], 0)
                if amount == invoice[fee]:
                    continue
                if invoice["status"] != "UNPAID" or db.one(
                    """SELECT id FROM payments WHERE invoice_id=%s
                       AND status IN ('PENDING','SUCCESS') LIMIT 1 FOR UPDATE""",
                    (invoice["id"],),
                ):
                    raise ConflictError("Cannot change a paid invoice or a payment in progress")
                if invoice["total_amount"] - invoice[fee] + amount <= 0:
                    raise ConflictError("Invoice total must remain positive")
                changes.append((invoice["id"], amount))
            for invoice_id, amount in changes:
                db.update_invoice_utility(invoice_id, fee, amount)
            return db.replace_allocations(row, shares)
