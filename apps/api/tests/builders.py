"""The constructors of the state a test prepares. They save it through the
ports of the repositories, into the database of this working copy's tests."""

from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import UTC, date, datetime, time
from decimal import Decimal

import psycopg
from psycopg import sql

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.adapters.postgres.deal_repository import PostgresDealRepository
from app.adapters.postgres.fact_repository import PostgresFactRepository
from app.adapters.postgres.gig_sheet_repository import PostgresGigSheetRepository
from app.adapters.postgres.sign_in_code_repository import (
    PostgresSignInCodeRepository,
)
from app.adapters.postgres.wanted_repository import PostgresWantedRepository
from app.application.gig_sheet import set_who_provides
from app.application.tokens import digest, new_token
from app.domain.deal import Deal
from app.domain.fact import Fact
from app.domain.gig_sheet import Band, GigSheet, Piece, Provider
from app.domain.wanted import PlanB, Reply, Wanted
from tools.database import database_name, database_url


def _connect() -> psycopg.Connection:
    # The same database the root conftest.py prepares for the tests.
    return psycopg.connect(database_url(database_name("tests")))


@dataclass(frozen=True)
class SavedGigSheet:
    gig_sheet: GigSheet
    bands: list[Band]
    pieces: list[Piece]


@dataclass(frozen=True)
class SavedWanted:
    gig_sheet: GigSheet
    wanted: Wanted
    replies: list[Reply]


@dataclass(frozen=True)
class SavedDeal:
    gig_sheet: GigSheet
    wanted: Wanted
    deal: Deal


class GigSheetBuilder:
    def __init__(self) -> None:
        self._organizer = "organizer@example.test"
        self._gig_date = date(2030, 2, 1)
        self._bands: list[str] = []
        self._pieces: list[tuple[str, str | None]] = []
        self._contact: tuple[str, str] | None = None
        self._address: str | None = None
        self._venue: tuple[str, str] | None = None

    def organized_by(self, email: str) -> GigSheetBuilder:
        self._organizer = email
        return self

    def on(self, gig_date: date) -> GigSheetBuilder:
        self._gig_date = gig_date
        return self

    def with_contact(self, name: str, phone: str = "611 111 111") -> GigSheetBuilder:
        """Whom to call: a reply is chosen only with it."""
        self._contact = (name, phone)
        return self

    def with_address(self, address: str) -> GigSheetBuilder:
        self._address = address
        return self

    def with_venue(self, venue: str, city: str) -> GigSheetBuilder:
        self._venue = (venue, city)
        return self

    def with_band(self, name: str) -> GigSheetBuilder:
        self._bands.append(name)
        return self

    def with_piece(self, name: str, specs: str | None = None) -> GigSheetBuilder:
        self._pieces.append((name, specs))
        return self

    def save(self) -> SavedGigSheet:
        with _connect() as connection:
            return self._save(PostgresGigSheetRepository(connection))

    def _save(self, gig_sheets: PostgresGigSheetRepository) -> SavedGigSheet:
        venue, city = self._venue or (None, None)
        gig_sheet = gig_sheets.add(
            link=new_token(),
            organizer=self._organizer,
            gig_date=self._gig_date,
            venue=venue,
            city=city,
            address=self._address,
            contact_name=None if self._contact is None else self._contact[0],
            contact_phone=None if self._contact is None else self._contact[1],
        )
        return SavedGigSheet(
            gig_sheet,
            [gig_sheets.add_band(gig_sheet.id, name) for name in self._bands],
            [
                gig_sheets.add_piece(gig_sheet.id, name, specs)
                for name, specs in self._pieces
            ],
        )


class WantedBuilder:
    def __init__(self) -> None:
        self._gig_sheet = GigSheetBuilder()
        self._piece = "combo"
        self._specs: str | None = None
        self._deadline = datetime(2030, 1, 20, tzinfo=UTC)
        self._replies: list[tuple[str, str, str, str, bool]] = []
        self._closed_at: datetime | None = None
        self._plan_b: PlanB | None = None
        self._saved_gig_sheet: GigSheet | None = None

    def of(self, gig_sheet: GigSheetBuilder) -> WantedBuilder:
        self._gig_sheet = gig_sheet
        return self

    def of_saved(self, gig_sheet: GigSheet) -> WantedBuilder:
        """On a gig sheet that is already saved, to have several wanted on it."""
        self._saved_gig_sheet = gig_sheet
        return self

    def for_piece(self, name: str, specs: str | None = None) -> WantedBuilder:
        self._piece = name
        self._specs = specs
        return self

    def closed_at(self, closed_at: datetime) -> WantedBuilder:
        self._closed_at = closed_at
        return self

    def with_plan_b(self, plan_b: PlanB) -> WantedBuilder:
        self._plan_b = plan_b
        return self

    def with_deadline(self, deadline: datetime) -> WantedBuilder:
        self._deadline = deadline
        return self

    def replied_by(
        self,
        email: str,
        *,
        piece: str = "combo",
        specs: str = "Modelo y medidas",
        price: str = "40.00",
        vouched: bool = False,
    ) -> WantedBuilder:
        self._replies.append((email, piece, specs, price, vouched))
        return self

    def save(self) -> SavedWanted:
        with _connect() as connection:
            return self._save(connection)

    def _save(self, connection: psycopg.Connection) -> SavedWanted:
        gig_sheets = PostgresGigSheetRepository(connection)
        if self._saved_gig_sheet is None:
            saved = self._gig_sheet.with_piece(self._piece, self._specs)._save(
                gig_sheets
            )
        else:
            saved = SavedGigSheet(
                self._saved_gig_sheet,
                [],
                [
                    gig_sheets.add_piece(
                        self._saved_gig_sheet.id, self._piece, self._specs
                    )
                ],
            )
        wanted = PostgresWantedRepository(connection)
        published = wanted.add(
            gig_sheet_id=saved.gig_sheet.id,
            piece_id=saved.pieces[-1].id,
            name=self._piece,
            deadline=self._deadline,
            plan_b=self._plan_b,
        )
        replies = [
            wanted.add_reply(
                published.id,
                email,
                piece=piece,
                specs=specs,
                price=Decimal(price),
                vouched=vouched,
            )
            for email, piece, specs, price, vouched in self._replies
        ]
        if self._closed_at is not None:
            wanted.close(published.id, self._closed_at)
        found = wanted.find(published.id)
        assert found is not None
        return SavedWanted(saved.gig_sheet, found, replies)


class DealBuilder:
    def __init__(self) -> None:
        self._wanted = WantedBuilder()
        self._supplier = "supplier@example.test"
        self._supplier_name = "Supplier A"
        self._accepted_at: datetime | None = None
        self._reconfirm_by: datetime | None = None
        self._times = (time(17, 0), time(0, 30))
        self._reconfirmed_at: datetime | None = None
        self._vouched = False
        self._reply_texts = ("combo", "Modelo y medidas")

    def of(self, wanted: WantedBuilder) -> DealBuilder:
        self._wanted = wanted
        return self

    def with_supplier(self, email: str) -> DealBuilder:
        self._supplier = email
        return self

    def named(self, name: str) -> DealBuilder:
        """The name whoever rents the piece gives when they accept."""
        self._supplier_name = name
        return self

    def replying(self, piece: str, specs: str) -> DealBuilder:
        """What whoever rents the piece wrote when they replied."""
        self._reply_texts = (piece, specs)
        return self

    def vouched(self) -> DealBuilder:
        """Somebody of the lineup knows whoever rents the piece."""
        self._vouched = True
        return self

    def accepted_by_both(self) -> DealBuilder:
        self._accepted_at = datetime(2030, 1, 1, tzinfo=UTC)
        return self

    def to_reconfirm_by(self, reconfirm_by: datetime) -> DealBuilder:
        """With final times, 17:00 and 0:30 unless `at` says others."""
        self._reconfirm_by = reconfirm_by
        return self

    def at(self, delivery: time, pickup: time) -> DealBuilder:
        self._times = (delivery, pickup)
        return self

    def reconfirmed_at(self, reconfirmed_at: datetime) -> DealBuilder:
        self._reconfirmed_at = reconfirmed_at
        return self

    def save(self) -> SavedDeal:
        with _connect() as connection:
            piece, specs = self._reply_texts
            replied = self._wanted.replied_by(
                self._supplier, piece=piece, specs=specs, vouched=self._vouched
            )
            saved = replied._save(connection)
            deals = PostgresDealRepository(connection)
            deal = deals.add(saved.wanted.id, saved.replies[-1].id)
            if self._accepted_at is not None:
                deals.accept_as_organizer(deal.id, self._accepted_at)
                deals.accept_as_supplier(
                    deal.id,
                    self._accepted_at,
                    name=self._supplier_name,
                    phone="600 000 000",
                )
            if self._reconfirm_by is not None:
                delivery, pickup = self._times
                deals.set_final_times(
                    deal.id,
                    delivery=delivery,
                    pickup=pickup,
                    reconfirm_by=self._reconfirm_by,
                )
            if self._reconfirmed_at is not None:
                deals.reconfirm(deal.id, self._reconfirmed_at)
            found = deals.find(deal.id)
            assert found is not None
            return SavedDeal(saved.gig_sheet, saved.wanted, found)


@contextmanager
def while_the_venue_is_set_to_provide(
    saved: SavedGigSheet, clock: FixedClock
) -> Iterator[None]:
    """Somebody with the link says that the venue provides the first piece, and
    their operation does not end until the block does: what the block asks for
    meanwhile is at once with it."""
    with _connect() as connection:
        set_who_provides(
            saved.gig_sheet.link,
            None,
            saved.pieces[0].id,
            Provider.VENUE,
            None,
            gig_sheets=PostgresGigSheetRepository(connection),
            wanted=PostgresWantedRepository(connection),
            deals=PostgresDealRepository(connection),
            mailer=Outbox(),
            clock=clock,
        )
        yield


def recorded_facts() -> list[Fact]:
    """The facts recorded, by the query of the product."""
    with _connect() as connection:
        return PostgresFactRepository(connection).recorded()


def wanted_still_to_notice(now: datetime) -> list[Wanted]:
    """What the deadline notices still read at `now`, by the query of the
    product."""
    with _connect() as connection:
        return PostgresWantedRepository(connection).past_deadline_not_noticed(now)


def addresses_of_replies(wanted_id: int) -> dict[int, str]:
    """The address of each reply of the wanted, by the query of the product:
    the one that reads them to tell whoever replied."""
    with _connect() as connection:
        replies = PostgresWantedRepository(connection).replies_of(wanted_id)
        return {reply.id: reply.email for reply in replies}


def address_of_deal_link(token: str) -> str | None:
    """The address the link of a deal keeps, by the query of the product that
    opens it, or `None` if the link is not kept."""
    with _connect() as connection:
        found = PostgresSignInCodeRepository(connection).find_deal_link(digest(token))
        return None if found is None else found.email


def everything_kept() -> str:
    """Every row of every table, as text. No query of the product reads them
    all, and a test of erasing has to show that nothing of what was erased is
    left anywhere, also in a table added later."""
    with _connect() as connection:
        tables = connection.execute(
            "select tablename from pg_tables where schemaname = 'public'"
        ).fetchall()
        return "\n".join(
            row[0]
            for (table,) in tables
            for row in connection.execute(
                sql.SQL("select kept::text from {} as kept").format(
                    sql.Identifier(table)
                )
            )
        )
