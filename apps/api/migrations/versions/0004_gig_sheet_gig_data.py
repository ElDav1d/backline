"""The data of the gig in the gig sheet: the venue, its address, whom to
call and the times. They are optional columns: the gig sheets that already
existed have none of them.

Revision ID: 0004
Revises: 0003
"""

from alembic import op

revision = "0004"
down_revision = "0003"


def upgrade() -> None:
    op.execute("alter table gig_sheet add column venue text")
    op.execute("alter table gig_sheet add column address text")
    op.execute("alter table gig_sheet add column contact_name text")
    op.execute("alter table gig_sheet add column contact_phone text")
    op.execute("alter table gig_sheet add column soundcheck_time time")
    op.execute("alter table gig_sheet add column gig_time time")
    op.execute("alter table gig_sheet add column end_time time")


def downgrade() -> None:
    op.execute("alter table gig_sheet drop column end_time")
    op.execute("alter table gig_sheet drop column gig_time")
    op.execute("alter table gig_sheet drop column soundcheck_time")
    op.execute("alter table gig_sheet drop column contact_phone")
    op.execute("alter table gig_sheet drop column contact_name")
    op.execute("alter table gig_sheet drop column address")
    op.execute("alter table gig_sheet drop column venue")
