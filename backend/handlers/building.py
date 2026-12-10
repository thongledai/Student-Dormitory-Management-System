"""API Gateway Lambda handler for /buildings and /buildings/{id}."""

import base64
import binascii
import json
import logging

from backend.services.building_service import (
    BuildingService, ConflictError, NotFoundError, ValidationError,
)

logger = logging.getLogger(__name__)


def _response(status, body=None):
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": "" if body is None else json.dumps(body, ensure_ascii=False),
    }


def _body(event):
    try:
        body = event.get("body")
        if event.get("isBase64Encoded"):
            body = base64.b64decode(body, validate=True).decode("utf-8")
        return json.loads(body)
    except (TypeError, ValueError, UnicodeDecodeError, binascii.Error):
        raise ValidationError("Body must contain valid JSON") from None


def lambda_handler(event, context):
    try:
        method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method")
        params = event.get("pathParameters") or {}
        raw_id = params.get("id")
        if raw_id is not None:
            if (not isinstance(raw_id, str) or not raw_id.isascii() or not raw_id.isdigit()
                    or len(raw_id) > 20 or not 1 <= int(raw_id) <= 18446744073709551615):
                raise ValidationError("id must be a positive integer")
            building_id = int(raw_id)
        else:
            building_id = None
        service = BuildingService()
        if method == "GET" and building_id is None:
            return _response(200, service.list())
        if method == "GET":
            return _response(200, service.get(building_id))
        if method == "POST" and building_id is None:
            return _response(201, service.create(_body(event)))
        if method in ("PUT", "PATCH") and building_id is not None:
            return _response(200, service.update(building_id, _body(event), partial=method == "PATCH"))
        if method == "DELETE" and building_id is not None:
            service.delete(building_id)
            return _response(204)
        return _response(405, {"error": "Method not allowed"})
    except ValidationError as error:
        return _response(400, {"error": str(error)})
    except NotFoundError as error:
        return _response(404, {"error": str(error)})
    except ConflictError as error:
        return _response(409, {"error": str(error)})
    except Exception:
        logger.exception("Building request failed")
        return _response(500, {"error": "Internal server error"})

