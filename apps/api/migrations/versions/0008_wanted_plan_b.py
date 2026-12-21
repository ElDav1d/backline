"""The plan B of a wanted: which band of the lineup provides the piece, or the
venue does, or what is played with instead. Optional columns, so that the
wanted that already existed have none. The band has no foreign key because
adding one to a table that already exists touches data, which is for the
migrations specification to say: the use case checks that the band is of the
lineup, as it does when it sets who provides a piece.

`plan_b_played_with` is free text, and has its row in
`specs/public_page_decoys.csv`: it is private.

Revision ID: 0008
Revises: 0007
"""

from alembic import op

revision = "0008"
down_revision = "0007"


def upgrade() -> None:
    op.execute("alter table wanted add column plan_b_band_id bigint")
    op.execute("alter table wanted add column plan_b_venue boolean")
    op.execute("alter table wanted add column plan_b_played_with text")


def downgrade() -> None:
    op.execute("alter table wanted drop column plan_b_played_with")
    op.execute("alter table wanted drop column plan_b_venue")
    op.execute("alter table wanted drop column plan_b_band_id")
