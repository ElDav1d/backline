"""The final times of a deal: the time of delivery and the time of pickup, at
the venue, which whoever organizes sets with until when to reconfirm. And the
two times whoever rents the piece reconfirmed, so that a deal that was never
reconfirmed, which is cancelled once its deadline passes, is told apart from
one that was reconfirmed and whose times changed afterwards, which waits for
the new ones to be reconfirmed and is never cancelled for it (question 186 of
the plan). Optional columns, so that the rows that already existed have none.

Revision ID: 0012
Revises: 0011
"""

from alembic import op

revision = "0012"
down_revision = "0011"


def upgrade() -> None:
    op.execute("alter table deal add column delivery_time time")
    op.execute("alter table deal add column pickup_time time")
    op.execute("alter table deal add column reconfirmed_delivery_time time")
    op.execute("alter table deal add column reconfirmed_pickup_time time")


def downgrade() -> None:
    op.execute("alter table deal drop column reconfirmed_pickup_time")
    op.execute("alter table deal drop column reconfirmed_delivery_time")
    op.execute("alter table deal drop column pickup_time")
    op.execute("alter table deal drop column delivery_time")
