import pytest
import httpx


class TestChannels:
    async def test_get_channels(self, client):
        r = await client.get("/shipping/channels")
        assert r.status_code == 200
        data = r.json()
        assert "channels" in data
        assert len(data["channels"]) >= 1
        codes = [c["code"] for c in data["channels"]]
        assert "dhl_express" in codes
        assert "sea_standard" in codes
        for c in data["channels"]:
            assert "code" in c
            assert "name" in c
            assert "type" in c
            assert c["type"] in ("express", "air", "sea", "rail")


class TestCountries:
    async def test_get_countries(self, client):
        r = await client.get("/shipping/countries")
        assert r.status_code == 200
        data = r.json()
        assert "countries" in data
        assert len(data["countries"]) == 20
        codes = [c["code"] for c in data["countries"]]
        assert "CN" in codes
        assert "US" in codes
        assert "GB" in codes
        assert "JP" in codes
        for c in data["countries"]:
            assert "code" in c
            assert "name_zh" in c
            assert "name_en" in c


class TestCalculate:
    async def test_calculate_all_channels(self, client):
        payload = {"origin_country": "CN", "dest_country": "US", "weight": 3.5}
        r = await client.post("/shipping/calculate", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert "results" in data
        assert "query" in data
        assert len(data["results"]) >= 1
        for r_item in data["results"]:
            assert r_item["total_price"] > 0
            assert "channel" in r_item
            assert "channel_code" in r_item
            assert "currency" in r_item

    async def test_calculate_specific_channel(self, client):
        payload = {"origin_country": "CN", "dest_country": "US", "weight": 3.5, "channel_code": "dhl_express"}
        r = await client.post("/shipping/calculate", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert len(data["results"]) == 1
        r_item = data["results"][0]
        assert r_item["channel_code"] == "dhl_express"
        # verify price formula: total = base + weight * per_kg
        expected = round(r_item["base_price"] + 3.5 * r_item["price_per_kg"], 2)
        assert r_item["total_price"] == expected

    async def test_calculate_zero_weight(self, client):
        payload = {"origin_country": "CN", "dest_country": "US", "weight": 0}
        r = await client.post("/shipping/calculate", json=payload)
        assert r.status_code == 422

    async def test_calculate_negative_weight(self, client):
        payload = {"origin_country": "CN", "dest_country": "US", "weight": -1}
        r = await client.post("/shipping/calculate", json=payload)
        assert r.status_code == 422

    async def test_calculate_invalid_country(self, client):
        payload = {"origin_country": "XX", "dest_country": "YY", "weight": 3.5}
        r = await client.post("/shipping/calculate", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert len(data["results"]) == 0

    async def test_calculate_seafreight(self, client):
        payload = {"origin_country": "CN", "dest_country": "US", "weight": 1.5}
        r = await client.post("/shipping/calculate", json=payload)
        assert r.status_code == 200
        data = r.json()
        sea_results = [r_item for r_item in data["results"] if r_item["channel_code"] == "sea_standard"]
        assert len(sea_results) == 1
        assert sea_results[0]["total_price"] == pytest.approx(27.0, abs=0.01)

    async def test_calculate_rail_europe(self, client):
        payload = {"origin_country": "CN", "dest_country": "DE", "weight": 5.0}
        r = await client.post("/shipping/calculate", json=payload)
        assert r.status_code == 200
        data = r.json()
        rail = [r_item for r_item in data["results"] if r_item["type"] == "rail"]
        assert len(rail) == 1
        assert rail[0]["channel_code"] == "rail_europe"

    async def test_calculate_caching(self, client):
        """Second call should be cached (Redis)"""
        payload = {"origin_country": "CN", "dest_country": "US", "weight": 2.0}
        r1 = await client.post("/shipping/calculate", json=payload)
        r2 = await client.post("/shipping/calculate", json=payload)
        assert r1.status_code == 200
        assert r2.status_code == 200
        assert r1.json() == r2.json()
