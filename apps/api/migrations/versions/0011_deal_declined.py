"""When the chosen replier said they cannot bring the piece. Optional column,
so that the deals that already existed have none.

A declined deal is no longer the live choice of its wanted: it also keeps when
its choice stopped holding, `withdrawn_at`, so that `deal_one_choice` lets the
organizer choose another reply without changing the index.

Revision ID: 0011
Revises: 0010
"""

from alembic import op

revision = "0011"
down_revision = "0010"


def upgrade() -> None:
    op.execute("alter table deal add column declined_at timestamptz")


def downgrade() -> None:
    op.execute("alter table deal drop column declined_at")
