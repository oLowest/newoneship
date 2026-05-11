import pytest
import httpx
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

API_BASE = os.environ.get("TEST_API_URL", "http://localhost:8000/api/v1")


@pytest.fixture(scope="session")
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def client():
    async with httpx.AsyncClient(base_url=API_BASE, timeout=30.0) as ac:
        yield ac


@pytest.fixture
def admin_credentials():
    return {"email": "admin@oneship.com", "password": "Admin123!"}


@pytest.fixture
def test_user_credentials():
    import uuid
    uid = str(uuid.uuid4())[:8]
    return {
        "email": f"test_{uid}@oneship.com",
        "password": "Test1234!",
        "full_name": f"Test User {uid}",
    }


@pytest.fixture(scope="session")
async def admin_token():
    async with httpx.AsyncClient(base_url=API_BASE, timeout=30.0) as ac:
        r = await ac.post("/auth/login", json={"email": "admin@oneship.com", "password": "Admin123!"})
        assert r.status_code == 200
        return r.json()["access_token"]


@pytest.fixture
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture(scope="session", autouse=True)
async def clear_redis_limits():
    try:
        import redis.asyncio as aioredis
        r = aioredis.from_url("redis://redis:6379/0", encoding="utf-8", decode_responses=True)
        await r.flushdb()
    except Exception:
        pass
    yield
