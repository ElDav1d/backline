from datetime import date, time
from typing import Any

from psycopg import Connection
from psycopg.rows import class_row

from app.domain.gig_sheet import Band, BandDecision, GigSheet, Piece, Provider

GIG_SHEET = (
    "id, link, organizer, gig_date, venue, city, address, contact_name, contact_phone,"
    " soundcheck_time, gig_time, end_time"
)
PIECE = "id, name, provided_by, band_id, specs"


class PostgresGigSheetRepository:
    def __init__(self, connection: Connection[Any]) -> None:
        self._connection = connection

    def add(
        self,
        *,
        link: str,
        organizer: str,
        gig_date: date,
        venue: str | None = None,
        city: str | None = None,
        address: str | None = None,
        contact_name: str | None = None,
        contact_phone: str | None = None,
        soundcheck_time: time | None = None,
        gig_time: time | None = None,
        end_time: time | None = None,
    ) -> GigSheet:
        with self._connection.cursor(row_factory=class_row(GigSheet)) as cursor:
            added = cursor.execute(
                f"insert into gig_sheet ({GIG_SHEET.removeprefix('id, ')})"
                " values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"
                f" returning {GIG_SHEET}",
                (
                    link,
                    organizer,
                    gig_date,
                    venue,
                    city,
                    address,
                    contact_name,
                    contact_phone,
                    soundcheck_time,
                    gig_time,
                    end_time,
                ),
            ).fetchone()
        assert added is not None
        return added

    def find_by_link(self, link: str) -> GigSheet | None:
        with self._connection.cursor(row_factory=class_row(GigSheet)) as cursor:
            return cursor.execute(
                f"select {GIG_SHEET} from gig_sheet where link = %s", (link,)
            ).fetchone()

    def find(self, gig_sheet_id: int) -> GigSheet:
        with self._connection.cursor(row_factory=class_row(GigSheet)) as cursor:
            found = cursor.execute(
                f"select {GIG_SHEET} from gig_sheet where id = %s", (gig_sheet_id,)
            ).fetchone()
        assert found is not None
        return found

    def of_organizer(self, organizer: str) -> list[GigSheet]:
        with self._connection.cursor(row_factory=class_row(GigSheet)) as cursor:
            return cursor.execute(
                f"select {GIG_SHEET} from gig_sheet where organizer = %s"
                " order by gig_date, id",
                (organizer,),
            ).fetchall()

    def set_gig_date(self, gig_sheet_id: int, gig_date: date) -> None:
        self._connection.execute(
            "update gig_sheet set gig_date = %s where id = %s",
            (gig_date, gig_sheet_id),
        )

    def add_band(self, gig_sheet_id: int, name: str) -> Band:
        with self._connection.cursor(row_factory=class_row(Band)) as cursor:
            added = cursor.execute(
                "insert into band (gig_sheet_id, name) values (%s, %s)"
                " returning id, name",
                (gig_sheet_id, name),
            ).fetchone()
        assert added is not None
        return added

    def bands_of(self, gig_sheet_id: int) -> list[Band]:
        with self._connection.cursor(row_factory=class_row(Band)) as cursor:
            return cursor.execute(
                "select id, name from band where gig_sheet_id = %s order by id",
                (gig_sheet_id,),
            ).fetchall()

    def add_piece(self, gig_sheet_id: int, name: str, specs: str | None) -> Piece:
        with self._connection.cursor(row_factory=class_row(Piece)) as cursor:
            added = cursor.execute(
                "insert into piece (gig_sheet_id, name, specs) values (%s, %s, %s)"
                f" returning {PIECE}",
                (gig_sheet_id, name, specs),
            ).fetchone()
        assert added is not None
        return added

    def change_piece(self, piece_id: int, name: str, specs: str | None) -> None:
        self._connection.execute(
            "update piece set name = %s, specs = %s where id = %s",
            (name, specs, piece_id),
        )

    def pieces_of(self, gig_sheet_id: int) -> list[Piece]:
        with self._connection.cursor(row_factory=class_row(Piece)) as cursor:
            return cursor.execute(
                f"select {PIECE} from piece where gig_sheet_id = %s order by id",
                (gig_sheet_id,),
            ).fetchall()

    def set_provider(
        self, piece_id: int, provided_by: Provider | None, band_id: int | None
    ) -> None:
        self._connection.execute(
            "update piece set provided_by = %s, band_id = %s where id = %s",
            (provided_by, band_id, piece_id),
        )

    def decide(self, decision: BandDecision) -> None:
        self._connection.execute(
            "insert into band_decision (piece_id, band_id, decision, declared_by,"
            " declared_role, declared_at) values (%s, %s, %s, %s, %s, %s)"
            " on conflict (piece_id, band_id) do update"
            " set decision = excluded.decision, declared_by = excluded.declared_by,"
            " declared_role = excluded.declared_role,"
            " declared_at = excluded.declared_at",
            (
                decision.piece_id,
                decision.band_id,
                decision.decision,
                decision.declared_by,
                decision.declared_role,
                decision.declared_at,
            ),
        )

    def decisions_of(self, gig_sheet_id: int) -> list[BandDecision]:
        with self._connection.cursor(row_factory=class_row(BandDecision)) as cursor:
            return cursor.execute(
                "select band_decision.piece_id, band_decision.band_id,"
                " band_decision.decision, band_decision.declared_by,"
                " band_decision.declared_role, band_decision.declared_at"
                " from band_decision join piece on piece.id = band_decision.piece_id"
                " where piece.gig_sheet_id = %s"
                " order by band_decision.piece_id, band_decision.band_id",
                (gig_sheet_id,),
            ).fetchall()

    def clear_decisions(self, piece_id: int) -> None:
        self._connection.execute(
            "delete from band_decision where piece_id = %s", (piece_id,)
        )

    def lock_piece(self, piece_id: int) -> None:
        self._connection.execute(
            "select id from piece where id = %s for update", (piece_id,)
        )
