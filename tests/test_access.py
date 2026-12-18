import json
import os
from unittest.mock import patch

import pytest

from backend.handlers import building, facilities, health, management
from backend.services.security import issue
from backend.config.database import get_connection


@pytest.mark.parametrize("handler", [building, facilities, health, management])
def test_preflight_and_unauthorized(handler, monkeypatch):
    monkeypatch.setenv("CORS_ORIGIN", "https://portal.example")
    event = {"headers": {"Origin": "https://untrusted.example"}}
    for method, code in (("OPTIONS", 204), ("GET", 401)):
        result = handler.lambda_handler(dict(event, httpMethod=method), None)
        assert result["statusCode"] == code
        assert result["headers"]["Access-Control-Allow-Origin"] == "https://portal.example"
        assert "Authorization" in result["headers"]["Access-Control-Allow-Headers"]


@pytest.mark.parametrize("role,method,path,code", [
    ("STUDENT", "GET", "/rooms", 200),
    ("STUDENT", "POST", "/rooms", 403),
    ("STUDENT", "GET", "/utility-readings", 403),
    ("STUDENT", "GET", "/maintenance-requests", 200),
    ("STAFF", "DELETE", "/rooms/{id}", 403),
    ("ADMIN", "DELETE", "/rooms/{id}", 204),
])
def test_facility_roles(monkeypatch, role, method, path, code):
    monkeypatch.setenv("JWT_SECRET", "ab" * 32)
    actor = dict(id=3, status="ACTIVE", role=role, token_version=1)
    token = issue(actor)["access_token"]
    event = dict(httpMethod=method, resource=path, headers={"Authorization": "Bearer " + token})
    if "{id}" in path:
        event["pathParameters"] = {"id": "1"}
    with patch("backend.handlers.access.transaction") as auth, \
            patch("backend.services.facility_service.transaction") as operations:
        auth.return_value.__enter__.return_value.account.return_value = actor
        db = operations.return_value.__enter__.return_value
        db.rooms.return_value = db.read.return_value = []
        assert facilities.lambda_handler(event, None)["statusCode"] == code
        if code == 403:
            operations.assert_not_called()
        if path == "/maintenance-requests":
            db.read.assert_called_once_with("maintenance_requests", {"reported_by": 3})
        actor["token_version"] += 1
        assert facilities.lambda_handler(event, None)["statusCode"] == 401


@pytest.mark.skipif(os.getenv("RUN_SEEDED_MYSQL_TESTS") != "1", reason="Requires seeded test DB")
def test_report_ownership(monkeypatch):
    monkeypatch.setenv("JWT_SECRET", "ab" * 32)
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("UPDATE users SET status='ACTIVE' WHERE id IN (3,4)")
        with patch("backend.repositories.management_repository.get_connection", return_value=conn), \
                patch("backend.repositories.facility_repository.get_connection", return_value=conn), \
                patch.object(conn, "commit"), patch.object(conn, "rollback"), patch.object(conn, "close"):
            def call(uid, method, data=None, key=None):
                token = issue(dict(id=uid, token_version=0))["access_token"]
                return facilities.lambda_handler({
                    "resource": "/maintenance-requests" + ("/{id}" if key else ""),
                    "pathParameters": {"id": str(key)} if key else {},
                    "httpMethod": method, "headers": {"Authorization": "Bearer " + token},
                    "body": json.dumps(data),
                }, None)
            data = dict(building_id=1, room_id=1, category="WATER", title="Leak", description="Pipe")
            assert call(3, "POST", dict(data, room_id=2))["statusCode"] == 400
            assert call(3, "POST", dict(data, assigned_to=2))["statusCode"] == 400
            result = call(3, "POST", data)
            assert result["statusCode"] == 201
            row = json.loads(result["body"])
            assert row["reported_by"] == 3
            assert call(4, "GET", key=row["id"])["statusCode"] == 404
            assert call(3, "GET", key=row["id"])["statusCode"] == 200
    finally:
        conn.rollback()
        conn.close()
