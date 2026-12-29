"""Loopback-only development adapter. Run python -m backend.local_server."""
import os
import re
import secrets
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qsl, urlsplit

import pymysql

from backend.repositories.management_repository import transaction
from backend.services.portal import overview
from backend.handlers import building, facilities, health, management
from backend.services.security import secret


def dispatch_local(path, event):
    """Match the explicit SAM routes and pass API Gateway parameters to Lambda."""
    method = event["httpMethod"]
    if path == "/health" and method in ("GET", "OPTIONS"):
        return health.lambda_handler(event, None)
    if path.startswith("/api/"):
        event["pathParameters"] = {"proxy": path[5:]}
        return management.lambda_handler(event, None)
    params = {}
    if path == "/rooms/summary":
        if method not in ("GET", "OPTIONS"):
            return None
        route = path
    elif match := re.fullmatch(r"/utility-readings/([0-9]+)/allocations", path):
        if method not in ("GET", "PUT", "OPTIONS"):
            return None
        route = "/utility-readings/{id}/allocations"
        params["id"] = match[1]
    else:
        match = re.fullmatch(r"(/[-a-z]+)(?:/([0-9]+))?", path)
        if not match or (match[1] != "/buildings" and match[1] not in facilities.RESOURCES):
            return None
        route = match[1]
        if match[2]:
            route += "/{id}"
            params["id"] = match[2]
    event.update(resource=route, pathParameters=params)
    handler = building if route.startswith("/buildings") else facilities
    return handler.lambda_handler(event, None)


class LocalAPI(BaseHTTPRequestHandler):
    timeout = 15

    def handle_api(self):
        if self.headers.get("Host") not in ("127.0.0.1:3000", "localhost:3000") or self.headers.get("Origin") not in (
            None, "http://localhost:5173", "http://127.0.0.1:5173"
        ):
            return self.send_error(403, "Local requests only")
        url = urlsplit(self.path)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size < 0 or size > 65536 or self.headers.get("Transfer-Encoding"):
                return self.send_error(413)
            event = {
                "httpMethod": self.command,
                "headers": dict(self.headers.items()),
                "queryStringParameters": dict(parse_qsl(url.query, max_num_fields=50)),
                "body": self.rfile.read(size).decode("utf-8"),
            }
        except ValueError:
            return self.send_error(400)
        result = dispatch_local(url.path, event)
        if result is None:
            return self.send_error(404)
        payload = result["body"].encode()
        self.send_response(result["statusCode"])
        for key, value in result["headers"].items():
            self.send_header(key, value)
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = handle_api


if __name__ == "__main__":
    if not os.getenv("JWT_SECRET"):
        os.environ["JWT_SECRET"] = secrets.token_hex(32)
        print("Temporary local JWT key. Log in again after restart.")
    try:
        secret()
    except RuntimeError:
        raise SystemExit("Invalid JWT_SECRET in .env. Expected 64 hexadecimal characters.") from None
    try:
        with transaction() as db:
            db.one("SELECT token_version FROM users LIMIT 1")
            db.read("users", None, limit=1)
            overview(db, {})
            db.notifications(0)
    except pymysql.MySQLError as exc:
        code = exc.args[0]
        hint = {
            1045: "Check DB_USER and DB_PASSWORD in .env",
            1049: "Check DB_NAME in .env",
            1054: "Check columns including users.token_version",
            1146: "Check tables and v_room_availability in database/sdms_schema.sql",
            2003: "Check DB_HOST, DB_PORT and MySQL service",
        }.get(code, "Check .env, schema and database permissions")
        raise SystemExit(f"MySQL {code}: {hint}") from None
    print("MySQL OK - accounts, students, dashboard and notifications")
    with ThreadingHTTPServer(("127.0.0.1", 3000), LocalAPI) as server:
        print("SDMS http://127.0.0.1:3000/api - Ctrl+C to stop")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
