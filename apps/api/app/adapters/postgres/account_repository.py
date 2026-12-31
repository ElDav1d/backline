"""PROTOTYPE (#563), not to be merged.

The accounts live in a schema of their own, `prototype`, which this repository
creates the first time it is used: there is no migration, and nothing of the
prototype is left in the tables of the product. `drop schema prototype cascade`
erases it all."""

from datetime import datetime
from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

from app.domain.account import Account, ListedWanted, Role, SentReply
from app.domain.deal import Outcome

ACCOUNT = "email, name, role, zone, password_hash, with_google"


class PostgresAccountRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection
        # Two requests at once on a database without the schema would both
        # try to create it.
        connection.execute("select pg_advisory_xact_lock(563)")
        connection.execute("create schema if not exists prototype")
        connection.execute(
            """
            create table if not exists prototype.account (
                email text primary key,
                name text not null,
                role text not null check (role in ('organizer', 'supplier')),
                zone text,
                password_hash text,
                with_google boolean not null,
                created_at timestamptz not null
            )
            """
        )

    def add(self, account: Account, created_at: datetime) -> None:
        self._connection.execute(
            f"insert into prototype.account ({ACCOUNT}, created_at)"
            " values (%s, %s, %s, %s, %s, %s, %s)",
            (
                account.email,
                account.name,
                account.role,
                account.zone,
                account.password_hash,
                account.with_google,
                created_at,
            ),
        )

    def remove_ending_in(self, ending: str) -> None:
        """Removes the example accounts, which share the end of their address.
        Only `tools.prototype_accounts` asks for it."""
        self._connection.execute(
            "delete from prototype.account where right(email, %s) = %s",
            (len(ending), ending),
        )

    def find(self, email: str) -> Account | None:
        row = self._connection.execute(
            f"select {ACCOUNT} from prototype.account where email = %s", (email,)
        ).fetchone()
        if row is None:
            return None
        return Account(
            email=row[0],
            name=row[1],
            role=Role(row[2]),
            zone=row[3],
            password_hash=row[4],
            with_google=row[5],
        )

    def outcomes_as_organizer(self, email: str) -> list[Outcome]:
        rows = self._connection.execute(
            "select deal.supplier_outcome from deal"
            " join wanted on wanted.id = deal.wanted_id"
            " join gig_sheet on gig_sheet.id = wanted.gig_sheet_id"
            " where gig_sheet.organizer = %s and deal.supplier_outcome is not null"
            " order by deal.supplier_outcome_at desc nulls last, deal.id desc",
            (email,),
        ).fetchall()
        return [Outcome(row[0]) for row in rows]

    def outcomes_as_supplier(self, email: str) -> list[Outcome]:
        rows = self._connection.execute(
            "select deal.organizer_outcome from deal"
            " join reply on reply.id = deal.reply_id"
            " where reply.email = %s and deal.organizer_outcome is not null"
            " order by deal.organizer_outcome_at desc nulls last, deal.id desc",
            (email,),
        ).fetchall()
        return [Outcome(row[0]) for row in rows]

    def replies_of(self, email: str) -> list[SentReply]:
        with self._connection.cursor(row_factory=class_row(SentReply)) as cursor:
            return cursor.execute(
                "select wanted.id as wanted_id, wanted.name as piece,"
                " gig_sheet.gig_date, gig_sheet.city, deal.id as deal_id"
                " from reply"
                " join wanted on wanted.id = reply.wanted_id"
                " join gig_sheet on gig_sheet.id = wanted.gig_sheet_id"
                " left join deal on deal.reply_id = reply.id"
                " and deal.withdrawn_at is null and deal.declined_at is null"
                " where reply.email = %s"
                " order by reply.id desc",
                (email,),
            ).fetchall()

    def open_wanted(self, now: datetime) -> list[ListedWanted]:
        with self._connection.cursor(row_factory=class_row(ListedWanted)) as cursor:
            return cursor.execute(
                "select wanted.id, wanted.name as piece, gig_sheet.gig_date,"
                " gig_sheet.venue, gig_sheet.city, wanted.deadline"
                " from wanted"
                " join gig_sheet on gig_sheet.id = wanted.gig_sheet_id"
                " where wanted.closed_at is null and wanted.deadline > %s"
                " and not exists (select 1 from deal where deal.wanted_id = wanted.id"
                " and deal.withdrawn_at is null and deal.declined_at is null)"
                " order by gig_sheet.gig_date, wanted.id",
                (now,),
            ).fetchall()
