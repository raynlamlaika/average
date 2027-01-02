"""Create provider connections table.

Revision ID: 20270102_0001
Revises:
"""

from alembic import op
import sqlalchemy as sa

revision = "20270102_0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "provider_connections",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("user_id", sa.String(length=64), nullable=False),
        sa.Column("provider", sa.String(length=80), nullable=False),
        sa.Column("provider_account_id", sa.String(length=255), nullable=False),
        sa.Column("account_label", sa.String(length=255), nullable=True),
        sa.Column("scopes", sa.String(length=1000), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.UniqueConstraint(
            "user_id", "provider", "provider_account_id", name="uq_provider_connection_account"
        ),
    )
    op.create_index("ix_provider_connections_user_id", "provider_connections", ["user_id"])
    op.create_index("ix_provider_connections_provider", "provider_connections", ["provider"])


def downgrade() -> None:
    op.drop_index("ix_provider_connections_provider", table_name="provider_connections")
    op.drop_index("ix_provider_connections_user_id", table_name="provider_connections")
    op.drop_table("provider_connections")
