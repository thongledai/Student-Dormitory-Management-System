"""API Gateway REST proxy. All paths except login require a live account."""

import base64
import binascii
import json
import logging
import re
from datetime import date
from decimal import Decimal

from pymysql import IntegrityError, OperationalError

from backend.handlers import access
from backend.repositories.management_repository import transaction
from backend.services import account_service as accounts
from backend.services import portal
from backend.services import residence_service as residence
from backend.services.invoice_service import invoice
from backend.services.payment_service import pay_invoice
from backend.services.security import ApiError, require

ROUTE = re.compile(
    r"(users|students|registrations|contracts|invoices|payments)(?:/([1-9][0-9]{0,19}))?"
)


def body(event):
    raw = event.get("body") or "{}"
    require(isinstance(raw, str) and len(raw) <= 65536)
    try:
        if event.get("isBase64Encoded"):
            raw = base64.b64decode(raw, validate=True).decode()
        data = json.loads(raw)
        require(isinstance(data, dict))
        json.dumps(data, ensure_ascii=False, allow_nan=False).encode()
        return data
    except (ValueError, binascii.Error, RecursionError):
        raise ApiError(400, "Invalid JSON") from None


def dispatch(db, event):
    method = event.get("httpMethod")
    path = (event.get("pathParameters") or {}).get("proxy", "")
    if (method, path) == ("POST", "auth/login"):
        return 200, accounts.login(db, body(event))
    actor = access.actor_for(db, access.authorization(event))
    role = actor["role"]
    if (method, path) == ("GET", "auth/me"):
        return 200, db.read("users", actor["id"])
    if (method, path) == ("PATCH", "auth/me"):
        data = body(event)
        accounts.fields(data, {"full_name", "phone"})
        values = {k: accounts.string(v, 150 if k == "full_name" else 20)
                  for k, v in data.items()}
        db.update("users", actor["id"], values)
        return 200, db.read("users", actor["id"])
    if (method, path) == ("GET", "notifications"):
        return 200, db.notifications(actor["id"])
    if (method, path) == ("GET", "dashboard"):
        require(role in ("ADMIN", "STAFF"), "Forbidden", 403)
        return 200, portal.overview(db, event.get("queryStringParameters") or {})
    if (method, path) == ("GET", "student-accounts"):
        require(role in ("ADMIN", "STAFF"), "Forbidden", 403)
        return 200, db.unlinked_accounts()
    if (method, path) == ("POST", "auth/change-password"):
        accounts.change_password(db, actor, body(event))
        return 200, {"signed_out": True}

    match = ROUTE.fullmatch(path)
    require(match, "Not found", 404)
    resource, raw_id = match.groups()
    identifier = accounts.positive(int(raw_id)) if raw_id else None
    owner = actor["id"] if role == "STUDENT" else None
    require(resource != "users" or role == "ADMIN", "Admin only", 403)
    if method == "GET":
        params = event.get("queryStringParameters") or {}
        limit, offset = params.get("limit", "50"), params.get("offset", "0")
        require(
            re.fullmatch("[0-9]{1,3}", limit)
            and 1 <= int(limit) <= 100
            and re.fullmatch("[0-9]{1,9}", offset)
        )
        return 200, accounts.found(
            db.read(resource, identifier, owner, int(limit), int(offset))
        )

    if resource == "payments":
        require(method == "POST" and not identifier, "Method not allowed", 405)
        headers = {k.lower(): v for k, v in (event.get("headers") or {}).items()}
        return pay_invoice(db, actor, body(event), headers.get("idempotency-key"))

    require(
        (method == "PATCH" and identifier) or (method == "POST" and not identifier),
        "Method not allowed",
        405,
    )
    require(not owner or resource == "registrations", "Staff only", 403)
    data = body(event)
    if resource == "users":
        identifier = accounts.save_user(db, actor, identifier, data)
    elif resource == "students":
        identifier = accounts.save_student(db, identifier, data)
    elif resource == "registrations":
        if identifier:
            residence.review(db, actor, owner, identifier, data)
        else:
            identifier = residence.register(db, owner, data)
    elif resource == "contracts":
        identifier = residence.contract(db, identifier, data)
    elif resource == "invoices":
        identifier = invoice(db, actor, identifier, data)
    return (201 if method == "POST" else 200), accounts.found(
        db.read(resource, identifier, owner)
    )


def encode(value):
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return int(value)
    raise TypeError


def response(status, data):
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json", "Cache-Control": "no-store"},
        "body": json.dumps(data, default=encode),
    }


@access.endpoint
def lambda_handler(event, context):
    try:
        if (event.get("httpMethod"), (event.get("pathParameters") or {}).get("proxy")) != ("POST", "auth/login"):
            access.authorization(event)
        is_payment = (
            event.get("httpMethod") == "POST"
            and (event.get("pathParameters") or {}).get("proxy") == "payments"
        )
        attempts = 3 if is_payment else 1
        for attempt in range(attempts):
            try:
                with transaction() as db:
                    return response(*dispatch(db, event))
            except OperationalError as exc:
                # InnoDB may deadlock on concurrent inserts into a unique
                # index. Retry the entire payment transaction, never just
                # the INSERT. The idempotency key makes this safe.
                if exc.args[0] != 1213 or attempt == attempts - 1:
                    raise
    except ApiError as exc:
        return response(exc.status, {"error": str(exc)})
    except IntegrityError:
        return response(409, {"error": "Duplicate or conflicting record"})
    except OperationalError:
        return response(503, {"error": "Database unavailable. Retry later."})
    except Exception as exc:  # noqa: BLE001 - keep internal errors out of HTTP responses
        logging.getLogger(__name__).error(
            "Management request failed (%s)", type(exc).__name__
        )
        return response(500, {"error": "Internal server error"})
