"""PROTOTYPE (#563), not to be merged. Loads and removes the example accounts
the prototype is walked with: whoever organizes and whoever rents, one in each
state of the reputation, with the past deals that give it to them, and a few
wanted that are open for the public list.

uv run python -m tools.prototype_accounts load
uv run python -m tools.prototype_accounts remove

They go into the database of `DATABASE_URL`. Loading them again removes the
ones there were first. Every band, venue and person in them is invented.
"""

import os
import sys
from dataclasses import dataclass
from datetime import datetime, time, timedelta
from decimal import Decimal

import psycopg

from app.adapters.clock import SystemClock
from app.adapters.postgres.account_repository import PostgresAccountRepository
from app.adapters.postgres.deal_repository import PostgresDealRepository
from app.adapters.postgres.example_repository import PostgresExampleRepository
from app.adapters.postgres.gig_sheet_repository import PostgresGigSheetRepository
from app.adapters.postgres.wanted_repository import PostgresWantedRepository
from app.application.passwords import hash_password
from app.application.ports import Clock
from app.application.time_zone import gig_time_zone
from app.application.tokens import new_token
from app.domain.account import Account, Role
from app.domain.deal import Marking, Outcome, Reason
from app.domain.wanted import PlanB

# How the link of each gig sheet of the prototype starts, and how the address
# of each account ends: it is how `remove` finds them.
LINK_PREFIX = "prototipo-"
ADDRESS_ENDING = "@ejemplo.test"
# The password of every example account. It is not a secret: the accounts
# only exist locally.
PASSWORD = "prototipo-563"


@dataclass(frozen=True)
class ExampleAccount:
    address: str
    name: str
    role: Role
    zone: str | None = None

    @property
    def email(self) -> str:
        return self.address + ADDRESS_ENDING


ORGANIZER_TRUSTED = ExampleAccount("organiza-bien", "Olmo", Role.ORGANIZER)
ORGANIZER_UNKNOWN = ExampleAccount("organiza-nueva", "Vera", Role.ORGANIZER)
ORGANIZER_QUESTIONED = ExampleAccount("organiza-mal", "Tasio", Role.ORGANIZER)
SUPPLIER_TRUSTED = ExampleAccount("alquila-bien", "Nela", Role.SUPPLIER, "Valencia")
SUPPLIER_UNKNOWN = ExampleAccount("alquila-nuevo", "Bruno", Role.SUPPLIER, "Murcia")
SUPPLIER_QUESTIONED = ExampleAccount("alquila-mal", "Cleo", Role.SUPPLIER, "Alicante")
ACCOUNTS = (
    ORGANIZER_TRUSTED,
    ORGANIZER_UNKNOWN,
    ORGANIZER_QUESTIONED,
    SUPPLIER_TRUSTED,
    SUPPLIER_UNKNOWN,
    SUPPLIER_QUESTIONED,
)


@dataclass(frozen=True)
class ExampleGig:
    organizer: ExampleAccount
    venue: str
    city: str
    piece: str
    specs: str


@dataclass(frozen=True)
class PastDeal:
    gig: ExampleGig
    supplier: ExampleAccount
    # What each party said of the other after the gig.
    by_organizer: Marking
    by_supplier: Marking


FULFILLED = Marking(Outcome.FULFILLED)
PAST_DEALS = (
    PastDeal(
        ExampleGig(
            ORGANIZER_TRUSTED,
            "Sala Farola Torcida (ejemplo)",
            "Murcia",
            "Pantalla de bajo",
            "4×10, a 8 Ω",
        ),
        SUPPLIER_TRUSTED,
        FULFILLED,
        FULFILLED,
    ),
    PastDeal(
        ExampleGig(
            ORGANIZER_TRUSTED,
            "Sala Boya Torcida (ejemplo)",
            "Alicante",
            "Combo de guitarra",
            "2×12, a válvulas",
        ),
        SUPPLIER_TRUSTED,
        FULFILLED,
        FULFILLED,
    ),
    PastDeal(
        ExampleGig(
            ORGANIZER_TRUSTED,
            "Sala Medusa Coja (ejemplo)",
            "Valencia",
            "Base de batería",
            "Bombo de 22, dos timbales y sus herrajes",
        ),
        SUPPLIER_QUESTIONED,
        Marking(Outcome.FAILED, (Reason.PIECE_NOT_BROUGHT,)),
        FULFILLED,
    ),
    PastDeal(
        ExampleGig(
            ORGANIZER_QUESTIONED,
            "Sala Ancla Roma (ejemplo)",
            "Valencia",
            "Cabezal de bajo",
            "300 W, a transistores",
        ),
        SUPPLIER_TRUSTED,
        FULFILLED,
        Marking(Outcome.FAILED, (Reason.NOT_PAID,)),
    ),
)
# The gigs to come with an open wanted, for the public list. The second one
# already has a reply of whoever is new at renting.
OPEN_WANTED = (
    ExampleGig(
        ORGANIZER_TRUSTED,
        "Sala Medusa Coja (ejemplo)",
        "Valencia",
        "Combo de guitarra",
        "2×12, a válvulas",
    ),
    ExampleGig(
        ORGANIZER_UNKNOWN,
        "Sala Farola Torcida (ejemplo)",
        "Murcia",
        "Pantalla de bajo",
        "4×10, a 8 Ω",
    ),
    ExampleGig(
        ORGANIZER_UNKNOWN,
        "Sala Boya Torcida (ejemplo)",
        "Alicante",
        "Base de batería",
        "Bombo de 22, dos timbales y sus herrajes",
    ),
    ExampleGig(
        ORGANIZER_QUESTIONED,
        "Sala Ancla Roma (ejemplo)",
        "Valencia",
        "Cabezal de bajo",
        "300 W o más",
    ),
    ExampleGig(
        ORGANIZER_TRUSTED,
        "Sala Timón Suelto (ejemplo)",
        "Cádiz",
        "Pantalla de guitarra",
        "4×12, a 16 Ω",
    ),
)
REPLIED_BY_THE_NEW_ONE = 1

DAYS_AHEAD = 21
DEADLINE_DAYS_BEFORE = 5
# How far back the past deals are, the latest first, a week apart.
DAYS_AGO = 14


def load(database_url: str, clock: Clock) -> None:
    now = clock.now()
    with psycopg.connect(database_url) as connection:
        _remove(connection)
        accounts = PostgresAccountRepository(connection)
        kept = hash_password(PASSWORD)
        for each in ACCOUNTS:
            accounts.add(
                Account(
                    email=each.email,
                    name=each.name,
                    role=each.role,
                    zone=each.zone,
                    password_hash=kept,
                    with_google=False,
                ),
                now,
            )
        for position, past in enumerate(PAST_DEALS):
            _add_past_deal(
                connection, past, now - timedelta(days=DAYS_AGO + 7 * position)
            )
        for position, gig in enumerate(OPEN_WANTED):
            wanted_id = _add_wanted(
                connection, gig, now + timedelta(days=DAYS_AHEAD + 2 * position)
            )
            if position == REPLIED_BY_THE_NEW_ONE:
                _add_reply(connection, wanted_id, SUPPLIER_UNKNOWN.email, gig)


def remove(database_url: str) -> None:
    with psycopg.connect(database_url) as connection:
        _remove(connection)


def _remove(connection: psycopg.Connection) -> None:
    PostgresExampleRepository(connection, LINK_PREFIX).remove()
    PostgresAccountRepository(connection).remove_ending_in(ADDRESS_ENDING)


def _add_wanted(connection: psycopg.Connection, gig: ExampleGig, on: datetime) -> int:
    """A gig on that day with its wanted, and returns the id of the wanted."""
    gig_sheets = PostgresGigSheetRepository(connection)
    gig_sheet = gig_sheets.add(
        link=LINK_PREFIX + new_token(),
        organizer=gig.organizer.email,
        gig_date=on.date(),
        venue=gig.venue,
        city=gig.city,
        address="Calle del Ejemplo, 1",
        contact_name=gig.organizer.name,
        # Nobody has this phone: «Llamar» rings no one.
        contact_phone="000 000 000",
        soundcheck_time=time(18, 30),
        gig_time=time(21, 0),
        end_time=time(23, 30),
    )
    piece = gig_sheets.add_piece(gig_sheet.id, gig.piece, gig.specs)
    wanted = PostgresWantedRepository(connection).add(
        gig_sheet_id=gig_sheet.id,
        piece_id=piece.id,
        name=piece.name,
        deadline=datetime.combine(
            on.date() - timedelta(days=DEADLINE_DAYS_BEFORE),
            time(23, 59),
            gig_time_zone(gig_sheet),
        ),
        plan_b=PlanB(played_with="lo que haya en el local"),
    )
    return wanted.id


def _add_reply(
    connection: psycopg.Connection, wanted_id: int, email: str, gig: ExampleGig
) -> int:
    reply = PostgresWantedRepository(connection).add_reply(
        wanted_id,
        email,
        piece=gig.piece,
        specs=gig.specs,
        price=Decimal(40),
        vouched=False,
    )
    return reply.id


def _add_past_deal(
    connection: psycopg.Connection, past: PastDeal, gig_day: datetime
) -> None:
    """A deal both accepted, whose gig was on that day, and what each party
    said of the other the day after."""
    wanted_id = _add_wanted(connection, past.gig, gig_day)
    reply_id = _add_reply(connection, wanted_id, past.supplier.email, past.gig)
    deals = PostgresDealRepository(connection)
    deal = deals.add(wanted_id, reply_id)
    accepted_at = gig_day - timedelta(days=DEADLINE_DAYS_BEFORE + 1)
    deals.accept_as_organizer(deal.id, accepted_at)
    deals.accept_as_supplier(
        deal.id, accepted_at, name=past.supplier.name, phone="000 000 000"
    )
    marked_at = gig_day + timedelta(days=1)
    deals.mark_outcome_as_organizer(deal.id, past.by_organizer, marked_at)
    deals.mark_outcome_as_supplier(deal.id, past.by_supplier, marked_at)


def main() -> None:
    match sys.argv[1:]:
        case ["load"]:
            load(os.environ["DATABASE_URL"], SystemClock())
            print(f"Cuentas de ejemplo cargadas. La contraseña de todas: {PASSWORD}")
            print("\n".join(f"  {each.email}  ({each.name})" for each in ACCOUNTS))
        case ["remove"]:
            remove(os.environ["DATABASE_URL"])
            print("Cuentas de ejemplo borradas.")
        case _:
            sys.exit("Uso: python -m tools.prototype_accounts load | remove")


if __name__ == "__main__":
    main()
