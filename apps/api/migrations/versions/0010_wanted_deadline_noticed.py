"""When the deadline notices dealt with the wanted whose deadline passed: its
organizer was told that it passed with no deal, or its chosen deal was closed
and there was nothing to tell. A wanted is dealt with once: without a value, it
was not yet. Optional column, so that the wanted that already existed have none.

Revision ID: 0010
Revises: 0009
"""

from alembic import op

revision = "0010"
down_revision = "0009"


def upgrade() -> None:
    op.execute("alter table wanted add column deadline_noticed_at timestamptz")


def downgrade() -> None:
    op.execute("alter table wanted drop column deadline_noticed_at")
