import time
import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import async_session as _async_session
from app.models.user import User
from app.utils.redis import get_redis
from app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)


def _refresh_ttl() -> int:
    return settings.refresh_token_expire_days * 86400


async def register_user(
    db: AsyncSession,
    email: str,
    password: str,
    full_name: str,
    client_ip: str = "unknown",
) -> dict:
    r = await get_redis()
    limit_key = f"register:limit:{client_ip}"
    count = await r.get(limit_key)
    if count and int(count) >= 3:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many registration attempts. Try again later.",
        )

    existing = await db.execute(select(User).where(User.email == email.lower()))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = User(
        email=email.lower(),
        password_hash=hash_password(password),
        full_name=full_name,
        role="staff",
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    if count is None:
        await r.setex(limit_key, 3600, 1)
    else:
        await r.incr(limit_key)

    return {"user_id": str(user.id), "message": "Registration successful"}


async def login_user(
    db: AsyncSession,
    email: str,
    password: str,
    client_ip: str = "unknown",
) -> dict:
    r = await get_redis()
    fail_key = f"login:fail:{client_ip}"
    fail_count = await r.get(fail_key)
    if fail_count and int(fail_count) >= 5:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many login attempts. Try again later.",
        )

    stmt = select(User).where(User.email == email.lower())
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user or not verify_password(password, user.password_hash):
        if fail_count is None:
            await r.setex(fail_key, 60, 1)
        else:
            await r.incr(fail_key)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled")

    await r.delete(fail_key)

    access_token, access_expires = create_access_token(str(user.id), user.role)
    refresh_token, _ = create_refresh_token(str(user.id))

    await r.setex(f"refresh:{refresh_token}", _refresh_ttl(), str(user.id))

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": access_expires,
    }


async def refresh_access_token(refresh_token: str) -> dict:
    try:
        payload = decode_token(refresh_token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token")

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not a refresh token")

    user_id = payload["sub"]
    r = await get_redis()

    stored_user = await r.get(f"refresh:{refresh_token}")
    if stored_user is None or stored_user != user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token has been revoked")

    async with _async_session() as db:
        stmt = select(User).where(User.id == uuid.UUID(user_id))
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account not found or disabled")

    access_token, access_expires = create_access_token(user_id, user.role)
    return {"access_token": access_token, "token_type": "bearer", "expires_in": access_expires}


async def logout_user(access_token: str, refresh_token: str | None = None) -> None:
    r = await get_redis()
    try:
        payload = decode_token(access_token)
        jti = payload.get("jti")
        exp = payload.get("exp")
        if jti and exp:
            ttl = max(int(exp - time.time()), 1)
            await r.setex(f"jwt:blacklist:{jti}", ttl, "1")
    except Exception:
        pass

    if refresh_token:
        await r.delete(f"refresh:{refresh_token}")
