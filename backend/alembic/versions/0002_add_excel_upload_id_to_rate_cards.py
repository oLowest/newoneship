"""add excel_upload_id to rate_cards

Revision ID: 0002
Revises: 0001
Create Date: 2026-05-10
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0002"
down_revision: Union[str, None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("rate_cards", sa.Column("excel_upload_id", postgresql.UUID(as_uuid=True), nullable=True))
    op.create_foreign_key(None, "rate_cards", "excel_uploads", ["excel_upload_id"], ["id"])


def downgrade() -> None:
    op.drop_constraint(None, "rate_cards", type_="foreignkey")
    op.drop_column("rate_cards", "excel_upload_id")
