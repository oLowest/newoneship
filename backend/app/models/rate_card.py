import uuid
from datetime import datetime, date

from sqlalchemy import String, Numeric, Date, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class RateCard(Base):
    __tablename__ = "rate_cards"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    channel_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("shipping_channels.id"), nullable=False)
    origin_country: Mapped[str] = mapped_column(String(50), nullable=False)
    dest_country: Mapped[str] = mapped_column(String(50), nullable=False)
    dest_zone: Mapped[str | None] = mapped_column(String(50))
    weight_min: Mapped[float] = mapped_column(Numeric(10, 3), nullable=False)
    weight_max: Mapped[float | None] = mapped_column(Numeric(10, 3))
    base_price: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)
    price_per_kg: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), nullable=False, default="CNY")
    effective_date: Mapped[date] = mapped_column(Date, nullable=False)
    expire_date: Mapped[date | None] = mapped_column(Date)
    created_by: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    excel_upload_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("excel_uploads.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    channel: Mapped["ShippingChannel"] = relationship("ShippingChannel", lazy="selectin")
    creator: Mapped["User"] = relationship("User", lazy="selectin")
    excel_upload: Mapped["ExcelUpload"] = relationship("ExcelUpload", lazy="selectin")
