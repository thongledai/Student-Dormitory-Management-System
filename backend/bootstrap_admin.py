"""One-time local CLI. Never expose this operation as an HTTP endpoint."""

from getpass import getpass

from backend.repositories.management_repository import transaction
from backend.services.account_service import save_user
from backend.services.security import require


def bootstrap(db, email, password):
    role = db.one("SELECT id FROM roles WHERE code='ADMIN' FOR UPDATE")
    require(role, "Missing ADMIN role")
    require(
        not db.one(
            "SELECT id FROM users WHERE role_id=%s AND status='ACTIVE' FOR UPDATE",
            role["id"],
        ),
        "Active admin already exists",
        409,
    )
    return save_user(
        db,
        None,
        None,
        {
            "role": "ADMIN",
            "email": email,
            "full_name": "Administrator",
            "password": password,
        },
    )


if __name__ == "__main__":
    email = input("Admin email: ")
    password = getpass("Admin password: ")
    with transaction() as db:
        uid = bootstrap(db, email, password)
    print("Created administrator", uid)
