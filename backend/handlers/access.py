"""Shared REST authentication, role checks and cross-origin responses."""
import logging
import os
from functools import wraps

from pymysql import OperationalError

from backend.handlers.http import response
from backend.repositories.management_repository import transaction
from backend.services.security import ApiError, authenticate, require

CATALOG = {"buildings", "rooms", "room_types", "beds", "utility_rates"}


def method(event):
    return event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method")


def authorization(event):
    headers = {k.lower(): v for k, v in (event.get("headers") or {}).items()}
    value = headers.get("authorization")
    require(isinstance(value, str) and value.lower().startswith("bearer ") and value[7:].strip(),
            "Authentication required", 401)
    return value


def actor_for(db, token):
    actor = authenticate(db, token)
    require(actor["role"] in ("ADMIN", "STAFF", "STUDENT"), "Forbidden", 403)
    return actor


def current_actor(event):
    token = authorization(event)
    with transaction() as db:
        return actor_for(db, token)


def authorize(actor, action, resource):
    role = actor["role"]
    if role == "ADMIN" or (role == "STAFF" and action != "DELETE"):
        return
    if role == "STUDENT":
        if action == "GET" and resource in CATALOG:
            return
        if resource == "maintenance_requests" and action in ("GET", "POST"):
            return
    raise ApiError(403, "Forbidden")


def endpoint(handler):
    @wraps(handler)
    def wrapped(event, context):
        try:
            if method(event) == "OPTIONS":
                result = response(204)
            else:
                result = handler(event, context)
        except ApiError as exc:
            result = response(exc.status, {"error": str(exc)})
        except OperationalError:
            result = response(503, {"error": "Database unavailable"})
        except Exception:
            logging.getLogger(__name__).exception("Request failed")
            result = response(500, {"error": "Internal server error"})
        headers = result["headers"]
        headers.update({
            "Cache-Control": "no-store",
            "Access-Control-Allow-Origin": os.getenv("CORS_ORIGIN", "http://localhost:5173"),
            "Access-Control-Allow-Headers": "Authorization,Content-Type,Idempotency-Key",
            "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        })
        if result["statusCode"] == 401:
            headers["WWW-Authenticate"] = "Bearer"
        return result
    return wrapped
