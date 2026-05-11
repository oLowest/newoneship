from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.shipping import (
    ShippingCalculateRequest,
    ShippingCalculateResponse,
    ChannelListResponse,
    CountryListResponse,
    CountryItem,
)
from app.services.shipping_service import calculate_shipping, get_channels, get_countries

router = APIRouter(prefix="/shipping", tags=["Shipping"])


@router.post("/calculate", response_model=ShippingCalculateResponse)
async def calculate(
    request: ShippingCalculateRequest,
    db: AsyncSession = Depends(get_db),
):
    results = await calculate_shipping(
        db=db,
        origin_country=request.origin_country,
        dest_country=request.dest_country,
        weight=request.weight,
        channel_code=request.channel_code,
    )
    return ShippingCalculateResponse(
        query={
            "origin_country": request.origin_country,
            "dest_country": request.dest_country,
            "weight": request.weight,
        },
        results=results,
    )


@router.get("/channels", response_model=ChannelListResponse)
async def channels(db: AsyncSession = Depends(get_db)):
    items = await get_channels(db)
    return ChannelListResponse(channels=items)


@router.get("/countries", response_model=CountryListResponse)
async def countries():
    items = await get_countries()
    return CountryListResponse(countries=[CountryItem(**c) for c in items])
