import pytest


@pytest.fixture
def admin_actor(monkeypatch):
    """Isolate business tests. Authentication is exercised separately with real JWTs."""
    monkeypatch.setattr("backend.handlers.access.current_actor",
                        lambda event: {"id": 1, "role": "ADMIN"})
