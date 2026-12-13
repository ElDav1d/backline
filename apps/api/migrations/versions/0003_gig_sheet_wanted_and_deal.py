"""The gig sheet, the wanted and the deal: what the permissions need to tell
who asks and what state each thing is in. Every table with someone's data
keeps whose it is.

Revision ID: 0003
Revises: 0002
"""

from alembic import op

revision = "0003"
down_revision = "0002"


def upgrade() -> None:
    op.execute(
        """
        create table gig_sheet (
            id bigint generated always as identity primary key,
            link text not null unique,
            organizer text not null,
            gig_date date not null
        )
        """
    )
    op.execute(
        """
        create table band (
            id bigint generated always as identity primary key,
            gig_sheet_id bigint not null references gig_sheet,
            name text not null
        )
        """
    )
    op.execute(
        """
        create table piece (
            id bigint generated always as identity primary key,
            gig_sheet_id bigint not null references gig_sheet,
            name text not null,
            provided_by text check (provided_by in ('band', 'venue')),
            band_id bigint references band,
            check ((provided_by = 'band') = (band_id is not null))
        )
        """
    )
    op.execute(
        """
        create table band_decision (
            piece_id bigint not null references piece,
            band_id bigint not null references band,
            decision text not null
                check (decision in ('accepts_shared', 'brings_own')),
            declared_by text not null,
            primary key (piece_id, band_id)
        )
        """
    )
    op.execute(
        """
        create table wanted (
            id bigint generated always as identity primary key,
            gig_sheet_id bigint not null references gig_sheet,
            piece_id bigint not null references piece,
            name text not null,
            deadline timestamptz not null,
            closed_at timestamptz
        )
        """
    )
    op.execute(
        """
        create table reply (
            id bigint generated always as identity primary key,
            wanted_id bigint not null references wanted,
            email text not null
        )
        """
    )
    op.execute(
        """
        create table deal (
            id bigint generated always as identity primary key,
            wanted_id bigint not null references wanted,
            reply_id bigint not null references reply,
            withdrawn_at timestamptz,
            organizer_accepted_at timestamptz,
            supplier_accepted_at timestamptz,
            reconfirm_by timestamptz,
            reconfirmed_at timestamptz,
            cancelled_at timestamptz,
            organizer_outcome text
                check (organizer_outcome in ('fulfilled', 'failed')),
            supplier_outcome text
                check (supplier_outcome in ('fulfilled', 'failed'))
        )
        """
    )
    # A wanted has one chosen reply at most, even with two choices at once.
    op.execute(
        "create unique index deal_one_choice on deal (wanted_id)"
        " where withdrawn_at is null"
    )


def downgrade() -> None:
    op.execute("drop table deal")
    op.execute("drop table reply")
    op.execute("drop table wanted")
    op.execute("drop table band_decision")
    op.execute("drop table piece")
    op.execute("drop table band")
    op.execute("drop table gig_sheet")
