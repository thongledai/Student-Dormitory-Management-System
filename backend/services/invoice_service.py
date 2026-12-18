from uuid import uuid4

from backend.services.account_service import day, fields, found, positive
from backend.services.security import require

FEES = ("room_fee", "water_fee", "electricity_fee", "other_fee")


def invoice(db, actor, identifier, data):
    if identifier:
        fields(data, {*FEES, "due_date", "status"})
        old = found(db.lock("invoices", identifier))
        require(old["status"] == "UNPAID", "Only unpaid invoices can change", 409)
        require(
            not db.one(
                """SELECT id FROM payments WHERE invoice_id=%s
                              AND status IN ('SUCCESS','PENDING') FOR UPDATE""",
                identifier,
            ),
            "Payment already started",
            409,
        )
        if "status" in data:
            require(
                data == {"status": "CANCELLED"}, "Payment must be recorded separately"
            )
            db.update("invoices", identifier, data)
            return identifier
        month = day(str(old["billing_month"]))
        values = {k: int(old[k]) for k in FEES}
        due = day(str(old["due_date"]))
    else:
        required = {"contract_id", "billing_month", "due_date"}
        fields(data, required | set(FEES), required)
        contract = found(db.lock("contracts", positive(data["contract_id"])))
        require(contract["status"] in ("ACTIVE", "COMPLETED"), "Check-in required", 409)
        month = day(data["billing_month"])
        require(
            month.day == 1
            and day(str(contract["start_date"])).replace(day=1)
            <= month
            <= day(str(contract["end_date"])),
            "Invalid billing month",
        )
        values = dict.fromkeys(FEES, 0)
        values["room_fee"] = int(contract["monthly_price"])
        due = day(data["due_date"])
    for key in FEES:
        if key in data:
            value = data[key]
            require(type(value) is int and 0 <= value < 10**14, "Invalid fee")
            values[key] = value
    contract_id = old["contract_id"] if identifier else contract["id"]
    for kind, amount in db.allocated_utilities(contract_id, month).items():
        fee = "electricity_fee" if kind == "ELECTRICITY" else "water_fee"
        require(fee not in data or data[fee] == amount, "Fee conflicts with utility allocation", 409)
        values[fee] = amount
    require(sum(values.values()) > 0, "Total must be positive")
    if "due_date" in data:
        due = day(data["due_date"])
    require(due >= month, "Invalid due date")
    values["due_date"] = due
    if identifier:
        db.update("invoices", identifier, values)
        return identifier
    return db.insert(
        "invoices",
        dict(
            invoice_code="INV-" + uuid4().hex,
            contract_id=contract["id"],
            billing_month=month,
            created_by=actor["id"],
            **values,
        ),
    )
