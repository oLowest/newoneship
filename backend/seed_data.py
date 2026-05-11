import asyncio
import uuid
from datetime import date

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session
from app.models.shipping_channel import ShippingChannel
from app.models.user import User
from app.models.rate_card import RateCard
from app.utils.redis import get_redis

CHANNELS = [
    {"name": "DHL Express", "code": "dhl_express", "type": "express", "description": "DHL国际快递，时效5-8天"},
    {"name": "FedEx IE", "code": "fedex_ie", "type": "express", "description": "FedEx国际经济快递，时效6-10天"},
    {"name": "UPS Express", "code": "ups_express", "type": "express", "description": "UPS全球快递，时效4-7天"},
    {"name": "TNT Express", "code": "tnt_express", "type": "express", "description": "TNT国际快递，时效5-9天"},
    {"name": "E邮宝", "code": "e_packet", "type": "air", "description": "中国邮政E邮宝，时效10-20天"},
    {"name": "云途专线", "code": "yuntu_line", "type": "air", "description": "云途国际专线，时效8-15天"},
    {"name": "燕文专线", "code": "yanwen_line", "type": "air", "description": "燕文国际专线，时效8-15天"},
    {"name": "海运标准", "code": "sea_standard", "type": "sea", "description": "海运标准，时效30-45天"},
    {"name": "海运快线", "code": "sea_express", "type": "sea", "description": "海运快线，时效20-30天"},
    {"name": "中欧铁路", "code": "rail_europe", "type": "rail", "description": "中欧班列铁路，时效18-25天"},
    {"name": "中俄铁路", "code": "rail_russia", "type": "rail", "description": "中俄铁路专线，时效15-22天"},
]

SAMPLE_RATES = [
    {"channel": "dhl_express", "origin": "CN", "dest": "US", "w_min": 0.01, "w_max": 2.0, "base": 80.0, "per_kg": 35.0},
    {"channel": "dhl_express", "origin": "CN", "dest": "US", "w_min": 2.01, "w_max": 10.0, "base": 60.0, "per_kg": 28.0},
    {"channel": "dhl_express", "origin": "CN", "dest": "US", "w_min": 10.01, "w_max": None, "base": 40.0, "per_kg": 22.0},
    {"channel": "dhl_express", "origin": "CN", "dest": "GB", "w_min": 0.01, "w_max": 2.0, "base": 85.0, "per_kg": 38.0},
    {"channel": "dhl_express", "origin": "CN", "dest": "GB", "w_min": 2.01, "w_max": None, "base": 65.0, "per_kg": 30.0},
    {"channel": "dhl_express", "origin": "CN", "dest": "DE", "w_min": 0.01, "w_max": None, "base": 75.0, "per_kg": 32.0},
    {"channel": "dhl_express", "origin": "CN", "dest": "JP", "w_min": 0.01, "w_max": None, "base": 55.0, "per_kg": 20.0},
    {"channel": "fedex_ie", "origin": "CN", "dest": "US", "w_min": 0.01, "w_max": 2.0, "base": 70.0, "per_kg": 30.0},
    {"channel": "fedex_ie", "origin": "CN", "dest": "US", "w_min": 2.01, "w_max": None, "base": 50.0, "per_kg": 24.0},
    {"channel": "fedex_ie", "origin": "CN", "dest": "GB", "w_min": 0.01, "w_max": None, "base": 75.0, "per_kg": 33.0},
    {"channel": "ups_express", "origin": "CN", "dest": "US", "w_min": 0.01, "w_max": None, "base": 72.0, "per_kg": 32.0},
    {"channel": "e_packet", "origin": "CN", "dest": "US", "w_min": 0.01, "w_max": 2.0, "base": 25.0, "per_kg": 60.0},
    {"channel": "e_packet", "origin": "CN", "dest": "GB", "w_min": 0.01, "w_max": 2.0, "base": 28.0, "per_kg": 65.0},
    {"channel": "e_packet", "origin": "CN", "dest": "DE", "w_min": 0.01, "w_max": 2.0, "base": 28.0, "per_kg": 65.0},
    {"channel": "yuntu_line", "origin": "CN", "dest": "US", "w_min": 0.01, "w_max": None, "base": 45.0, "per_kg": 40.0},
    {"channel": "yuntu_line", "origin": "CN", "dest": "GB", "w_min": 0.01, "w_max": None, "base": 48.0, "per_kg": 42.0},
    {"channel": "sea_standard", "origin": "CN", "dest": "US", "w_min": 1.0, "w_max": None, "base": 15.0, "per_kg": 8.0},
    {"channel": "sea_standard", "origin": "CN", "dest": "GB", "w_min": 1.0, "w_max": None, "base": 18.0, "per_kg": 10.0},
    {"channel": "sea_standard", "origin": "CN", "dest": "DE", "w_min": 1.0, "w_max": None, "base": 16.0, "per_kg": 9.0},
    {"channel": "rail_europe", "origin": "CN", "dest": "DE", "w_min": 1.0, "w_max": None, "base": 20.0, "per_kg": 12.0},
    {"channel": "rail_europe", "origin": "CN", "dest": "GB", "w_min": 1.0, "w_max": None, "base": 22.0, "per_kg": 13.0},
]


async def seed():
    async with async_session() as db:
        admin = await db.execute(select(User).where(User.role == "admin").limit(1))
        admin_user = admin.scalar_one_or_none()
        if not admin_user:
            print("No admin user found. Please create an admin first.")
            return

        existing = await db.execute(select(ShippingChannel))
        if existing.scalars().first():
            print("Channels already seeded, skipping.")
        else:
            for ch in CHANNELS:
                db.add(ShippingChannel(
                    name=ch["name"],
                    code=ch["code"],
                    type=ch["type"],
                    description=ch["description"],
                ))
            await db.commit()
            print(f"Seeded {len(CHANNELS)} shipping channels.")

        existing_rates = await db.execute(select(RateCard).limit(1))
        if existing_rates.scalars().first():
            print("Rates already seeded, skipping.")
        else:
            channels_map = {}
            ch_result = await db.execute(select(ShippingChannel))
            for ch in ch_result.scalars().all():
                channels_map[ch.code] = ch.id

            for r in SAMPLE_RATES:
                db.add(RateCard(
                    channel_id=channels_map[r["channel"]],
                    origin_country=r["origin"],
                    dest_country=r["dest"],
                    weight_min=r["w_min"],
                    weight_max=r["w_max"],
                    base_price=r["base"],
                    price_per_kg=r["per_kg"],
                    currency="CNY",
                    effective_date=date(2025, 1, 1),
                    created_by=admin_user.id,
                ))
            await db.commit()
            print(f"Seeded {len(SAMPLE_RATES)} rate cards.")

        r = await get_redis()
        await r.flushdb()
        print("Redis cache cleared.")


if __name__ == "__main__":
    asyncio.run(seed())
