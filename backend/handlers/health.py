import json
import logging

from backend.handlers import access
from backend.config.settings import settings
from backend.config.database import check_connection

logger = logging.getLogger(__name__)
logger.setLevel(logging.INFO)


@access.endpoint
def lambda_handler(event, context):
    access.authorize(access.current_actor(event), access.method(event), "health")
    try:
        database_ok = check_connection()

    except Exception:
        logger.exception("Database health check failed")
        database_ok = False

    response_body = {
        "application": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "UP" if database_ok else "DOWN",
        "database": "CONNECTED" if database_ok else "DISCONNECTED"
    }

    return {
        "statusCode": 200 if database_ok else 503,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(response_body)
    }


if __name__ == "__main__":
    from getpass import getpass

    token = getpass("Bearer token: ").strip()
    response = lambda_handler(
        {"httpMethod": "GET", "headers": {"Authorization": "Bearer " + token}}, None
    )
    print(json.dumps(response, indent=4))
