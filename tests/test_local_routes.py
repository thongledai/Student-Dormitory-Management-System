"""The Vite proxy forwards real paths. Keep the local adapter in sync with SAM."""

import re
from pathlib import Path

import pytest

from backend import local_server

TEMPLATE = (Path(__file__).parents[1] / "infra" / "template.yaml").read_text(encoding="utf-8")
ENDPOINTS = re.findall(r"Path: (/\S+)\s+Method: (GET|POST|PATCH|PUT|DELETE)\b", TEMPLATE)


@pytest.mark.parametrize(("resource", "method"), ENDPOINTS)
def test_local_sam_route(resource, method, monkeypatch):
    path = resource.replace("{id}", "23")
    if path == "/health":
        handler = local_server.health
    elif path.startswith("/buildings"):
        handler = local_server.building
    else:
        handler = local_server.facilities
    monkeypatch.setattr(handler, "lambda_handler", lambda event, context: event)
    event = local_server.dispatch_local(path, {"httpMethod": method, "body": "payload"})
    assert event["httpMethod"] == method
    assert event["body"] == "payload"
    if path != "/health":
        assert event["resource"] == resource
        assert event["pathParameters"] == ({"id": "23"} if "{id}" in resource else {})


def test_management_proxy(monkeypatch):
    monkeypatch.setattr(local_server.management, "lambda_handler", lambda event, context: event)
    event = local_server.dispatch_local("/api/auth/me", {"httpMethod": "PATCH"})
    assert event["pathParameters"] == {"proxy": "auth/me"}


@pytest.mark.parametrize("path", [
    "/api/students", "/health", "/buildings", "/rooms/summary", "/utility-readings/7/allocations",
])
def test_local_routes_require_authentication(path):
    assert local_server.dispatch_local(path, {"httpMethod": "GET"})["statusCode"] == 401


@pytest.mark.parametrize("path", ["/users", "/rooms/1/other", "/beds/abc", "/unknown"])
def test_unmapped_paths_are_rejected(path):
    assert local_server.dispatch_local(path, {"httpMethod": "GET"}) is None


def test_preflight_allows_payment_key():
    result = local_server.dispatch_local("/api/payments", {"httpMethod": "OPTIONS"})
    assert result["statusCode"] == 204
    assert "Idempotency-Key" in result["headers"]["Access-Control-Allow-Headers"]
