from fastapi import APIRouter, Depends, Request, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.auth import (
    RegisterRequest,
    RegisterResponse,
    LoginRequest,
    TokenResponse,
    RefreshRequest,
    RefreshResponse,
)
from app.services.auth_service import register_user, login_user, refresh_access_token, logout_user

router = APIRouter(prefix="/auth", tags=["Auth"])


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    client = request.client
    return client.host if client else "unknown"


@router.post("/register", response_model=RegisterResponse, status_code=201)
async def register(
    body: RegisterRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    result = await register_user(
        db=db,
        email=body.email,
        password=body.password,
        full_name=body.full_name,
        client_ip=_client_ip(request),
    )
    return result


@router.post("/login", response_model=TokenResponse)
async def login(
    body: LoginRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    result = await login_user(
        db=db,
        email=body.email,
        password=body.password,
        client_ip=_client_ip(request),
    )
    return result


@router.post("/refresh", response_model=RefreshResponse)
async def refresh(body: RefreshRequest):
    result = await refresh_access_token(body.refresh_token)
    return result


@router.post("/logout")
async def logout(request: Request):
    auth_header = request.headers.get("Authorization", "")
    access_token = auth_header.removeprefix("Bearer ").strip() if auth_header.lower().startswith("bearer ") else ""
    if not access_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing access token")

    body = {}
    try:
        body = await request.json()
    except Exception:
        pass

    refresh_token = body.get("refresh_token")
    await logout_user(access_token, refresh_token)
    return {"message": "Logged out successfully"}
