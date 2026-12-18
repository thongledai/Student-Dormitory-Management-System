import json
import os
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch
from uuid import uuid4

import pytest

from backend.config.database import get_connection
from backend.handlers.facilities import lambda_handler
from backend.services.errors import ValidationError
from backend.services.facility_fields import validate
from backend.services.utility_service import parse_shares

pytestmark = pytest.mark.usefixtures("admin_actor")


def request(method, resource, key=None, data=None, query=None, expected=200):
    route = "/" + resource
    if key is not None:
        route += "/{id}"
    if resource == "allocations":
        route = "/utility-readings/{id}/allocations"
    event = {"httpMethod": method, "resource": route,
             "pathParameters": {"id": str(key)} if key is not None else None,
             "queryStringParameters": query,
             "body": json.dumps(data) if data is not None else None}
    response = lambda_handler(event, None)
    assert response["statusCode"] == expected, response
    return json.loads(response["body"]) if response["body"] else None


@pytest.mark.parametrize("resource,field,value", [
    ("rooms", "capacity", 0), ("rooms", "floor", True), ("rooms", "monthly_price", -1),
    ("room-types", "name", "  "), ("beds", "bed_number", "x" * 21),
    ("beds", "occupancy", "FREE"), ("beds", "status", "OCCUPIED"),
    ("utility-readings", "billing_month", "2027-02-02"),
    ("utility-readings", "billing_month", "2027-13-01"),
    ("utility-readings", "current_reading", "0.0001"),
    ("utility-rates", "unit_price", "NaN"), ("utility-rates", "unit_price", "1.333"),
    ("maintenance-requests", "priority", "INVALID"),
    ("maintenance-requests", "resolved_at", "2027-01-01"),
])
def test_bad_fields(resource, field, value):
    request("PATCH", resource, 1, {field: value}, expected=400)


def test_invalid_routes_and_filters():
    request("GET", "users", expected=404)
    request("GET", "beds", -1, expected=400)
    request("POST", "rooms", 1, expected=405)
    request("PATCH", "allocations", 1, expected=405)
    request("GET", "rooms", query={"building_id": "1 OR 1"}, expected=400)
    request("GET", "beds", query={"unrecognized": "1"}, expected=400)
    request("POST", "rooms", data={"capacity": 5}, expected=400)
    request("PATCH", "rooms", 1, {}, expected=400)
    request("POST", "beds", data=[], expected=400)


def test_put_defaults_and_patch():
    data = {"bed_number": " B1 ", "room_id": 1}
    assert validate("beds", data) == {"room_id": 1, "bed_number": "B1", "status": "ACTIVE"}
    assert validate("beds", data, partial=True) == {"room_id": 1, "bed_number": "B1"}


@pytest.mark.parametrize("shares", [
    [], {}, [{"contract_id": 1}], [{"contract_id": 1, "amount": -1}],
    [{"contract_id": 1, "amount": 5}] * 2,
])
def test_invalid_shares(shares):
    with pytest.raises(ValidationError):
        parse_shares(shares)


def test_transaction_rollback():
    with patch("backend.repositories.facility_repository.get_connection") as connect:
        connection = connect.return_value
        cursor = connection.cursor.return_value.__enter__.return_value
        cursor.fetchone.side_effect = [{"id": 1, "capacity": 1}, {"n": 1}]
        request("POST", "beds", data={"room_id": 1, "bed_number": "x"}, expected=409)
        connection.rollback.assert_called_once()
        connection.commit.assert_not_called()
        connection.close.assert_called_once()


@pytest.fixture
def seeded_mysql():
    """Opt in only on an isolated, seeded MySQL test schema. Undo each scenario."""
    if os.getenv("RUN_SEEDED_MYSQL_TESTS") != "1":
        pytest.skip("Requires a test schema with database/seed.sql")
    connection = get_connection()
    try:
        with patch("backend.repositories.facility_repository.get_connection", return_value=connection), \
                patch.object(connection, "commit"), patch.object(connection, "rollback"), \
                patch.object(connection, "close"):
            yield connection
    finally:
        connection.rollback()
        connection.close()


@pytest.mark.parametrize("query", [
    {"available": "yes"}, {"limit": "0"}, {"limit": "101"}, {"offset": "1"},
    {"limit": "10", "offset": "-1"}, {"room_number": " "},
])
def test_room_filters_reject_invalid_values(query):
    request("GET", "rooms", query=query, expected=400)


def test_summary_is_read_only_and_unpaged():
    request("POST", "rooms/summary", data={}, expected=405)
    request("GET", "rooms/summary", query={"limit": "1"}, expected=400)


def test_room_summary_and_search(seeded_mysql):
    assert request("GET", "rooms/summary") == {
        "total_rooms": 5, "active_rooms": 4, "maintenance_rooms": 1, "inactive_rooms": 0,
        "available_rooms": 3, "capacity": 22, "occupied": 5, "reserved": 1,
        "available_for_registration": 10,
    }
    query = {"building_id": "1", "available": "true"}
    assert request("GET", "rooms/summary", query=query)["available_for_registration"] == 5
    rooms = request("GET", "rooms", query={**query, "limit": "1", "offset": "1"})
    assert [room["id"] for room in rooms] == [3]
    assert rooms[0]["building_code"] == "A" and rooms[0]["room_type_name"]
    full = request("GET", "rooms", query={"available": "false"})
    assert [room["id"] for room in full] == [1, 5]
    match = request("GET", "rooms", query={"room_number": "101"})
    assert [room["id"] for room in match] == [1, 4]
    assert not any(request("GET", "rooms/summary", query={"floor": "99"}).values())


def test_room_defaults_and_status(seeded_mysql):
    data = {"building_id": 1, "room_type_id": 1, "floor": 1, "room_number": "104"}
    row = request("POST", "rooms", data=data, expected=201)
    assert row["capacity"] == 4 and row["monthly_price"] == "500000"
    request("POST", "rooms", data=data, expected=409)
    request("POST", "rooms", data={**data, "room_type_id": 99999}, expected=400)
    updated = request("PATCH", "rooms", row["id"], {"room_type_id": 2})
    assert updated["capacity"] == 4 and updated["monthly_price"] == "500000"
    replaced = request("PUT", "rooms", row["id"], {**data, "room_type_id": 2, "monthly_price": 0})
    assert replaced["capacity"] == 6 and replaced["monthly_price"] == "0"
    blocked = request("PATCH", "rooms", 2, {"status": "MAINTENANCE"})
    assert blocked["free_slots"] == 3 and blocked["available_for_registration"] == 0
    assert request("GET", "rooms/summary")["available_for_registration"] == 7


def test_room_and_bed_crud(seeded_mysql):
    kind = request("POST", "room-types", data={
        "name": "API test", "default_capacity": 1, "default_monthly_price": 0}, expected=201)
    room = request("POST", "rooms", data={
        "building_id": 1, "room_type_id": kind["id"], "floor": 1, "room_number": "TEST",
        "monthly_price": 500000, "capacity": 1}, expected=201)
    key = room["id"]
    assert room["available_for_registration"] == 0
    bed = request("POST", "beds", data={"room_id": key, "bed_number": "A"}, expected=201)
    assert request("GET", "rooms", key)["available_for_registration"] == 1
    assert request("GET", "beds", query={"room_id": str(key)}) == [bed]
    request("POST", "beds", data={"room_id": key, "bed_number": "B"}, expected=409)
    request("PATCH", "rooms", 1, {"capacity": 1}, expected=409)
    request("PATCH", "beds", 1, {"status": "MAINTENANCE"}, expected=409)
    request("DELETE", "rooms", key, expected=409)
    request("PUT", "beds", bed["id"], {"room_id": key, "bed_number": "B", "status": "INACTIVE"})
    assert request("GET", "rooms", key)["available_for_registration"] == 0
    request("DELETE", "beds", bed["id"], expected=204)
    request("DELETE", "rooms", key, expected=204)
    request("DELETE", "room-types", kind["id"], expected=204)
    request("GET", "rooms", key, expected=404)


def test_meter_and_allocation(seeded_mysql):
    rate = request("POST", "utility-rates", data={
        "utility_type": "WATER", "effective_from": "2027-01-01", "unit_price": "12000.50"}, expected=201)
    data = dict(room_id=1, utility_type="WATER", billing_month="2027-01-01",
                previous_reading=104, current_reading=106, recorded_by=2)
    request("POST", "utility-readings", data={**data, "previous_reading": 103}, expected=409)
    request("POST", "utility-readings", data={**data, "current_reading": 103}, expected=400)
    row = request("POST", "utility-readings", data=data, expected=201)
    key = row["id"]
    assert row["rate_id"] == rate["id"] and row["total_amount"] == "24001"
    request("POST", "utility-readings", data=data, expected=409)
    request("DELETE", "utility-rates", rate["id"], expected=409)
    request("PUT", "allocations", key, [{"contract_id": 1, "amount": 100}], expected=400)
    request("PUT", "allocations", key, [{"contract_id": 3, "amount": 24001}], expected=400)
    shares = [{"contract_id": 1, "amount": 12000}, {"contract_id": 2, "amount": 12001}]
    result = request("PUT", "allocations", key, shares)
    assert len(result) == 2 and request("GET", "allocations", key) == result
    request("PATCH", "utility-readings", key, {"current_reading": 107}, expected=409)
    request("PUT", "allocations", 1, [{"contract_id": 1, "amount": 100000}], expected=409)


def test_reallocate_updates_unpaid_invoices_atomically(seeded_mysql):
    with seeded_mysql.cursor() as cursor:
        cursor.execute("UPDATE invoices SET status='UNPAID' WHERE id IN (1,2)")
        cursor.execute("UPDATE payments SET status='FAILED' WHERE invoice_id=1")
        cursor.execute("UPDATE payments SET status='PENDING' WHERE invoice_id=2")
        split = [{"contract_id": 1, "amount": 60000}, {"contract_id": 2, "amount": 40000}]
        request("PUT", "allocations", 1, split, expected=409)
        cursor.execute("UPDATE payments SET status='FAILED' WHERE invoice_id=2")
        for _ in range(2):
            request("PUT", "allocations", 1, split)
        cursor.execute("SELECT total_amount,water_fee FROM invoices WHERE id IN (1,2) ORDER BY id")
        assert [(r["total_amount"], r["water_fee"]) for r in cursor.fetchall()] == [
            (580000, 20000), (560000, 20000)]


def test_maintenance_lifecycle(seeded_mysql):
    data = dict(building_id=1, reported_by=2, category="WATER", title="Leak", description="Pipe")
    request("POST", "maintenance-requests", data={**data, "room_id": 4}, expected=400)
    request("POST", "maintenance-requests", data={**data, "bed_id": 1}, expected=400)
    row = request("POST", "maintenance-requests", data=data, expected=201)
    key = row["id"]
    request("PATCH", "maintenance-requests", key, {"assigned_to": 3}, expected=400)
    request("PATCH", "maintenance-requests", key, {"assigned_to": 2, "status": "IN_PROGRESS"})
    result = request("PATCH", "maintenance-requests", key, {"status": "RESOLVED", "repair_cost": 50000})
    assert result["resolved_at"] and result["repair_cost"] == "50000"
    request("PATCH", "maintenance-requests", key, {"status": "CLOSED"})
    request("PATCH", "maintenance-requests", key, {"status": "OPEN"}, expected=409)
    request("DELETE", "maintenance-requests", key, expected=204)


@pytest.mark.skipif(os.getenv("RUN_SEEDED_MYSQL_TESTS") != "1", reason="Requires seeded test DB")
def test_two_clients_creating_last_bed():
    room = request("POST", "rooms", data={
        "building_id": 1, "room_type_id": 1, "floor": 1, "room_number": uuid4().hex[:20],
        "monthly_price": 0, "capacity": 1}, expected=201)
    key = room["id"]
    barrier = Barrier(2)

    def create(number):
        event = {"resource": "/beds", "httpMethod": "POST",
                 "body": json.dumps({"room_id": key, "bed_number": number})}
        barrier.wait(timeout=5)
        return lambda_handler(event, None)["statusCode"]

    try:
        with ThreadPoolExecutor(max_workers=2) as pool:
            assert sorted(pool.map(create, ("A", "B"))) == [201, 409]
        assert request("GET", "rooms", key)["available_for_registration"] == 1
    finally:
        for bed in request("GET", "beds", query={"room_id": str(key)}):
            request("DELETE", "beds", bed["id"], expected=204)
        request("DELETE", "rooms", key, expected=204)
