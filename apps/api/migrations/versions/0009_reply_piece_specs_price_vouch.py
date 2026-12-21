"""What whoever replies to a wanted says: the piece they have, how it is, what
they ask for it and whether somebody of the lineup knows them. Optional
columns, so that the replies that already existed have none.

`piece` and `specs` are free text, written by somebody who has not identified
themselves, and have their rows in `specs/public_page_decoys.csv`: they are
private. A reply is read by whoever organizes, never by the public page.

Revision ID: 0009
Revises: 0008
"""

from alembic import op

revision = "0009"
down_revision = "0008"


def upgrade() -> None:
    op.execute("alter table reply add column piece text")
    op.execute("alter table reply add column specs text")
    op.execute("alter table reply add column price numeric(9, 2)")
    op.execute("alter table reply add column vouched boolean")


def downgrade() -> None:
    op.execute("alter table reply drop column vouched")
    op.execute("alter table reply drop column price")
    op.execute("alter table reply drop column specs")
    op.execute("alter table reply drop column piece")
