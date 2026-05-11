from datetime import date
from pydantic import BaseModel, Field


class RateUploadResponse(BaseModel):
    upload_id: str
    message: str


class UploadRecordItem(BaseModel):
    id: str
    filename: str
    uploaded_by_name: str
    status: str
    total_rows: int
    success_rows: int
    error_details: list | None = None
    created_at: str

    class Config:
        from_attributes = True


class UploadListResponse(BaseModel):
    items: list[UploadRecordItem]
    total: int
    page: int
    page_size: int


class RateCardItem(BaseModel):
    id: str
    channel_code: str
    channel_name: str
    origin_country: str
    dest_country: str
    dest_zone: str | None = None
    weight_min: float
    weight_max: float | None = None
    base_price: float
    price_per_kg: float
    currency: str
    effective_date: str
    expire_date: str | None = None
    excel_upload_id: str | None = None
    created_at: str

    class Config:
        from_attributes = True


class RateListResponse(BaseModel):
    items: list[RateCardItem]
    total: int
    page: int
    page_size: int


class RateUpdateRequest(BaseModel):
    channel_code: str | None = Field(None, max_length=50)
    origin_country: str | None = Field(None, max_length=50)
    dest_country: str | None = Field(None, max_length=50)
    dest_zone: str | None = Field(None, max_length=50)
    weight_min: float | None = Field(None, gt=0)
    weight_max: float | None = None
    base_price: float | None = Field(None, ge=0)
    price_per_kg: float | None = Field(None, ge=0)
    currency: str | None = Field(None, max_length=3)
    effective_date: date | None = None
    expire_date: date | None = None


class BatchExpireRequest(BaseModel):
    upload_id: str


class BatchExpireResponse(BaseModel):
    expired_count: int
    message: str
