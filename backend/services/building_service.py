"""Validation and business rules for building management."""

from pymysql import IntegrityError

from backend.repositories.building_repository import BuildingRepository
from backend.services.errors import ConflictError, NotFoundError, ValidationError


class BuildingService:
    def __init__(self, repository=None):
        self.repository = repository if repository is not None else BuildingRepository()

    @staticmethod
    def _validate(data, partial=False):
        if not isinstance(data, dict):
            raise ValidationError("Body must be a JSON object")
        fields = {"code": 20, "name": 100, "address": 255}
        unknown = set(data) - (set(fields) | {"status"})
        if unknown:
            raise ValidationError("Unknown fields: " + ", ".join(sorted(unknown)))
        if not partial and not {"code", "name"}.issubset(data):
            raise ValidationError("code and name are required")
        if partial and not data:
            raise ValidationError("At least one field is required")
        result = {}
        for field, limit in fields.items():
            if field not in data:
                continue
            value = data[field]
            if field == "address" and value is None:
                result[field] = None
                continue
            if not isinstance(value, str):
                raise ValidationError(f"{field} must be a string")
            value = value.strip()
            if field != "address" and not value:
                raise ValidationError(f"{field} must not be empty")
            if len(value) > limit:
                raise ValidationError(f"{field} must contain at most {limit} characters")
            result[field] = value
        if "status" in data:
            if data["status"] not in ("ACTIVE", "INACTIVE"):
                raise ValidationError("status must be ACTIVE or INACTIVE")
            result["status"] = data["status"]
        if not partial:
            result.setdefault("address", None)
            result.setdefault("status", "ACTIVE")
        return result

    @staticmethod
    def _translate_integrity_error(error):
        if error.args and error.args[0] == 1062:
            raise ConflictError("Building code already exists") from error
        if error.args and error.args[0] == 1451:
            raise ConflictError("Building is referenced by other records") from error
        raise error

    def list(self, query=None):
        rows = self.repository.list()
        if query and "status" in query:
            status = self._validate({"status": query["status"]}, partial=True)["status"]
            return [row for row in rows if row["status"] == status]
        return rows

    def get(self, building_id):
        building = self.repository.get(building_id)
        if building is None:
            raise NotFoundError("Building not found")
        return building

    def create(self, data):
        data = self._validate(data)
        try:
            return self.repository.create(data)
        except IntegrityError as error:
            self._translate_integrity_error(error)

    def update(self, building_id, data, partial=True):
        data = self._validate(data, partial=partial)
        try:
            building = self.repository.update(building_id, data)
        except IntegrityError as error:
            self._translate_integrity_error(error)
        if building is None:
            raise NotFoundError("Building not found")
        return building

    def delete(self, building_id):
        try:
            deleted = self.repository.delete(building_id)
        except IntegrityError as error:
            self._translate_integrity_error(error)
        if not deleted:
            raise NotFoundError("Building not found")
