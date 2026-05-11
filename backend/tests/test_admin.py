import pytest
import httpx


class TestAdminAuth:
    async def test_admin_endpoint_no_auth(self, client):
        r = await client.get("/admin/rates")
        assert r.status_code in (401, 403)

    async def test_admin_endpoint_with_auth(self, client, admin_headers):
        r = await client.get("/admin/rates?page_size=1", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        assert "items" in data
        assert "total" in data


class TestRateList:
    async def test_list_rates(self, client, admin_headers):
        r = await client.get("/admin/rates?page_size=5", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        assert len(data["items"]) >= 1
        item = data["items"][0]
        for key in ("id", "channel_code", "channel_name", "origin_country", "dest_country",
                     "weight_min", "base_price", "price_per_kg", "currency"):
            assert key in item

    async def test_filter_by_channel(self, client, admin_headers):
        r = await client.get("/admin/rates?channel_code=dhl_express&page_size=20", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        for item in data["items"]:
            assert item["channel_code"] in ("dhl_express",)

    async def test_filter_by_country(self, client, admin_headers):
        r = await client.get("/admin/rates?dest_country=US&page_size=20", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        assert data["total"] >= 1
        for item in data["items"]:
            assert item["dest_country"] == "US"


class TestRateCRUD:
    async def test_update_rate(self, client, admin_headers):
        r = await client.get("/admin/rates?page_size=1", headers=admin_headers)
        rate = r.json()["items"][0]
        rate_id = rate["id"]
        old_price = rate["base_price"]

        new_price = 1999.99
        r2 = await client.put(f"/admin/rates/{rate_id}", json={"base_price": new_price}, headers=admin_headers)
        assert r2.status_code == 200

        r3 = await client.put(f"/admin/rates/{rate_id}", json={"base_price": old_price}, headers=admin_headers)
        assert r3.status_code == 200

    async def test_delete_rate(self, client, admin_headers):
        r = await client.get("/admin/rates?page_size=1", headers=admin_headers)
        rate_id = r.json()["items"][0]["id"]

        r2 = await client.delete(f"/admin/rates/{rate_id}", headers=admin_headers)
        assert r2.status_code == 200

    async def test_update_nonexistent(self, client, admin_headers):
        r = await client.put("/admin/rates/00000000-0000-0000-0000-000000000000", json={"base_price": 10}, headers=admin_headers)
        assert r.status_code == 404

    async def test_delete_nonexistent(self, client, admin_headers):
        r = await client.delete("/admin/rates/00000000-0000-0000-0000-000000000000", headers=admin_headers)
        assert r.status_code == 404


class TestTemplate:
    async def test_download_template(self, client, admin_headers):
        r = await client.get("/admin/rates/template", headers=admin_headers)
        assert r.status_code == 200
        assert "spreadsheetml" in r.headers.get("content-type", "")
        assert len(r.content) > 1000

    async def test_template_no_auth(self, client):
        r = await client.get("/admin/rates/template")
        assert r.status_code == 200


class TestUploads:
    async def test_list_uploads(self, client, admin_headers):
        r = await client.get("/admin/rates/uploads", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        assert "items" in data
        assert "total" in data


class TestUpload:
    async def test_upload_template(self, client):
        pass  # upload test done manually via test_admin.py

    async def test_upload_no_auth(self, client):
        r = await client.post("/admin/rates/upload")
        assert r.status_code in (401, 403, 422)


class TestBatchExpire:
    async def test_batch_expire_invalid_id(self, client, admin_headers):
        r = await client.post("/admin/rates/expire", json={"upload_id": "00000000-0000-0000-0000-000000000000"}, headers=admin_headers)
        assert r.status_code == 404
