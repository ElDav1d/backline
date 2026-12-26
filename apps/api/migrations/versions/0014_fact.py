"""What happened in the product and when. The table holds no name, phone nor
email: its only text columns are limited to their values. The three ids are
numbers and not references, so that a fact stays when what it is about is
erased. A deal is cancelled once, so it has one cancellation at most.

Revision ID: 0014
Revises: 0013
"""

from alembic import op

revision = "0014"
down_revision = "0013"


def upgrade() -> None:
    op.execute(
        """
        create table fact (
            id bigint generated always as identity primary key,
            kind text not null check (kind in (
                'wanted_published', 'reply_received', 'reply_chosen',
                'deal_closed', 'deal_reconfirmed', 'deal_cancelled',
                'outcome_marked'
            )),
            at timestamptz not null,
            wanted_id bigint not null,
            reply_id bigint,
            deal_id bigint,
            who text check (who in ('organizer', 'supplier')),
            outcome text check (outcome in ('fulfilled', 'failed')),
            days_before_gig integer
        )
        """
    )
    op.execute(
        "create unique index fact_one_cancellation on fact (deal_id)"
        " where kind = 'deal_cancelled'"
    )


def downgrade() -> None:
    op.execute("drop table fact")
