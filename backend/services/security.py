"""Password hashing and short-lived, revocable SDMS access tokens."""

import hashlib
import hmac
import os
import secrets
import time

import jwt

TTL = 900


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def require(condition, message="Invalid request", status=400):
    if not condition:
        raise ApiError(status, message)


def secret():
    key = os.environ.get("JWT_SECRET", "")
    if len(key) != 64 or any(c not in "0123456789abcdefABCDEF" for c in key):
        raise RuntimeError("Invalid JWT configuration")
    return bytes.fromhex(key)


def digest(password, salt):
    return hashlib.scrypt(
        password.encode(), salt=salt, n=2**17, r=8, p=1, maxmem=192 * 1024**2, dklen=32
    ).hex()


def hash_password(password):
    require(
        isinstance(password, str) and 12 <= len(password) <= 128 and password.strip(),
        "Password must contain 12-128 characters",
    )
    salt = secrets.token_bytes(16)
    return f"scrypt1${salt.hex()}${digest(password, salt)}"


def verify(password, encoded):
    try:
        algorithm, salt, expected = encoded.split("$")
        if algorithm != "scrypt1" or len(salt) != 32:
            raise ValueError
        raw = bytes.fromhex(salt)
    except ValueError:
        raw, expected = bytes(16), ""
    return hmac.compare_digest(digest(password, raw), expected)


def issue(user):
    now = int(time.time())
    claims = {
        "sub": str(user["id"]),
        "ver": user["token_version"],
        "iat": now,
        "exp": now + TTL,
        "iss": "sdms",
        "aud": "sdms-api",
    }
    return {
        "access_token": jwt.encode(claims, secret(), algorithm="HS256"),
        "token_type": "Bearer",
        "expires_in": TTL,
    }


def authenticate(db, header):
    scheme, _, token = header.partition(" ")
    require(scheme.lower() == "bearer" and token, "Authentication required", 401)
    try:
        claims = jwt.decode(
            token,
            secret(),
            algorithms=["HS256"],
            issuer="sdms",
            audience="sdms-api",
            options={"require": ["sub", "ver", "iat", "exp"]},
        )
        uid = int(claims["sub"])
    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise ApiError(401, "Invalid or expired token") from None
    user = db.account("u.id", uid)
    require(
        user and user["status"] == "ACTIVE" and user["token_version"] == claims["ver"],
        "Session revoked",
        401,
    )
    return user
