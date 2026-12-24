"""Simulated full-invoice payment. Called inside a management transaction."""

import re
from datetime import datetime, timezone
from uuid import uuid4

from backend.services.account_service import fields, found, positive
from backend.services.security import require

KEY_PATTERN = re.compile(r"[A-Za-z0-9._:-]{1,64}")


def pay_invoice(db, actor, data, key):
    require(actor["role"] == "STUDENT", "Student only", 403)
    fields(data, {"invoice_id"}, {"invoice_id"})
    identifier = positive(data["invoice_id"])
    require(
        isinstance(key, str) and KEY_PATTERN.fullmatch(key),
        "Invalid or missing Idempotency-Key (1-64 ASCII characters)",
    )

    # Invoice edits take the same lock. Test ownership before reading a payment
    # by key, and use the locked row (not a snapshot) for state and amount.
    invoice = found(db.lock("invoices", identifier))
    found(db.read("invoices", identifier, actor["id"]))

    # Locking reads under MySQL REPEATABLE READ see a payment committed
    # while this transaction was waiting for the invoice lock.
    previous = db.payment_for_key(key)
    if previous is not None:
        require(
            previous["invoice_id"] == identifier
            and previous["idempotency_key"] == key,
            "Idempotency-Key already used for another request",
            409,
        )
        return 200, {k: v for k, v in previous.items() if k != "idempotency_key"}

    require(invoice["status"] == "UNPAID", "Only unpaid invoices can be paid", 409)
    require(
        not db.one(
            """SELECT id FROM payments WHERE invoice_id=%s
               AND status IN ('PENDING','SUCCESS') FOR UPDATE""",
            identifier,
        ),
        "Payment already started or completed",
        409,
    )

    # Amount comes exclusively from the generated invoice total. Both writes
    # commit together; the surrounding transaction rolls back on any error.
    payment_id = db.insert(
        "payments",
        {
            "invoice_id": identifier,
            "transaction_code": "TX-" + uuid4().hex,
            "idempotency_key": key,
            "amount": invoice["total_amount"],
            "method": "SIMULATED",
            "status": "SUCCESS",
            "paid_at": datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0),
        },
    )
    db.update("invoices", identifier, {"status": "PAID"})
    return 201, found(db.read("payments", payment_id, actor["id"]))
