"""When each party marked the outcome of a deal and, if they said it failed,
why: the reasons they ticked from a closed list, and what they wrote. Optional
columns, so that the rows that already existed have none.

Revision ID: 0013
Revises: 0012
"""

from alembic import op

revision = "0013"
down_revision = "0012"


def upgrade() -> None:
    op.execute("alter table deal add column organizer_outcome_at timestamptz")
    op.execute("alter table deal add column organizer_outcome_reasons text[]")
    op.execute("alter table deal add column organizer_outcome_note text")
    op.execute("alter table deal add column supplier_outcome_at timestamptz")
    op.execute("alter table deal add column supplier_outcome_reasons text[]")
    op.execute("alter table deal add column supplier_outcome_note text")


def downgrade() -> None:
    op.execute("alter table deal drop column supplier_outcome_note")
    op.execute("alter table deal drop column supplier_outcome_reasons")
    op.execute("alter table deal drop column supplier_outcome_at")
    op.execute("alter table deal drop column organizer_outcome_note")
    op.execute("alter table deal drop column organizer_outcome_reasons")
    op.execute("alter table deal drop column organizer_outcome_at")
