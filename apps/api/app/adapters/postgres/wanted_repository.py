from datetime import datetime
from decimal import Decimal
from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

from app.adapters.postgres.gig_sheet_repository import GIG_SHEET
from app.domain.gig_sheet import GigSheet
from app.domain.wanted import PlanB, Reply, Wanted

WANTED = (
    "id, gig_sheet_id, piece_id, name, deadline, closed_at, plan_b_band_id,"
    " plan_b_venue, plan_b_played_with"
)
# A reply from before they were asked has no piece, specs or price, and did not
# say whether anybody vouched for it.
REPLY = "id, wanted_id, email, piece, specs, price, coalesce(vouched, false) as vouched"

WANTED_COLUMNS = WANTED.split(", ")
GIG_SHEET_COLUMNS = GIG_SHEET.split(", ")
WANTED_WITH_GIG_SHEET = ", ".join(
    [f"wanted.{column}" for column in WANTED_COLUMNS]
    + [f"gig_sheet.{column}" for column in GIG_SHEET_COLUMNS]
)


class PostgresWantedRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def add(
        self,
        *,
        gig_sheet_id: int,
        piece_id: int,
        name: str,
        deadline: datetime,
        plan_b: PlanB | None = None,
    ) -> Wanted:
        with self._connection.cursor(row_factory=class_row(Wanted)) as cursor:
            added = cursor.execute(
                "insert into wanted (gig_sheet_id, piece_id, name, deadline,"
                " plan_b_band_id, plan_b_venue, plan_b_played_with)"
                f" values (%s, %s, %s, %s, %s, %s, %s) returning {WANTED}",
                (
                    gig_sheet_id,
                    piece_id,
                    name,
                    deadline,
                    plan_b.band_id if plan_b else None,
                    (plan_b.venue or None) if plan_b else None,
                    plan_b.played_with if plan_b else None,
                ),
            ).fetchone()
        assert added is not None
        return added

    def latest_of_piece(self, piece_id: int) -> Wanted | None:
        with self._connection.cursor(row_factory=class_row(Wanted)) as cursor:
            return cursor.execute(
                f"select {WANTED} from wanted where piece_id = %s"
                " order by id desc limit 1",
                (piece_id,),
            ).fetchone()

    def of_gig_sheet(self, gig_sheet_id: int) -> list[Wanted]:
        with self._connection.cursor(row_factory=class_row(Wanted)) as cursor:
            return cursor.execute(
                f"select {WANTED} from wanted where gig_sheet_id = %s order by id",
                (gig_sheet_id,),
            ).fetchall()

    def find(self, wanted_id: int) -> Wanted | None:
        with self._connection.cursor(row_factory=class_row(Wanted)) as cursor:
            return cursor.execute(
                f"select {WANTED} from wanted where id = %s", (wanted_id,)
            ).fetchone()

    def still_asked_for(self, now: datetime) -> list[tuple[Wanted, GigSheet]]:
        rows = self._connection.execute(
            f"select {WANTED_WITH_GIG_SHEET} from wanted"
            " join gig_sheet on gig_sheet.id = wanted.gig_sheet_id"
            " where wanted.closed_at is null and wanted.deadline > %s"
            " order by gig_sheet.gig_date, wanted.id",
            (now,),
        ).fetchall()
        # Both tables have an `id`: the columns are told apart by their place.
        until = len(WANTED_COLUMNS)
        return [
            (
                Wanted(**dict(zip(WANTED_COLUMNS, row[:until], strict=True))),
                GigSheet(**dict(zip(GIG_SHEET_COLUMNS, row[until:], strict=True))),
            )
            for row in rows
        ]

    def lock(self, wanted_id: int) -> None:
        self._connection.execute(
            "select id from wanted where id = %s for update", (wanted_id,)
        )

    def set_name(self, wanted_id: int, name: str) -> None:
        self._connection.execute(
            "update wanted set name = %s where id = %s", (name, wanted_id)
        )

    def set_deadline(self, wanted_id: int, deadline: datetime) -> None:
        self._connection.execute(
            "update wanted set deadline = %s where id = %s", (deadline, wanted_id)
        )

    def set_plan_b(self, wanted_id: int, plan_b: PlanB) -> None:
        self._connection.execute(
            "update wanted set plan_b_band_id = %s, plan_b_venue = %s,"
            " plan_b_played_with = %s where id = %s",
            (
                plan_b.band_id,
                plan_b.venue or None,
                plan_b.played_with,
                wanted_id,
            ),
        )

    def close(self, wanted_id: int, closed_at: datetime) -> None:
        self._connection.execute(
            "update wanted set closed_at = %s where id = %s", (closed_at, wanted_id)
        )

    def past_deadline_not_noticed(self, now: datetime) -> list[Wanted]:
        with self._connection.cursor(row_factory=class_row(Wanted)) as cursor:
            return cursor.execute(
                f"select {WANTED} from wanted where deadline <= %s"
                " and closed_at is null and deadline_noticed_at is null"
                " order by id for update skip locked",
                (now,),
            ).fetchall()

    def mark_deadline_noticed(self, wanted_id: int, noticed_at: datetime) -> None:
        self._connection.execute(
            "update wanted set deadline_noticed_at = %s where id = %s",
            (noticed_at, wanted_id),
        )

    def add_reply(
        self,
        wanted_id: int,
        email: str,
        *,
        piece: str,
        specs: str,
        price: Decimal,
        vouched: bool,
    ) -> Reply:
        with self._connection.cursor(row_factory=class_row(Reply)) as cursor:
            added = cursor.execute(
                "insert into reply (wanted_id, email, piece, specs, price, vouched)"
                f" values (%s, %s, %s, %s, %s, %s) returning {REPLY}",
                (wanted_id, email, piece, specs, price, vouched),
            ).fetchone()
        assert added is not None
        return added

    def replies_of(self, wanted_id: int) -> list[Reply]:
        with self._connection.cursor(row_factory=class_row(Reply)) as cursor:
            return cursor.execute(
                f"select {REPLY} from reply where wanted_id = %s order by id",
                (wanted_id,),
            ).fetchall()

    def forget_addresses(self, wanted_id: int, *, keep: int | None = None) -> None:
        # A reply a deal points to stays, as the deal needs it: only its
        # address goes, but for the one of `keep`, whose deal is closed.
        self._connection.execute(
            "delete from reply where wanted_id = %s"
            " and not exists (select 1 from deal where deal.reply_id = reply.id)",
            (wanted_id,),
        )
        self._connection.execute(
            "update reply set email = '' where wanted_id = %s"
            " and id is distinct from %s",
            (wanted_id, keep),
        )
        # The links of its deals still say what became of them, without the
        # address.
        self._connection.execute(
            "update sign_in_code set email = '' where deal_id in"
            " (select id from deal where wanted_id = %s)",
            (wanted_id,),
        )
