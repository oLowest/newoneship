import uuid
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select, func, delete, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.rate_card import RateCard
from app.models.excel_upload import ExcelUpload
from app.models.shipping_channel import ShippingChannel
from app.schemas.admin import (
    RateUploadResponse,
    UploadListResponse,
    UploadRecordItem,
    RateListResponse,
    RateCardItem,
    RateUpdateRequest,
    BatchExpireRequest,
    BatchExpireResponse,
)
from app.services.excel_service import parse_and_import, generate_template
from app.utils.dependencies import require_admin

router = APIRouter(prefix="/admin/rates", tags=["Admin"])


@router.post("/upload", response_model=RateUploadResponse)
async def upload_excel(
    file: UploadFile = File(...),
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    if not file.filename or not file.filename.endswith((".xlsx", ".xls")):
        raise HTTPException(status_code=400, detail="Only .xlsx or .xls files are accepted")

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    result = await parse_and_import(
        db=db,
        file_content=content,
        filename=file.filename,
        uploaded_by=current_user.id,
    )
    return result


@router.get("/template")
async def download_template():
    buf = generate_template()
    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=shipping_rate_template.xlsx"},
    )


@router.get("/uploads", response_model=UploadListResponse)
async def list_uploads(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    count_stmt = select(func.count()).select_from(ExcelUpload)
    total = (await db.execute(count_stmt)).scalar() or 0

    stmt = (
        select(ExcelUpload, User.full_name)
        .join(User, ExcelUpload.uploaded_by == User.id)
        .order_by(ExcelUpload.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    result = await db.execute(stmt)
    rows = result.all()

    items = []
    for upload, uploader_name in rows:
        items.append(UploadRecordItem(
            id=str(upload.id),
            filename=upload.filename,
            uploaded_by_name=uploader_name,
            status=upload.status,
            total_rows=upload.total_rows,
            success_rows=upload.success_rows,
            error_details=upload.error_details,
            created_at=upload.created_at.isoformat() if upload.created_at else "",
        ))

    return UploadListResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("", response_model=RateListResponse)
async def list_rates(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    channel_code: str | None = Query(None),
    dest_country: str | None = Query(None),
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    base_query = select(RateCard).join(ShippingChannel)
    count_query = select(func.count()).select_from(RateCard).join(ShippingChannel)

    if channel_code:
        base_query = base_query.where(ShippingChannel.code == channel_code)
        count_query = count_query.where(ShippingChannel.code == channel_code)
    if dest_country:
        base_query = base_query.where(RateCard.dest_country == dest_country.upper())
        count_query = count_query.where(RateCard.dest_country == dest_country.upper())

    total = (await db.execute(count_query)).scalar() or 0

    stmt = (
        base_query
        .order_by(RateCard.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    result = await db.execute(stmt)
    rates = result.scalars().all()

    items = [
        RateCardItem(
            id=str(r.id),
            channel_code=r.channel.code,
            channel_name=r.channel.name,
            origin_country=r.origin_country,
            dest_country=r.dest_country,
            dest_zone=r.dest_zone,
            weight_min=float(r.weight_min),
            weight_max=float(r.weight_max) if r.weight_max is not None else None,
            base_price=float(r.base_price),
            price_per_kg=float(r.price_per_kg),
            currency=r.currency,
            effective_date=r.effective_date.isoformat() if r.effective_date else "",
            expire_date=r.expire_date.isoformat() if r.expire_date else None,
            excel_upload_id=str(r.excel_upload_id) if r.excel_upload_id else None,
            created_at=r.created_at.isoformat() if r.created_at else "",
        )
        for r in rates
    ]

    return RateListResponse(items=items, total=total, page=page, page_size=page_size)


@router.put("/{rate_id}")
async def update_rate(
    rate_id: str,
    body: RateUpdateRequest,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    try:
        uid = uuid.UUID(rate_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Rate not found")

    stmt = select(RateCard).where(RateCard.id == uid)
    result = await db.execute(stmt)
    rate = result.scalar_one_or_none()
    if not rate:
        raise HTTPException(status_code=404, detail="Rate not found")

    if body.channel_code:
        ch_stmt = select(ShippingChannel).where(ShippingChannel.code == body.channel_code)
        ch_result = await db.execute(ch_stmt)
        channel = ch_result.scalar_one_or_none()
        if not channel:
            raise HTTPException(status_code=400, detail=f"Unknown channel code: {body.channel_code}")
        rate.channel_id = channel.id

    update_data = body.model_dump(exclude_unset=True, exclude={"channel_code"})
    for key, value in update_data.items():
        if value is not None:
            setattr(rate, key, value)

    await db.commit()
    return {"message": "Rate updated successfully"}


@router.delete("/{rate_id}")
async def delete_rate(
    rate_id: str,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    try:
        uid = uuid.UUID(rate_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Rate not found")

    stmt = select(RateCard).where(RateCard.id == uid)
    result = await db.execute(stmt)
    rate = result.scalar_one_or_none()
    if not rate:
        raise HTTPException(status_code=404, detail="Rate not found")

    await db.delete(rate)
    await db.commit()
    return {"message": "Rate deleted successfully"}


@router.post("/expire", response_model=BatchExpireResponse)
async def batch_expire(
    body: BatchExpireRequest,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    try:
        upload_uid = uuid.UUID(body.upload_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid upload_id")

    upload_stmt = select(ExcelUpload).where(ExcelUpload.id == upload_uid)
    upload_result = await db.execute(upload_stmt)
    if not upload_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Upload record not found")

    today = date.today()
    stmt = (
        update(RateCard)
        .where(RateCard.excel_upload_id == upload_uid, RateCard.expire_date.is_(None))
        .values(expire_date=today)
    )
    result = await db.execute(stmt)
    await db.commit()

    from app.utils.redis import cache_delete
    await cache_delete("rate:calc:*")

    return BatchExpireResponse(expired_count=result.rowcount, message=f"Expired {result.rowcount} rate cards")
