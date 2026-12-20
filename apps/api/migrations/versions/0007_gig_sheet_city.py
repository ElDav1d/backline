"""The city where the gig is played, in the gig sheet. An optional column,
like the rest of the data of the gig: the table has no row to fill. Whoever
creates a gig sheet must write it, which the API asks.

Revision ID: 0007
Revises: 0006
"""

from alembic import op

revision = "0007"
down_revision = "0006"


def upgrade() -> None:
    op.execute("alter table gig_sheet add column city text")


def downgrade() -> None:
    op.execute("alter table gig_sheet drop column city")
