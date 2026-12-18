import re
from datetime import date

from backend.services.security import hash_password, issue, require, verify


def found(row):
    require(row is not None, "Not found", 404)
    return row


def fields(data, allowed, required=()):
    require(
        data and data.keys() <= set(allowed) and set(required) <= data.keys(),
        "Missing or unsupported fields",
    )


def positive(value):
    require(type(value) is int and 0 < value < 2**64, "Invalid identifier")
    return value


def day(value):
    require(
        isinstance(value, str) and re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value),
        "Invalid date",
    )
    try:
        d = date.fromisoformat(value)
    except ValueError:
        require(False, "Invalid date")
    require(d.year >= 1000, "Invalid date")
    return d


def string(value, size):
    require(
        isinstance(value, str) and value.strip() and len(value) <= size, "Invalid text"
    )
    return value.strip()


def login(db, data):
    fields(data, {"email", "password"}, {"email", "password"})
    email = string(data["email"], 255).lower()
    password = data["password"]
    require(isinstance(password, str) and len(password) <= 128)
    user = db.account("u.email", email)
    valid = verify(password, user["password_hash"] if user else "")
    require(valid and user["status"] == "ACTIVE", "Login failed", 401)
    return issue(user)


def change_password(db, actor, data):
    fields(
        data, {"current_password", "new_password"}, {"current_password", "new_password"}
    )
    old = data["current_password"]
    require(isinstance(old, str) and len(old) <= 128)
    user = found(db.lock("users", actor["id"]))
    require(verify(old, user["password_hash"]), "Incorrect password", 403)
    require(old != data["new_password"])
    db.update(
        "users",
        user["id"],
        {
            "password_hash": hash_password(data["new_password"]),
            "token_version": user["token_version"] + 1,
        },
    )


def save_user(db, actor, uid, data):
    fields(
        data,
        {"email", "full_name", "phone", "role", "status", "password"},
        () if uid else ("email", "full_name", "role", "password"),
    )
    values = {}
    if uid:
        user = found(db.lock("users", uid))
        require(
            uid != actor["id"] or not {"role", "status", "password"}.intersection(data),
            "Use change-password and keep your own administrator access",
            403,
        )
        values["token_version"] = user["token_version"] + 1
    if "role" in data:
        require(data["role"] in ("ADMIN", "STAFF", "STUDENT"))
        if uid and data["role"] != "STUDENT":
            require(
                not db.one("SELECT id FROM students WHERE user_id=%s FOR UPDATE", uid),
                "Account linked to a student",
                409,
            )
        values["role_id"] = found(
            db.one("SELECT id FROM roles WHERE code=%s", data["role"])
        )["id"]
    if "password" in data:
        values["password_hash"] = hash_password(data["password"])
    if "status" in data:
        require(data["status"] in ("ACTIVE", "LOCKED"))
        values["status"] = data["status"]
    if "email" in data:
        email = string(data["email"], 255).lower()
        require(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email), "Invalid email")
        values["email"] = email
    for key, size in (("full_name", 150), ("phone", 20)):
        if key in data:
            values[key] = string(data[key], size)
    if not uid:
        return db.insert("users", values)
    db.update("users", uid, values)
    return uid


def save_student(db, sid, data):
    lengths = {
        "student_code": 30,
        "faculty": 100,
        "class_name": 50,
        "address": 255,
        "emergency_name": 150,
        "emergency_phone": 20,
    }
    allowed = set(lengths) | {"gender", "date_of_birth"}
    fields(
        data,
        allowed if sid else allowed | {"user_id"},
        () if sid else ("user_id", "student_code", "gender"),
    )
    values = {k: string(data[k], size) for k, size in lengths.items() if k in data}
    if "date_of_birth" in data:
        values["date_of_birth"] = day(data["date_of_birth"])
        require(values["date_of_birth"] < date.today())
    if "gender" in data:
        require(data["gender"] in ("MALE", "FEMALE", "OTHER"))
        values["gender"] = data["gender"]
    if sid:
        student = found(db.lock("students", sid))
        if values.get("gender", student["gender"]) != student["gender"]:
            require(
                not db.one(
                    """SELECT id FROM contracts WHERE student_id=%s
                    AND status IN ('RESERVED','ACTIVE') FOR UPDATE""",
                    sid,
                ),
                "Live contract",
                409,
            )
        db.update("students", sid, values)
        return sid
    uid = positive(data["user_id"])
    account = found(db.lock("users", uid))
    role = found(db.one("SELECT code FROM roles WHERE id=%s", account["role_id"]))
    require(role["code"] == "STUDENT", "Student account required", 409)
    return db.insert("students", dict(user_id=uid, **values))
