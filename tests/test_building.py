import base64
import json
from unittest.mock import MagicMock, patch

import pytest
from pymysql import IntegrityError

from backend.handlers.building import lambda_handler
from backend.repositories.building_repository import BuildingRepository
from backend.services.building_service import BuildingService

pytestmark = pytest.mark.usefixtures("admin_actor")


class FakeRepository:
    def __init__(self):
        self.rows = {}
        self.next_id = 1

    def list(self):
        return list(self.rows.values())

    def get(self, building_id):
        return self.rows.get(building_id)

    def create(self, data):
        self._check_code(data.get("code"))
        building = {"id": self.next_id, **data}
        self.rows[self.next_id] = building
        self.next_id += 1
        return building

    def update(self, building_id, data):
        if building_id not in self.rows:
            return None
        self._check_code(data.get("code"), building_id)
        self.rows[building_id].update(data)
        return self.rows[building_id]

    def delete(self, building_id):
        return self.rows.pop(building_id, None) is not None

    def _check_code(self, code, exclude=None):
        if code is not None and any(row["code"].lower() == code.lower() and key != exclude
                                    for key, row in self.rows.items()):
            raise IntegrityError(1062, "Duplicate entry")


@pytest.fixture
def api():
    repository = FakeRepository()
    with patch("backend.handlers.building.BuildingService", return_value=BuildingService(repository)):
        def request(method, building_id=None, body=None, raw_body=None, **extra):
            event = {"httpMethod": method, "pathParameters": {"id": str(building_id)} if building_id is not None else None}
            if body is not None:
                event["body"] = json.dumps(body, ensure_ascii=False)
            if raw_body is not None:
                event["body"] = raw_body
            event.update(extra)
            response = lambda_handler(event, None)
            return response["statusCode"], json.loads(response["body"]) if response["body"] else None
        yield request


def test_building_api_crud(api):
    assert api("GET") == (200, [])
    status, created = api("POST", body={"code": " A1 ", "name": "Tòa A"})
    assert status == 201
    assert created == {"id": 1, "code": "A1", "name": "Tòa A", "address": None, "status": "ACTIVE"}
    assert api("GET", 1) == (200, created)
    assert api("GET") == (200, [created])
    status, updated = api("PATCH", 1, {"address": "Hà Nội", "status": "INACTIVE"})
    assert status == 200 and updated["address"] == "Hà Nội" and updated["code"] == "A1"
    status, updated = api("PUT", 1, {"code": "B", "name": "Tòa B"})
    assert status == 200 and updated["address"] is None and updated["status"] == "ACTIVE"
    assert api("DELETE", 1) == (204, None)
    assert api("GET", 1)[0] == 404
    assert api("DELETE", 1)[0] == 404
    assert api("PATCH", 1, {"name": "Missing"})[0] == 404


@pytest.mark.parametrize("body", [None, [], {}, {"code": "A"}, {"code": " ", "name": "N"},
                                  {"code": "A" * 21, "name": "N"}, {"code": "A", "name": 1},
                                  {"code": "A", "name": "N", "status": "WRONG"},
                                  {"code": "A", "name": "N", "id": 1}])
def test_invalid_creation(api, body):
    assert api("POST", body=body)[0] == 400


def test_bad_requests_and_conflicts(api):
    assert api("POST", body={"code": "A", "name": "A"})[0] == 201
    assert api("POST", body={"code": "a", "name": "Other"})[0] == 409
    assert api("POST", body={"code": "B", "name": "B"})[0] == 201
    assert api("PATCH", 2, {"code": "A"})[0] == 409
    assert api("PATCH", 1, {})[0] == 400
    assert api("PUT", 1, {"name": "Incomplete"})[0] == 400
    assert api("GET", "abc")[0] == 400
    assert api("GET", 0)[0] == 400
    assert api("GET", "9" * 100)[0] == 400
    assert api("POST", 1, {})[0] == 405
    assert api("POST")[0] == 400
    assert api("POST", raw_body="{")[0] == 400


def test_gateway_v2_and_base64(api):
    body = base64.b64encode('{"code":"A","name":"Tòa A"}'.encode()).decode()
    assert api(None, raw_body=body, requestContext={"http": {"method": "POST"}},
               isBase64Encoded=True)[0] == 201
    assert api("POST", raw_body="!!!", isBase64Encoded=True)[0] == 400


def test_foreign_key_conflict_and_unexpected_errors():
    repository = MagicMock()
    repository.delete.side_effect = IntegrityError(1451, "referenced")
    with patch("backend.handlers.building.BuildingService", return_value=BuildingService(repository)):
        response = lambda_handler({"httpMethod": "DELETE", "pathParameters": {"id": "1"}}, None)
        assert response["statusCode"] == 409
        repository.delete.side_effect = RuntimeError("secret database detail")
        response = lambda_handler({"httpMethod": "DELETE", "pathParameters": {"id": "1"}}, None)
        assert response["statusCode"] == 500
        assert "secret" not in response["body"]


def test_repository_queries_and_transactions():
    connection = MagicMock()
    cursor = connection.cursor.return_value.__enter__.return_value
    cursor.lastrowid = 7
    cursor.fetchone.return_value = {"id": 7, "code": "A", "name": "A", "address": None, "status": "ACTIVE"}
    data = {"code": "A", "name": "A", "address": None, "status": "ACTIVE"}
    with patch("backend.repositories.building_repository.get_connection", return_value=connection):
        repo = BuildingRepository()
        assert repo.create(data)["id"] == 7
        assert cursor.execute.call_args_list[0].args[1] == ("A", "A", None, "ACTIVE")
        connection.commit.assert_called_once()
        connection.close.assert_called_once()
        connection.reset_mock()
        assert repo.update(7, {"name": "New"})["id"] == 7
        assert cursor.execute.call_args_list[0].args[1] == ("New", 7)
        connection.commit.assert_called_once()
        connection.close.assert_called_once()
        connection.reset_mock()
        cursor.execute.side_effect = IntegrityError(1451, "referenced")
        with pytest.raises(IntegrityError):
            repo.delete(7)
        connection.rollback.assert_called_once()
        connection.close.assert_called_once()
