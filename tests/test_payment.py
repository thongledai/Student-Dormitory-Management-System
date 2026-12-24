"""Payment API tests sharing the isolated management database fixture."""

import json
import os
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest

from backend.handlers.management import lambda_handler
from backend.repositories import management_repository as repo
from backend.services import security
from test_management import STAY, api, database, password_hash  # noqa: F401


@pytest.fixture
def billing(api):
    api(3, "registrations", 201, "POST", STAY)
    api(2, "registrations/1", 200, "PATCH", {"status": "APPROVED"})
    api(2, "contracts/1", 200, "PATCH", {"status": "ACTIVE"})
    for month in ("05", "06"):
        api(
            2, "invoices", 201, "POST",
            {"contract_id": 1, "billing_month": f"2026-{month}-01",
             "due_date": f"2026-{month}-15", "water_fee": 10},
        )
    with repo.transaction() as db:
        return {
            uid: security.issue(db.account("u.id", uid))["access_token"]
            for uid in (1, 2, 3, 4)
        }


def post(tokens, key="payment-test-1", invoice_id=1, who=3, payload=None):
    headers = {}
    if who is not None:
        headers["Authorization"] = "Bearer " + tokens[who]
    if key is not None:
        headers["Idempotency-Key"] = key
    result = lambda_handler(
        {
            "httpMethod": "POST",
            "pathParameters": {"proxy": "payments"},
            "headers": headers,
            "body": json.dumps({"invoice_id": invoice_id} if payload is None else payload),
        },
        None,
    )
    return result["statusCode"], json.loads(result["body"])


def assert_one_success(api):
    with repo.transaction() as db:
        count = db.one(
            "SELECT COUNT(*) AS n FROM payments WHERE invoice_id=%s AND status='SUCCESS'",
            1,
        )["n"]
        assert count == 1
    assert api(3, "invoices/1")["status"] == "PAID"


def test_payment_replay(api, billing):
    status, first = post(billing)
    assert status == 201
    assert first["invoice_id"] == 1 and first["amount"] == 110
    assert first["status"] == "SUCCESS" and first["method"] == "SIMULATED"
    assert first["paid_at"] and first["transaction_code"]
    assert "idempotency_key" not in first
    assert post(billing) == (200, first)
    assert post(billing, key="new-key")[0] == 409
    assert post(billing, invoice_id=2)[0] == 409
    assert api(3, f"payments/{first['id']}") == first
    assert api(3, "payments") == [first]
    assert api(2, "payments") == [first]
    assert api(1, "payments") == [first]
    assert api(4, "payments") == []
    api(4, f"payments/{first['id']}", 404)
    assert_one_success(api)


def test_payment_validation_and_permissions(api, billing):
    for key in (None, "", "bad key", "k" * 65):
        assert post(billing, key=key)[0] == 400
    for data in ({}, {"invoice_id": True}, {"invoice_id": -1},
                 {"invoice_id": 1, "amount": 1}, {"invoice_id": "1"}):
        assert post(billing, payload=data)[0] == 400
    assert post(billing, who=None)[0] == 401
    assert post(billing, who=2)[0] == 403
    assert post(billing, who=4)[0] == 404
    assert post(billing, invoice_id=999)[0] == 404
    api(3, "payments/1", 405, "PATCH", {"status": "SUCCESS"})
    assert api(3, "payments") == []
    assert api(3, "invoices/1")["status"] == "UNPAID"


def test_payment_cancelled(api, billing):
    api(2, "invoices/1", 200, "PATCH", {"status": "CANCELLED"})
    assert post(billing)[0] == 409
    assert api(3, "payments") == []


def test_failed_and_pending_payment(api, billing):
    with repo.transaction() as db:
        for invoice_id, status in ((1, "FAILED"), (2, "PENDING")):
            db.insert("payments", {
                "invoice_id": invoice_id, "transaction_code": f"TX-{status}",
                "idempotency_key": f"key-{status}", "amount": 110, "status": status,
            })
    status, previous = post(billing, key="key-FAILED")
    assert status == 200 and previous["status"] == "FAILED"
    assert post(billing, key="fresh-key")[0] == 201
    status, previous = post(billing, key="key-PENDING", invoice_id=2)
    assert status == 200 and previous["status"] == "PENDING"
    assert post(billing, key="fresh-pending", invoice_id=2)[0] == 409
    assert api(3, "invoices/2")["status"] == "UNPAID"
    assert_one_success(api)


def test_payment_rollback(api, billing, monkeypatch):
    update = repo.Repository.update

    def fail_update(self, table, identifier, fields):
        if table == "invoices" and fields == {"status": "PAID"}:
            raise RuntimeError("Injected failure after INSERT")
        return update(self, table, identifier, fields)

    with monkeypatch.context() as m:
        m.setattr(repo.Repository, "update", fail_update)
        assert post(billing)[0] == 500

    assert api(3, "payments") == []
    assert api(3, "invoices/1")["status"] == "UNPAID"
    assert post(billing)[0] == 201
    assert_one_success(api)


@pytest.mark.skipif(
    os.getenv("SDMS_TEST_MYSQL") != "1", reason="Requires MySQL row locks"
)
@pytest.mark.parametrize("same_key", [True, False])
def test_concurrent_payment(api, billing, same_key):
    barrier = Barrier(2)

    def send(key):
        barrier.wait(timeout=10)
        return post(billing, key=key)

    keys = ["shared-payment-key", "shared-payment-key" if same_key else "other-key"]
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(send, keys))
    assert sorted(code for code, _ in results) == ([200, 201] if same_key else [201, 409])
    if same_key:
        assert results[0][1] == results[1][1]
    assert len(api(3, "payments")) == 1
    assert_one_success(api)


@pytest.mark.skipif(
    os.getenv("SDMS_TEST_MYSQL") != "1", reason="Requires MySQL row locks"
)
def test_concurrent_key_collision(api, billing):
    barrier = Barrier(2)

    def send(invoice_id):
        barrier.wait(timeout=10)
        return post(billing, key="one-global-key", invoice_id=invoice_id)

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(send, (1, 2)))
    assert sorted(code for code, _ in results) == [201, 409]
    assert len(api(3, "payments")) == 1
    assert sorted(row["status"] for row in api(3, "invoices")) == ["PAID", "UNPAID"]


def test_payment_preflight():
    result = lambda_handler({"httpMethod": "OPTIONS"}, None)
    assert result["statusCode"] == 204
    assert "Idempotency-Key" in result["headers"]["Access-Control-Allow-Headers"]
