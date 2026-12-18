"""API Gateway Lambda handler for /buildings and /buildings/{id}."""

from backend.handlers import access
from backend.handlers.http import dispatch
from backend.services.building_service import BuildingService


@access.endpoint
def lambda_handler(event, context):
    access.authorize(access.current_actor(event), access.method(event), "buildings")
    return dispatch(event, BuildingService())
