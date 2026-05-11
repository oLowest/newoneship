import uuid
from datetime import datetime, timedelta, timezone

import bcrypt
from jose import jwt, JWTError

from app.config import settings


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode(), hashed_password.encode())


def create_access_token(user_id: str, role: str) -> tuple[str, int]:
    now = datetime.now(timezone.utc)
    expire_minutes = settings.access_token_expire_minutes
    expires_at = now + timedelta(minutes=expire_minutes)
    payload = {
        "sub": user_id,
        "role": role,
        "jti": str(uuid.uuid4()),
        "exp": expires_at,
        "iat": now,
    }
    token = jwt.encode(payload, settings.secret_key, algorithm="HS256")
    return token, expire_minutes * 60


def create_refresh_token(user_id: str) -> tuple[str, int]:
    now = datetime.now(timezone.utc)
    expire_days = settings.refresh_token_expire_days
    expires_at = now + timedelta(days=expire_days)
    payload = {
        "sub": user_id,
        "jti": str(uuid.uuid4()),
        "exp": expires_at,
        "iat": now,
        "type": "refresh",
    }
    token = jwt.encode(payload, settings.secret_key, algorithm="HS256")
    return token, expire_days * 86400


def decode_token(token: str) -> dict:
    return jwt.decode(token, settings.secret_key, algorithms=["HS256"])


def get_token_jti_and_exp(token: str) -> tuple[str, int]:
    payload = decode_token(token)
    return payload["jti"], payload["exp"]
