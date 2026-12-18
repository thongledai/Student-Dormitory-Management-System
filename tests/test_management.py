"""Exercise production Lambda, services and SQL with an isolated disposable DB."""

import json
import os
import re
import sqlite3
from datetime import date
from pathlib import Path
from uuid import uuid4

import jwt
import pymysql
import pytest

from backend.bootstrap_admin import bootstrap
from backend.handlers.management import lambda_handler
from backend.repositories import management_repository as repo
from backend.services import security

SCHEMA = (Path(__file__).parents[1] / "database" / "sdms_schema.sql").read_text(
    encoding="utf-8"
)
# Extract fresh-install tables only, excluding the upgrade logic in the procedure.
DDL = "\n".join(re.findall(
    r"CREATE TABLE \w+ \(.*?\) ENGINE=InnoDB;",
    SCHEMA[:SCHEMA.index("CREATE TABLE maintenance_requests")] + SCHEMA[SCHEMA.index("CREATE TABLE utility_rates"):], re.S,
))
DDL += "\n" + re.search(r"CREATE TABLE notifications .*?ENGINE=InnoDB;", SCHEMA, re.S).group()
DDL += "\nCREATE VIEW v_room_availability AS" + SCHEMA.split("CREATE OR REPLACE VIEW v_room_availability AS")[1]
PASSWORD = "Local-test-123!"
STAY = {"room_id": 1, "requested_start": "2026-01-01", "requested_end": "2026-12-31"}


class SQLiteCursor(sqlite3.Cursor):
    def execute(self, sql, args=()):
        args = tuple(v.isoformat() if isinstance(v, date) else v for v in args)
        try:
            return super().execute(
                sql.replace("%s", "?").replace(" FOR UPDATE", ""), args
            )
        except sqlite3.IntegrityError as exc:
            raise pymysql.IntegrityError(str(exc)) from exc

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.close()


class SQLiteConnection(sqlite3.Connection):
    def cursor(self):
        return super().cursor(SQLiteCursor)


def sqlite_ddl():
    sql = re.sub(
        r"(BIGINT|TINYINT) UNSIGNED AUTO_INCREMENT PRIMARY KEY",
        "INTEGER PRIMARY KEY",
        DDL,
    )
    sql = sql.replace("CHAR_LENGTH", "length").replace("LEAST(", "min(").replace("GREATEST(", "max(")
    sql = re.sub(r"ENUM\([^)]+\)", "TEXT", sql)
    sql = re.sub(r"UNIQUE KEY \w+ ", "UNIQUE ", sql)
    sql = re.sub(r"\n +KEY [^\n]+", "", sql)
    sql = re.sub(r" COMMENT '[^']+'", "", sql)
    return (
        sql.replace(" ENGINE=InnoDB", "")
        .replace(" ON UPDATE CURRENT_TIMESTAMP", "")
        .replace("DAYOFMONTH(billing_month) = 1", "substr(billing_month,9,2) = '01'")
        .replace("DAYOFMONTH(effective_from) = 1", "substr(effective_from,9,2) = '01'")
    )


@pytest.fixture
def database(monkeypatch):
    name = "sdms_test_" + uuid4().hex
    if os.getenv("SDMS_TEST_MYSQL") == "1":
        config = {
            "host": "127.0.0.1",
            "port": int(os.getenv("SDMS_TEST_PORT", "3306")),
            "user": os.environ["SDMS_TEST_USER"],
            "password": os.environ["SDMS_TEST_PASSWORD"],
            "cursorclass": pymysql.cursors.DictCursor,
        }
        root = pymysql.connect(**config)
        root.cursor().execute(f"CREATE DATABASE {name}")

        def connect():
            return pymysql.connect(**config, database=name)

        sql = DDL
    else:

        def connect():
            conn = sqlite3.connect(
                f"file:{name}?mode=memory&cache=shared",
                uri=True,
                factory=SQLiteConnection,
            )
            conn.row_factory = lambda cur, row: dict(
                zip([c[0] for c in cur.description], row)
            )
            conn.execute("PRAGMA foreign_keys=ON")
            return conn

        sql = sqlite_ddl()
    monkeypatch.setattr(repo, "get_connection", connect)
    monkeypatch.setenv("JWT_SECRET", "ab" * 32)
    anchor = connect()
    try:
        with anchor.cursor() as cursor:
            for statement in sql.split(";"):
                if statement.strip():
                    cursor.execute(statement)
        anchor.commit()
        yield
    finally:
        anchor.close()
        if os.getenv("SDMS_TEST_MYSQL") == "1":
            root.cursor().execute(f"DROP DATABASE {name}")
            root.close()


@pytest.fixture(scope="module")
def password_hash():
    return security.hash_password(PASSWORD)


@pytest.fixture
def api(database, password_hash):
    tokens = {}
    with repo.transaction() as db:
        for role in ("ADMIN", "STAFF", "STUDENT"):
            db.insert("roles", {"code": role, "name": role})
        for i, role in enumerate((1, 2, 3, 3), 1):
            uid = db.insert(
                "users",
                {
                    "role_id": role,
                    "email": f"u{i}@demo.test",
                    "password_hash": password_hash,
                    "full_name": "Test",
                },
            )
            tokens[i] = security.issue(db.account("u.id", uid))["access_token"]
            if role == 3:
                db.insert(
                    "students",
                    {"user_id": uid, "gender": "MALE", "student_code": str(i)},
                )
        db.insert("buildings", {"code": "B", "name": "Block"})
        db.insert(
            "room_types",
            {"name": "Single", "default_capacity": 1, "default_monthly_price": 100},
        )
        db.insert(
            "rooms",
            {
                "building_id": 1,
                "room_type_id": 1,
                "room_number": "1",
                "floor": 1,
                "capacity": 1,
                "monthly_price": 100,
            },
        )

        db.insert("beds", {"room_id": 1, "bed_number": "A"})

    def call(who, path, status=200, method="GET", data=None, **kwargs):
        event = {
            "httpMethod": method,
            "pathParameters": {"proxy": path},
            "headers": {"authorization": "Bearer " + tokens.get(who, who)},
            "body": json.dumps(data or {}),
        }
        result = lambda_handler({**event, **kwargs}, None)
        assert result["statusCode"] == status, (path, result["body"])
        return json.loads(result["body"])

    return call


def test_bootstrap(database):
    with repo.transaction() as db:
        db.insert("roles", {"code": "ADMIN", "name": "Admin"})
        bootstrap(db, "admin@example.org", PASSWORD)
        with pytest.raises(security.ApiError):
            bootstrap(db, "another@example.org", PASSWORD)


def test_auth(api):
    login = {"email": "u3@demo.test", "password": PASSWORD}
    api("", "auth/login", 401, "POST", {**login, "password": "wrong"})
    token = api("", "auth/login", 200, "POST", login)["access_token"]
    assert api(token, "auth/me")["role"] == "STUDENT"
    api(
        token,
        "auth/change-password",
        403,
        "POST",
        {"current_password": "bad", "new_password": PASSWORD + "2"},
    )
    api(
        token,
        "auth/change-password",
        200,
        "POST",
        {"current_password": PASSWORD, "new_password": PASSWORD + "2"},
    )
    api(token, "auth/me", 401)
    api("", "auth/login", 401, "POST", login)
    api("", "auth/login", 200, "POST", {**login, "password": PASSWORD + "2"})


def test_bad_tokens(api):
    api("", "students", 401, headers={})
    api("broken", "students", 401)
    claims = {
        "sub": "1",
        "ver": 0,
        "exp": 1,
        "iat": 0,
        "iss": "sdms",
        "aud": "sdms-api",
    }
    api(jwt.encode(claims, security.secret(), algorithm="HS256"), "users", 401)
    claims["exp"] = 4102444800
    api(jwt.encode(claims, b"x" * 32, algorithm="HS256"), "users", 401)
    api(jwt.encode(claims, security.secret() * 2, algorithm="HS512"), "users", 401)


def test_users_and_students(api):
    data = {
        "email": "new@example.org",
        "password": PASSWORD,
        "full_name": "Lan",
        "role": "STUDENT",
    }
    api(2, "users", 403, "POST", data)
    user = api(1, "users", 201, "POST", data)
    assert "password_hash" not in user and "token_version" not in user
    api(1, "users", 409, "POST", data)
    api(1, "users/1", 403, "PATCH", {"status": "LOCKED"})
    api(1, "users/2", 200, "PATCH", {"role": "ADMIN"})
    api(2, "students", 401)
    api(1, "users/3", 409, "PATCH", {"role": "STAFF"})
    api(1, "users/4", 200, "PATCH", {"status": "LOCKED"})
    api(4, "auth/me", 401)
    api(1, "users/4", 200, "PATCH", {"status": "ACTIVE"})
    api(4, "students", 401)
    student = {"user_id": user["id"], "student_code": "SV1", "gender": "FEMALE"}
    api(1, "students", 409, "POST", {**student, "user_id": 1})
    created = api(1, "students", 201, "POST", student)
    api(1, "students", 409, "POST", student)
    api(1, "students/" + str(created["id"]), 200, "PATCH", {"faculty": "IT"})
    assert len(api(3, "students")) == 1
    api(3, "students/2", 404)


@pytest.mark.parametrize("resource", ["users", "students", "contracts", "invoices"])
def test_student_cannot_write(api, resource):
    api(3, resource, 403, "POST", {"status": "ACTIVE"})
    api(3, resource + "/1", 403, "PATCH", {"status": "ACTIVE"})


def test_registration(api):
    api(3, "registrations", 400, "POST", {**STAY, "student_id": 2})
    api(3, "registrations", 400, "POST", {**STAY, "requested_end": "2025-12-01"})
    api(3, "registrations", 201, "POST", STAY)
    api(3, "registrations", 409, "POST", STAY)
    api(4, "registrations/1", 404, "PATCH", {"status": "CANCELLED"})
    api(3, "registrations/1", 403, "PATCH", {"status": "APPROVED"})
    api(3, "registrations/1", 200, "PATCH", {"status": "CANCELLED"})
    reg = api(3, "registrations", 201, "POST", STAY)
    path = "registrations/" + str(reg["id"])
    api(2, path, 400, "PATCH", {"status": "REJECTED"})
    api(
        2,
        path,
        200,
        "PATCH",
        {"status": "REJECTED", "rejection_reason": "Missing documents"},
    )
    api(2, path, 409, "PATCH", {"status": "APPROVED"})


def test_capacity_rollback_and_release(api):
    api(3, "registrations", 201, "POST", STAY)
    api(4, "registrations", 201, "POST", STAY)
    api(2, "registrations/1", 200, "PATCH", {"status": "APPROVED"})
    api(2, "registrations/2", 409, "PATCH", {"status": "APPROVED"})
    assert api(4, "registrations/2")["status"] == "PENDING"
    api(2, "contracts/1", 409, "PATCH", {"status": "COMPLETED"})
    api(2, "contracts/1", 200, "PATCH", {"status": "CANCELLED"})
    api(2, "registrations/2", 200, "PATCH", {"status": "APPROVED"})
    contracts = api(4, "contracts")
    assert len(contracts) == 1 and contracts[0]["bed_id"] == 1


def test_invoice_uses_allocated_fees(api):
    api(3, "registrations", 201, "POST", STAY)
    api(2, "registrations/1", 200, "PATCH", {"status": "APPROVED"})
    api(2, "contracts/1", 200, "PATCH", {"status": "ACTIVE"})
    month = "2026-05-01"
    with repo.transaction() as db:
        for kind, price in (("WATER", 12), ("ELECTRICITY", 30)):
            rate = db.insert("utility_rates", dict(utility_type=kind, effective_from=month,
                                                   unit_price=price))
            reading = db.insert("utility_readings", dict(
                room_id=1, billing_month=month, utility_type=kind, rate_id=rate,
                unit_price=price, previous_reading=0, current_reading=2, recorded_by=2))
            db.insert("utility_allocations", dict(reading_id=reading, room_id=1,
                                                  contract_id=1, amount=2 * price))
    payload = dict(contract_id=1, billing_month=month, due_date="2026-05-15")
    api(2, "invoices", 409, "POST", {**payload, "water_fee": 1})
    invoice = api(2, "invoices", 201, "POST", payload)
    assert invoice["water_fee"] == 24 and invoice["electricity_fee"] == 60
    assert invoice["total_amount"] == 184
    api(2, "invoices/1", 409, "PATCH", {"electricity_fee": 0})
    assert api(2, "invoices/1", 200, "PATCH", {"other_fee": 1})["total_amount"] == 185
    other = dict(contract_id=1, billing_month="2026-06-01", due_date="2026-06-15")
    assert api(2, "invoices", 201, "POST", other)["total_amount"] == 100


def test_invoice_lifecycle(api):
    api(3, "registrations", 201, "POST", STAY)
    api(2, "contracts", 409, "POST", {"registration_id": 1})
    api(2, "registrations/1", 200, "PATCH", {"status": "APPROVED"})
    invoice = {
        "contract_id": 1,
        "billing_month": "2026-05-01",
        "due_date": "2026-05-10",
        "water_fee": 10,
    }
    api(2, "invoices", 409, "POST", invoice)
    assert api(2, "contracts/1", 200, "PATCH", {"status": "ACTIVE"})["check_in_at"]
    for change in (
        {"water_fee": -1},
        {"room_fee": 1.5},
        {"billing_month": "2026-05-02"},
        {"due_date": "2026-04-30"},
    ):
        api(2, "invoices", 400, "POST", {**invoice, **change})
    assert api(2, "invoices", 201, "POST", invoice)["total_amount"] == 110
    api(2, "invoices", 409, "POST", invoice)
    assert api(2, "invoices/1", 200, "PATCH", {"other_fee": 5})["total_amount"] == 115
    for resource in ("registrations", "contracts", "invoices"):
        assert api(4, resource) == []
        api(4, resource + "/1", 404)
        api(3, resource + "/1")
    api(2, "invoices/1", 400, "PATCH", {"status": "PAID"})
    api(2, "invoices/1", 200, "PATCH", {"status": "CANCELLED"})
    api(2, "invoices/1", 409, "PATCH", {"room_fee": 20})
    assert api(2, "contracts/1", 200, "PATCH", {"status": "COMPLETED"})["check_out_at"]


def test_bad_requests(api):
    api(1, "users", 400, "POST", body="{")
    api(1, "users", 400, "POST", body="[]")
    api(1, "users", 400, queryStringParameters={"limit": "0"})
    api(1, "users/1", 405, "DELETE")
    api(2, "absent", 404)
    api(2, "students/987", 404)


@pytest.mark.parametrize(
    "table,changes",
    [
        ("rooms", {"gender_policy": "FEMALE"}),
        ("rooms", {"status": "MAINTENANCE"}),
        ("beds", {"status": "MAINTENANCE"}),
        ("buildings", {"status": "INACTIVE"}),
    ],
)
def test_room_policy(api, table, changes):
    with repo.transaction() as db:
        db.update(table, 1, changes)
    api(3, "registrations", 409, "POST", STAY)


def test_pending_payment_blocks_edits(api):
    api(3, "registrations", 201, "POST", STAY)
    api(2, "registrations/1", 200, "PATCH", {"status": "APPROVED"})
    api(2, "contracts/1", 200, "PATCH", {"status": "ACTIVE"})
    api(
        1,
        "invoices",
        201,
        "POST",
        {"contract_id": 1, "billing_month": "2026-01-01", "due_date": "2026-01-05"},
    )
    with repo.transaction() as db:
        db.insert(
            "payments",
            {
                "invoice_id": 1,
                "transaction_code": "TX1",
                "idempotency_key": "KEY1",
                "amount": 100,
            },
        )
    api(2, "invoices/1", 409, "PATCH", {"status": "CANCELLED"})
    api(2, "invoices/1", 409, "PATCH", {"room_fee": 50})


@pytest.mark.skipif(
    os.getenv("SDMS_TEST_MYSQL") != "1", reason="Requires MySQL row locks"
)
def test_concurrent_approval(api):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Barrier

    api(3, "registrations", 201, "POST", STAY)
    api(4, "registrations", 201, "POST", STAY)
    barrier = Barrier(2)

    def approve(identifier):
        barrier.wait(timeout=10)
        return lambda_handler(
            {
                "httpMethod": "PATCH",
                "pathParameters": {"proxy": f"registrations/{identifier}"},
                "headers": {"Authorization": "Bearer " + token},
                "body": json.dumps({"status": "APPROVED"}),
            },
            None,
        )["statusCode"]

    token = api(
        "", "auth/login", 200, "POST", {"email": "u2@demo.test", "password": PASSWORD}
    )["access_token"]
    with ThreadPoolExecutor(max_workers=2) as pool:
        assert sorted(pool.map(approve, [1, 2])) == [200, 409]
    assert len(api(2, "contracts")) == 1
    assert sorted(row["status"] for row in api(2, "registrations")) == [
        "APPROVED",
        "PENDING",
    ]


def test_portal_identity_and_permissions(api):
    api("", "dashboard", 401)
    api(3, "dashboard", 403)
    api(3, "student-accounts", 403)
    api(2, "users", 403)
    for key in ("id", "role", "status", "email", "password"):
        api(3, "auth/me", 400, "PATCH", {key: "ADMIN"})
    changed = api(3, "auth/me", 200, "PATCH", {"full_name": "An", "phone": "0123456789"})
    assert changed["role"] == "STUDENT" and "password_hash" not in changed
    assert api(3, "auth/me")["full_name"] == "An"
    assert api(4, "auth/me")["full_name"] == "Test"
    with repo.transaction() as db:
        db.insert("notifications", dict(recipient_id=3, type="GENERAL", title="Test", message="Private"))
    assert api(3, "notifications")[0]["message"] == "Private"
    assert api(4, "notifications") == []
    assert api(2, "student-accounts") == []
    account = api(1, "users", 201, "POST", dict(email="new@demo.test", password=PASSWORD,
                                               full_name="New student", role="STUDENT"))
    assert api(2, "student-accounts")[0]["id"] == account["id"]
    api(2, "students", 201, "POST", dict(student_code="NEW", user_id=account["id"], gender="MALE"))
    assert api(1, "student-accounts") == []


def test_dashboard_and_student_room(api):
    api(1, "dashboard", 400, queryStringParameters={"year": "x"})
    stats = api(2, "dashboard")
    assert stats["rooms"]["available"] == 1 and sum(stats["arrivals"]) == 0
    api(3, "registrations", 201, "POST", STAY)
    api(2, "registrations/1", 200, "PATCH", {"status": "APPROVED"})
    assert api(3, "students")[0]["contract_status"] == "RESERVED"
    assert api(1, "dashboard")["rooms"]["available"] == 0
    api(2, "contracts/1", 200, "PATCH", {"status": "ACTIVE"})
    stats = api(1, "dashboard")
    assert stats["rooms"]["occupied"] == 1 and sum(stats["arrivals"]) == 1
    student = api(3, "students")[0]
    assert student["building_code"] == "B" and student["room_number"] == "1"
    assert api(4, "students")[0]["room_number"] is None
