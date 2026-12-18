import pytest
import json

from unittest.mock import patch
from backend.handlers.health import lambda_handler

pytestmark = pytest.mark.usefixtures("admin_actor")


def test_health_success():
    with patch(
        "backend.handlers.health.check_connection",
        return_value=True
    ):
        response = lambda_handler({}, None)
        body = json.loads(response["body"])

        assert response["statusCode"] == 200
        assert body["status"] == "UP"
        assert body["database"] == "CONNECTED"


def test_health_failure():
    with patch(
        "backend.handlers.health.check_connection",
        return_value=False
    ):
        response = lambda_handler({}, None)
        body = json.loads(response["body"])

        assert response["statusCode"] == 503
        assert body["status"] == "DOWN"
        assert body["database"] == "DISCONNECTED"
