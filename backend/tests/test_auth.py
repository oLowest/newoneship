import pytest


class TestRegister:
    async def test_register_success(self, client, test_user_credentials):
        r = await client.post("/auth/register", json=test_user_credentials)
        assert r.status_code == 201
        data = r.json()
        assert "user_id" in data
        assert data["message"] == "Registration successful"

    async def test_register_duplicate(self, client, test_user_credentials):
        r1 = await client.post("/auth/register", json=test_user_credentials)
        r2 = await client.post("/auth/register", json=test_user_credentials)
        assert r2.status_code == 409

    async def test_register_invalid_email(self, client):
        payload = {"email": "notanemail", "password": "Test1234!", "full_name": "Test"}
        r = await client.post("/auth/register", json=payload)
        assert r.status_code == 422

    async def test_register_short_password(self, client):
        payload = {"email": "test2@oneship.com", "password": "123", "full_name": "Test"}
        r = await client.post("/auth/register", json=payload)
        assert r.status_code == 422


class TestLogin:
    async def test_login_admin(self, client, admin_credentials):
        r = await client.post("/auth/login", json=admin_credentials)
        assert r.status_code == 200
        data = r.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"
        assert data["expires_in"] == 3600

    async def test_login_invalid_password(self, client, admin_credentials):
        payload = {"email": admin_credentials["email"], "password": "WrongPass!"}
        r = await client.post("/auth/login", json=payload)
        assert r.status_code == 401

    async def test_login_nonexistent(self, client):
        payload = {"email": "noone@example.com", "password": "Test1234!"}
        r = await client.post("/auth/login", json=payload)
        assert r.status_code == 401

    async def test_login_missing_fields(self, client):
        r = await client.post("/auth/login", json={"email": "a@b.com"})
        assert r.status_code == 422


class TestRefresh:
    async def test_refresh_success(self, client, admin_credentials):
        r = await client.post("/auth/login", json=admin_credentials)
        refresh_token = r.json()["refresh_token"]

        r2 = await client.post("/auth/refresh", json={"refresh_token": refresh_token})
        assert r2.status_code == 200
        data = r2.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert data["expires_in"] == 3600

    async def test_refresh_invalid_token(self, client):
        r = await client.post("/auth/refresh", json={"refresh_token": "invalid"})
        assert r.status_code == 401

    async def test_refresh_with_access_token(self, client, admin_credentials):
        r = await client.post("/auth/login", json=admin_credentials)
        access_token = r.json()["access_token"]

        r2 = await client.post("/auth/refresh", json={"refresh_token": access_token})
        assert r2.status_code == 401


class TestLogout:
    async def test_logout_success(self, client, admin_credentials):
        r = await client.post("/auth/login", json=admin_credentials)
        access = r.json()["access_token"]
        refresh = r.json()["refresh_token"]

        headers = {"Authorization": f"Bearer {access}"}
        r2 = await client.post("/auth/logout", json={"refresh_token": refresh}, headers=headers)
        assert r2.status_code == 200

    async def test_logout_no_token(self, client):
        r = await client.post("/auth/logout")
        assert r.status_code == 400 or r.status_code == 401


class TestRateLimiting:
    async def test_login_rate_limit(self, client):
        payload = {"email": "ratelimit@test.com", "password": "WrongPass!"}
        statuses = []
        for _ in range(7):
            r = await client.post("/auth/login", json=payload)
            statuses.append(r.status_code)
        assert 429 in statuses
