from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.shipping_channel import ShippingChannel
from app.models.rate_card import RateCard
from app.schemas.shipping import ShippingResult
from app.utils.redis import cache_get, cache_set

COUNTRIES = [
    {"code": "CN", "name_zh": "中国", "name_en": "China"},
    {"code": "US", "name_zh": "美国", "name_en": "United States"},
    {"code": "GB", "name_zh": "英国", "name_en": "United Kingdom"},
    {"code": "DE", "name_zh": "德国", "name_en": "Germany"},
    {"code": "FR", "name_zh": "法国", "name_en": "France"},
    {"code": "JP", "name_zh": "日本", "name_en": "Japan"},
    {"code": "KR", "name_zh": "韩国", "name_en": "South Korea"},
    {"code": "AU", "name_zh": "澳大利亚", "name_en": "Australia"},
    {"code": "CA", "name_zh": "加拿大", "name_en": "Canada"},
    {"code": "BR", "name_zh": "巴西", "name_en": "Brazil"},
    {"code": "SG", "name_zh": "新加坡", "name_en": "Singapore"},
    {"code": "MY", "name_zh": "马来西亚", "name_en": "Malaysia"},
    {"code": "TH", "name_zh": "泰国", "name_en": "Thailand"},
    {"code": "ID", "name_zh": "印度尼西亚", "name_en": "Indonesia"},
    {"code": "PH", "name_zh": "菲律宾", "name_en": "Philippines"},
    {"code": "VN", "name_zh": "越南", "name_en": "Vietnam"},
    {"code": "IN", "name_zh": "印度", "name_en": "India"},
    {"code": "RU", "name_zh": "俄罗斯", "name_en": "Russia"},
    {"code": "AE", "name_zh": "阿联酋", "name_en": "United Arab Emirates"},
    {"code": "SA", "name_zh": "沙特阿拉伯", "name_en": "Saudi Arabia"},
]


async def get_channels(db: AsyncSession) -> list[dict]:
    stmt = select(ShippingChannel).where(ShippingChannel.is_active == True).order_by(ShippingChannel.type, ShippingChannel.name)
    result = await db.execute(stmt)
    channels = result.scalars().all()
    return [{"code": ch.code, "name": ch.name, "type": ch.type} for ch in channels]


async def get_countries() -> list[dict]:
    return COUNTRIES


async def calculate_shipping(
    db: AsyncSession,
    origin_country: str,
    dest_country: str,
    weight: float,
    channel_code: str | None = None,
) -> list[ShippingResult]:
    origin = origin_country.upper()
    dest = dest_country.upper()

    cache_key = f"rate:calc:{origin}:{dest}:{weight}" + (f":{channel_code}" if channel_code else "")
    cached = await cache_get(cache_key)
    if cached is not None:
        return [ShippingResult(**item) for item in cached]

    stmt = (
        select(RateCard, ShippingChannel)
        .join(ShippingChannel, RateCard.channel_id == ShippingChannel.id)
        .where(
            ShippingChannel.is_active == True,
            RateCard.origin_country == origin,
            RateCard.dest_country == dest,
            RateCard.weight_min <= weight,
            or_(RateCard.weight_max >= weight, RateCard.weight_max.is_(None)),
        )
    )

    if channel_code:
        stmt = stmt.where(ShippingChannel.code == channel_code)

    result = await db.execute(stmt)
    rows = result.all()

    results: list[ShippingResult] = []
    for rate, channel in rows:
        total = round(float(rate.base_price) + weight * float(rate.price_per_kg), 2)
        results.append(ShippingResult(
            channel=channel.name,
            channel_code=channel.code,
            type=channel.type,
            base_price=float(rate.base_price),
            price_per_kg=float(rate.price_per_kg),
            total_price=total,
            currency=rate.currency,
        ))

    cache_data = [r.model_dump() for r in results]
    await cache_set(cache_key, cache_data, ttl=300)

    return results
