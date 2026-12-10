from unittest.mock import MagicMock, patch

import pytest

from backend.config.database import check_connection, get_connection


def test_get_connection_uses_configured_database_settings():
    with patch("backend.config.database.pymysql.connect") as connect:
        assert get_connection() is connect.return_value
        from backend.config.database import settings
        assert connect.call_args.kwargs["host"] == settings.DB_HOST
        assert connect.call_args.kwargs["port"] == settings.DB_PORT
        assert connect.call_args.kwargs["database"] == settings.DB_NAME
        assert connect.call_args.kwargs["user"] == settings.DB_USER
        assert connect.call_args.kwargs["password"] == settings.DB_PASSWORD
        assert connect.call_args.kwargs["autocommit"] is False
        assert connect.call_args.kwargs["charset"] == "utf8mb4"


@pytest.mark.parametrize("result, expected", [({"connected": 1}, True), ({"connected": 0}, False)])
def test_check_connection_closes_connection(result, expected):
    connection = MagicMock()
    cursor = connection.cursor.return_value.__enter__.return_value
    cursor.fetchone.return_value = result
    with patch("backend.config.database.get_connection", return_value=connection):
        assert check_connection() is expected
    cursor.execute.assert_called_once_with("SELECT 1 AS connected")
    connection.close.assert_called_once()


def test_check_connection_closes_connection_when_query_fails():
    connection = MagicMock()
    cursor = connection.cursor.return_value.__enter__.return_value
    cursor.execute.side_effect = RuntimeError("query failed")
    with patch("backend.config.database.get_connection", return_value=connection):
        with pytest.raises(RuntimeError, match="query failed"):
            check_connection()
    connection.close.assert_called_once()
