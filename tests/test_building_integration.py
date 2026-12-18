"""Opt-in integration test against the configured MySQL database."""
import json
import os
from uuid import uuid4

import pytest

from backend.handlers.building import lambda_handler
from backend.repositories.building_repository import BuildingRepository

pytestmark = pytest.mark.usefixtures("admin_actor")


@pytest.mark.skipif(os.getenv("RUN_MYSQL_INTEGRATION") != "1", reason="Set RUN_MYSQL_INTEGRATION=1 to use the configured MySQL database")
def test_building_api_with_mysql():
    code = "T" + uuid4().hex[:19]
    building_id = None

    def request(method, identifier=None, payload=None):
        event = {"httpMethod": method, "pathParameters": {"id": str(identifier)} if identifier else None}
        if payload is not None:
            event["body"] = json.dumps(payload)
        result = lambda_handler(event, None)
        return result["statusCode"], json.loads(result["body"]) if result["body"] else None

    try:
        status, created = request("POST", payload={"code": code, "name": "Integration test"})
        assert status == 201, created
        building_id = created["id"]
        assert request("GET", building_id) == (200, created)
        assert any(row["id"] == building_id for row in request("GET")[1])
        assert request("POST", payload={"code": code, "name": "Duplicate"})[0] == 409
        status, updated = request("PATCH", building_id, {"status": "INACTIVE", "address": "Test"})
        assert status == 200 and updated["status"] == "INACTIVE" and updated["address"] == "Test"
        assert request("DELETE", building_id)[0] == 204
        assert request("GET", building_id)[0] == 404
    finally:
        if building_id is not None:
            BuildingRepository().delete(building_id)
