import uuid
import io
from datetime import date
from typing import Any

import openpyxl

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.shipping_channel import ShippingChannel
from app.models.rate_card import RateCard
from app.models.excel_upload import ExcelUpload
from app.utils.redis import cache_delete

HEADERS = ["渠道代码", "出发国", "目的国", "重量下限(kg)", "重量上限(kg)", "首重价(CNY)", "续重单价(CNY/kg)", "生效日期"]


def generate_template() -> io.BytesIO:
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "运费模板"
    ws.append(HEADERS)
    ws.append(["dhl_express", "CN", "US", 0.01, 2.0, 80, 35, "2025-01-01"])
    for col, width in enumerate([16, 10, 10, 14, 14, 14, 18, 14], start=1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(col)].width = width
    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return buf


async def parse_and_import(
    db: AsyncSession,
    file_content: bytes,
    filename: str,
    uploaded_by: uuid.UUID,
) -> dict:
    channels_map: dict[str, uuid.UUID] = {}
    ch_result = await db.execute(select(ShippingChannel))
    for ch in ch_result.scalars().all():
        channels_map[ch.code] = ch.id

    upload_record = ExcelUpload(
        filename=filename,
        uploaded_by=uploaded_by,
        status="processing",
        total_rows=0,
        success_rows=0,
    )
    db.add(upload_record)
    await db.flush()

    try:
        wb = openpyxl.load_workbook(io.BytesIO(file_content), data_only=True)
        ws = wb.active
    except Exception:
        upload_record.status = "failed"
        upload_record.error_details = [{"row": 0, "message": "Unable to parse Excel file"}]
        await db.commit()
        return {"upload_id": str(upload_record.id), "message": "Failed to parse Excel file"}

    rows_data = list(ws.iter_rows(min_row=2, values_only=True))
    total_rows = 0
    success_rows = 0
    errors: list[dict[str, Any]] = []

    for idx, row in enumerate(rows_data, start=2):
        if not row or all(cell is None for cell in row):
            continue
        total_rows += 1
        try:
            channel_code = str(row[0]).strip() if row[0] else None
            origin = str(row[1]).strip().upper() if row[1] else None
            dest = str(row[2]).strip().upper() if row[2] else None
            w_min = float(row[3]) if row[3] is not None else None
            w_max = float(row[4]) if row[4] is not None and str(row[4]).strip() != "" else None
            base = float(row[5]) if row[5] is not None else None
            per_kg = float(row[6]) if row[6] is not None else None

            effective_str = str(row[7]).strip() if row[7] else None
            effective_date = date.today()
            if effective_str:
                effective_date = date.fromisoformat(effective_str)

            if not channel_code or not origin or not dest or w_min is None or base is None or per_kg is None:
                errors.append({"row": idx, "message": "Missing required fields"})
                continue

            channel_id = channels_map.get(channel_code)
            if not channel_id:
                errors.append({"row": idx, "message": f"Unknown channel code: {channel_code}"})
                continue

            rate = RateCard(
                channel_id=channel_id,
                origin_country=origin,
                dest_country=dest,
                weight_min=w_min,
                weight_max=w_max,
                base_price=base,
                price_per_kg=per_kg,
                currency="CNY",
                effective_date=effective_date,
                created_by=uploaded_by,
                excel_upload_id=upload_record.id,
            )
            db.add(rate)
            success_rows += 1
        except Exception as e:
            errors.append({"row": idx, "message": str(e)})

    upload_record.total_rows = total_rows
    upload_record.success_rows = success_rows
    upload_record.status = "success" if success_rows > 0 else "failed"
    upload_record.error_details = errors if errors else None
    await db.commit()

    await cache_delete("rate:calc:*")

    return {"upload_id": str(upload_record.id), "message": f"Imported {success_rows}/{total_rows} rows"}
