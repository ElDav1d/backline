"""The specs of a piece: what to know about it to decide whether it fits. An
optional column: the pieces that already existed have none.

Revision ID: 0005
Revises: 0004
"""

from alembic import op

revision = "0005"
down_revision = "0004"


def upgrade() -> None:
    op.execute("alter table piece add column specs text")


def downgrade() -> None:
    op.execute("alter table piece drop column specs")
