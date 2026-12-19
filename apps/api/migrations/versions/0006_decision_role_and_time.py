"""What a band's decision also says: the role the person who said it has in
their band, and when they said it. Optional columns: the decisions that
already existed have neither.

Revision ID: 0006
Revises: 0005
"""

from alembic import op

revision = "0006"
down_revision = "0005"


def upgrade() -> None:
    op.execute("alter table band_decision add column declared_role text")
    op.execute("alter table band_decision add column declared_at timestamptz")


def downgrade() -> None:
    op.execute("alter table band_decision drop column declared_at")
    op.execute("alter table band_decision drop column declared_role")
