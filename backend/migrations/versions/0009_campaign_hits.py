"""Campaign hits: an anonymous count of visits to campaign links

One table behind the small page at /spicecraft/instagram-post-boost, which sends a
beacon here just before it forwards a phone to its store, and behind the "campaign links"
card of the admin analytics tab. No IP address, cookie or user agent is stored.

Revision ID: 3b7a91c2d5e8
Revises: 9c4e2b7d1f03
Create Date: 2026-12-06

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "3b7a91c2d5e8"
down_revision: Union[str, Sequence[str], None] = "9c4e2b7d1f03"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "campaign_hits",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("campaign", sa.String(length=40), nullable=False),
        sa.Column("store", sa.String(length=12), nullable=False),
        sa.Column("device", sa.String(length=8), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_campaign_hits_campaign", "campaign_hits", ["campaign"])
    op.create_index("ix_campaign_hits_created_at", "campaign_hits", ["created_at"])


def downgrade() -> None:
    op.drop_index("ix_campaign_hits_created_at", table_name="campaign_hits")
    op.drop_index("ix_campaign_hits_campaign", table_name="campaign_hits")
    op.drop_table("campaign_hits")
