from pydantic import BaseModel, Field


class ShippingCalculateRequest(BaseModel):
    origin_country: str = Field(..., min_length=2, max_length=50, examples=["CN"])
    dest_country: str = Field(..., min_length=2, max_length=50, examples=["US"])
    weight: float = Field(..., gt=0, le=99999, examples=[3.5])
    channel_code: str | None = Field(None, max_length=50, examples=["dhl_express"])


class ShippingResult(BaseModel):
    channel: str
    channel_code: str
    type: str
    base_price: float
    price_per_kg: float
    total_price: float
    currency: str


class ShippingCalculateResponse(BaseModel):
    query: dict
    results: list[ShippingResult]


class ChannelItem(BaseModel):
    code: str
    name: str
    type: str

    class Config:
        from_attributes = True


class ChannelListResponse(BaseModel):
    channels: list[ChannelItem]


class CountryItem(BaseModel):
    code: str
    name_zh: str
    name_en: str


class CountryListResponse(BaseModel):
    countries: list[CountryItem]
