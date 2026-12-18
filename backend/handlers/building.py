"""API Gateway Lambda handler for /buildings and /buildings/{id}."""

from backend.handlers.http import dispatch
from backend.services.building_service import BuildingService


def lambda_handler(event, context):
    return dispatch(event, BuildingService())
