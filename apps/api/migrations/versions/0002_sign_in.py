"""Signing in by email: the codes sent and the sessions they open.

Revision ID: 0002
Revises: 0001
"""

from alembic import op

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.execute(
        """
        create table sign_in_code (
            id bigint generated always as identity primary key,
            email text not null,
            origin text not null,
            code_digest text not null,
            link_digest text not null unique,
            created_at timestamptz not null,
            attempts integer not null default 0,
            used_at timestamptz
        )
        """
    )
    op.execute("create index on sign_in_code (email, created_at)")
    op.execute("create index on sign_in_code (origin, created_at)")
    op.execute(
        """
        create table session (
            token_digest text primary key,
            email text not null,
            last_used_at timestamptz not null
        )
        """
    )


def downgrade() -> None:
    op.execute("drop table session")
    op.execute("drop table sign_in_code")
