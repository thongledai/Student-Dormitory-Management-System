"""Dispatch by API Gateway's configured resource, never a table name from a client."""
from backend.handlers import access
from backend.handlers.http import dispatch, response
from backend.services.facility_service import FacilityService, RoomService
from backend.services.utility_service import AllocationService

RESOURCES = {
    "/rooms": "rooms",
    "/room-types": "room_types",
    "/beds": "beds",
    "/utility-rates": "utility_rates",
    "/utility-readings": "utility_readings",
    "/maintenance-requests": "maintenance_requests",
}


@access.endpoint
def lambda_handler(event, context):
    actor = access.current_actor(event)
    action = access.method(event)
    route = event.get("resource") or event.get("requestContext", {}).get("resourcePath", "")
    has_id = (event.get("pathParameters") or {}).get("id") is not None
    if ("{id}" in route) != has_id:
        return response(400, {"error": "Invalid path parameters"})
    if route == "/rooms/summary":
        if event.get("httpMethod") != "GET":
            return response(405, {"error": "Method not allowed"})
        access.authorize(actor, action, "rooms")
        return dispatch(event, RoomService(summary=True))
    if route == "/utility-readings/{id}/allocations":
        if event.get("httpMethod") not in ("GET", "PUT"):
            return response(405, {"error": "Method not allowed"})
        access.authorize(actor, action, "utility_allocations")
        return dispatch(event, AllocationService())
    table = RESOURCES.get(route.removesuffix("/{id}"))
    if not table:
        return response(404, {"error": "Unknown resource"})
    access.authorize(actor, action, table)
    service = RoomService() if table == "rooms" else FacilityService(table, actor)
    return dispatch(event, service)
