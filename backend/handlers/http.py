"""API Gateway request and response helpers."""
import base64
import binascii
import json
import logging
from datetime import date
from decimal import Decimal

from backend.services.errors import ConflictError, NotFoundError, ValidationError

logger = logging.getLogger(__name__)


def _serialize(value):
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return format(value, "f")
    raise TypeError("Unsupported response value")


def response(status, body=None):
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": "" if body is None else json.dumps(body, ensure_ascii=False, default=_serialize),
    }


def body_json(event):
    try:
        body = event.get("body")
        if event.get("isBase64Encoded"):
            body = base64.b64decode(body, validate=True).decode("utf-8")
        return json.loads(body, parse_float=Decimal)
    except (TypeError, ValueError, UnicodeDecodeError, binascii.Error):
        raise ValidationError("Body must contain valid JSON") from None


def identifier(value):
    if (not isinstance(value, str) or not value.isascii() or not value.isdigit()
            or len(value) > 20 or not 1 <= int(value) <= 18446744073709551615):
        raise ValidationError("id must be a positive integer")
    return int(value)


def dispatch(event, service):
    try:
        method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method")
        raw = (event.get("pathParameters") or {}).get("id")
        key = identifier(raw) if raw is not None else None
        if method == "GET" and key is None:
            query = event.get("queryStringParameters") or {}
            return response(200, service.list(query))
        if method == "GET":
            return response(200, service.get(key))
        if method == "POST" and key is None:
            return response(201, service.create(body_json(event)))
        if method in ("PUT", "PATCH") and key is not None:
            return response(200, service.update(key, body_json(event), partial=method == "PATCH"))
        if method == "DELETE" and key is not None:
            service.delete(key)
            return response(204)
        return response(405, {"error": "Method not allowed"})
    except ValidationError as error:
        return response(400, {"error": str(error)})
    except NotFoundError as error:
        return response(404, {"error": str(error)})
    except ConflictError as error:
        return response(409, {"error": str(error)})
    except Exception:
        logger.exception("API request failed")
        return response(500, {"error": "Internal server error"})
