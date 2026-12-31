"""Takes out of the database what somebody asks to be erased. Nothing is marked
as erased and kept: it is deleted, or emptied of the name, phone and email."""

from dataclasses import dataclass
from datetime import date, datetime
from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

WANTED = "select id from wanted where gig_sheet_id = any(%(sheets)s)"
DEALS = f"select id from deal where wanted_id in ({WANTED})"
PIECES = "select id from piece where gig_sheet_id = any(%(sheets)s)"
# What hangs from a gig sheet, what points to another row first, and the gig
# sheet itself. The facts stay: they hold nobody's data.
OF_GIG_SHEETS = {
    "sign_in_code": f"delete from sign_in_code where deal_id in ({DEALS})",
    "deal": f"delete from deal where wanted_id in ({WANTED})",
    "reply": f"delete from reply where wanted_id in ({WANTED})",
    "wanted": "delete from wanted where gig_sheet_id = any(%(sheets)s)",
    "band_decision": f"delete from band_decision where piece_id in ({PIECES})",
    "piece": "delete from piece where gig_sheet_id = any(%(sheets)s)",
    "band": "delete from band where gig_sheet_id = any(%(sheets)s)",
    "gig_sheet": "delete from gig_sheet where id = any(%(sheets)s)",
}


@dataclass(frozen=True)
class SheetToErase:
    id: int
    gig_date: date
    venue: str | None


@dataclass(frozen=True)
class DealToEmpty:
    """A deal of somebody else's gig sheet where the erased person is whoever
    rents the piece."""

    gig_date: date
    venue: str | None
    # Whether both accepted it. If not, it stops holding.
    closed: bool


class PostgresErasureRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def gig_sheet_of_link(self, link: str) -> SheetToErase | None:
        with self._connection.cursor(row_factory=class_row(SheetToErase)) as cursor:
            return cursor.execute(
                "select id, gig_date, venue from gig_sheet where link = %s", (link,)
            ).fetchone()

    def gig_sheets_of(self, organizer: str, *, but: str) -> list[SheetToErase]:
        """The gig sheets `organizer` organizes, but for those whose link
        starts with `but`."""
        with self._connection.cursor(row_factory=class_row(SheetToErase)) as cursor:
            return cursor.execute(
                "select id, gig_date, venue from gig_sheet where organizer = %s"
                " and not starts_with(link, %s) order by gig_date, id",
                (organizer, but),
            ).fetchall()

    def count_gig_sheets_of(self, organizer: str) -> int:
        row = self._connection.execute(
            "select count(*) from gig_sheet where organizer = %s", (organizer,)
        ).fetchone()
        assert row is not None
        count: int = row[0]
        return count

    def erase_gig_sheets(self, sheets: list[int]) -> dict[str, int]:
        """Deletes the gig sheets with all that hangs from them, and says how
        many rows of each table went."""
        return {
            table: self._connection.execute(deletion, {"sheets": sheets}).rowcount
            for table, deletion in OF_GIG_SHEETS.items()
        }

    def deals_of_supplier(self, email: str) -> list[DealToEmpty]:
        with self._connection.cursor(row_factory=class_row(DealToEmpty)) as cursor:
            return cursor.execute(
                "select gig_sheet.gig_date, gig_sheet.venue,"
                " deal.supplier_accepted_at is not null as closed"
                " from deal join reply on reply.id = deal.reply_id"
                " join wanted on wanted.id = deal.wanted_id"
                " join gig_sheet on gig_sheet.id = wanted.gig_sheet_id"
                " where reply.email = %s order by gig_sheet.gig_date, deal.id",
                (email,),
            ).fetchall()

    def empty_deals_of_supplier(self, email: str, now: datetime) -> int:
        """Leaves what was agreed without the name, the phone and the email of
        `email`, and says how many replies it emptied. What either party wrote
        about the other goes too, as it may name them. A deal they had not
        accepted stops holding, as if they had said they cannot bring the
        piece, so that it is not chosen again."""
        theirs = "select id from reply where email = %(email)s"
        values = {"email": email, "now": now}
        self._connection.execute(
            "update deal set supplier_name = null, supplier_phone = null,"
            " organizer_outcome_note = null, supplier_outcome_note = null"
            f" where reply_id in ({theirs})",
            values,
        )
        self._connection.execute(
            "update deal set declined_at = coalesce(declined_at, %(now)s),"
            " withdrawn_at = coalesce(withdrawn_at, %(now)s)"
            f" where supplier_accepted_at is null and reply_id in ({theirs})",
            values,
        )
        return self._connection.execute(
            "update reply set email = '', piece = null, specs = null"
            " where email = %(email)s"
            " and exists (select 1 from deal where deal.reply_id = reply.id)",
            values,
        ).rowcount

    def erase_replies_of(self, email: str) -> int:
        """Deletes their replies that no deal points to. The ones a deal points
        to are emptied first, with `empty_deals_of_supplier`."""
        return self._connection.execute(
            "delete from reply where email = %s"
            " and not exists (select 1 from deal where deal.reply_id = reply.id)",
            (email,),
        ).rowcount

    def erase_sessions_of(self, email: str) -> int:
        return self._connection.execute(
            "delete from session where email = %s", (email,)
        ).rowcount

    def erase_codes_of(self, email: str) -> int:
        """Their sign-in codes and links, also the links of their deals."""
        return self._connection.execute(
            "delete from sign_in_code where email = %s", (email,)
        ).rowcount
