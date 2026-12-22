"""When the chosen replier said they cannot bring the piece, the name and the
phone they write when they accept, and which deal a link of the "you have been
chosen" email opens. Optional columns, so that the rows that already existed
have none.

A declined deal is no longer the live choice of its wanted: it also keeps when
its choice stopped holding, `withdrawn_at`, so that `deal_one_choice` lets the
organizer choose another reply without changing the index.

The link of a deal is a row of `sign_in_code`, so that its digest is kept, and
covered, where every other link's is. Its `deal_id` keeps it apart from the
links and codes of signing in: it opens that deal only, and never signs in by
the code nor counts towards asking for one.

Revision ID: 0011
Revises: 0010
"""

from alembic import op

revision = "0011"
down_revision = "0010"


def upgrade() -> None:
    op.execute("alter table deal add column declined_at timestamptz")
    op.execute("alter table deal add column supplier_name text")
    op.execute("alter table deal add column supplier_phone text")
    op.execute("alter table sign_in_code add column deal_id bigint")


def downgrade() -> None:
    op.execute("alter table sign_in_code drop column deal_id")
    op.execute("alter table deal drop column supplier_phone")
    op.execute("alter table deal drop column supplier_name")
    op.execute("alter table deal drop column declined_at")
