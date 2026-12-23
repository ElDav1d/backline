"""Loads and removes the example gigs the product is shown with.

uv run python -m tools.example_gigs load <email of whoever organizes them>
uv run python -m tools.example_gigs remove

They go into the database of `DATABASE_URL`. Loading them again removes the
ones there were first, so that a demo always starts from the same point and
with dates to come. Every band, venue and person in them is invented.
docs/agents/server.md, «Los conciertos de ejemplo».
"""

import os
import sys
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta

import psycopg

from app.adapters.clock import SystemClock
from app.adapters.postgres.example_repository import PostgresExampleRepository
from app.adapters.postgres.gig_sheet_repository import PostgresGigSheetRepository
from app.adapters.postgres.wanted_repository import PostgresWantedRepository
from app.application.ports import Clock
from app.application.time_zone import gig_time_zone
from app.application.tokens import new_token
from app.domain.gig_sheet import BandDecision, Decision, Provider
from app.domain.sign_in import normalize_email
from app.domain.wanted import PlanB

# How the link of an example starts, which is how `remove` finds it. The rest
# is as impossible to guess as any other link. The link of a real gig sheet
# starts like this once in 64^8 times.
LINK_PREFIX = "ejemplo-"

# The gigs are on a Friday, a Saturday and a Sunday, this many days away at
# least: time to publish, reply and close a deal before the deadline.
DAYS_AHEAD = 21
FRIDAY = 4
# How many days before its gig the deadline of the example wanted is.
DEADLINE_DAYS_BEFORE = 5

TRAVELLING = "Mudanza Perpetua"
HOST = "Persiana Coja"


@dataclass(frozen=True)
class ExamplePiece:
    name: str
    specs: str
    # The band that provides it, if one does.
    band: str | None = None
    by_venue: bool = False
    # The bands that say it fits them, and the one that brings its own.
    accepted_by: tuple[str, ...] = ()
    own_of: str | None = None
    # Its plan B, what it is played with, when it is already asked for.
    wanted_with_plan_b: str | None = None


@dataclass(frozen=True)
class ExampleGig:
    venue: str
    city: str
    address: str
    pieces: tuple[ExamplePiece, ...]


DRUM_KIT = ExamplePiece(
    "Base de batería",
    "Bombo de 22, dos timbales y sus herrajes. Sin caja ni platos",
    band=HOST,
    accepted_by=(TRAVELLING,),
)
GIGS = (
    ExampleGig(
        "Sala Farola Torcida (ejemplo)",
        "Murcia",
        "Calle del Ejemplo, 1",
        (
            DRUM_KIT,
            ExamplePiece(
                "Pantalla de bajo",
                "4×10, a 8 Ω",
                by_venue=True,
                accepted_by=(TRAVELLING, HOST),
            ),
        ),
    ),
    # The one of the script. The cabinet there is does not fit whoever travels,
    # so theirs travels until somebody of the city rents them one.
    ExampleGig(
        "Sala Boya Torcida (ejemplo)",
        "Alicante",
        "Calle del Ejemplo, 2",
        (
            DRUM_KIT,
            ExamplePiece(
                "Combo de guitarra",
                "2×12, a válvulas",
                band=HOST,
                accepted_by=(TRAVELLING,),
            ),
            ExamplePiece("Pantalla de bajo", "4×10, a 8 Ω", own_of=TRAVELLING),
        ),
    ),
    ExampleGig(
        "Sala Medusa Coja (ejemplo)",
        "Valencia",
        "Calle del Ejemplo, 3",
        (
            DRUM_KIT,
            ExamplePiece(
                "Combo de guitarra",
                "2×12, a válvulas",
                wanted_with_plan_b="el 1×12 del local",
            ),
        ),
    ),
)
# Whoever speaks for each band, with their role in it.
SPEAKERS = {TRAVELLING: ("Olmo", "bajo"), HOST: ("Vera", "batería")}


def first_date(today: date) -> date:
    earliest = today + timedelta(days=DAYS_AHEAD)
    return earliest + timedelta(days=(FRIDAY - earliest.weekday()) % 7)


def load(database_url: str, organizer: str, clock: Clock) -> list[str]:
    """Loads the example gigs, in place of the ones there were, and returns
    their links, the earliest first."""
    now = clock.now()
    with psycopg.connect(database_url) as connection:
        PostgresExampleRepository(connection, LINK_PREFIX).remove()
        return [
            _add(connection, gig, position, normalize_email(organizer), now)
            for position, gig in enumerate(GIGS)
        ]


def remove(database_url: str) -> int:
    """Removes the example gigs, and says how many there were."""
    with psycopg.connect(database_url) as connection:
        return PostgresExampleRepository(connection, LINK_PREFIX).remove()


def _add(
    connection: psycopg.Connection,
    gig: ExampleGig,
    position: int,
    organizer: str,
    now: datetime,
) -> str:
    gig_sheets = PostgresGigSheetRepository(connection)
    gig_date = first_date(now.date()) + timedelta(days=position)
    gig_sheet = gig_sheets.add(
        link=LINK_PREFIX + new_token(),
        organizer=organizer,
        gig_date=gig_date,
        venue=gig.venue,
        city=gig.city,
        address=gig.address,
        contact_name=SPEAKERS[TRAVELLING][0],
        # Nobody has this phone: «Llamar» rings no one in the middle of a demo.
        contact_phone="000 000 000",
        soundcheck_time=time(18, 30),
        gig_time=time(21, 0),
        end_time=time(23, 30),
    )
    bands = {
        name: gig_sheets.add_band(gig_sheet.id, name).id for name in (TRAVELLING, HOST)
    }
    for each in gig.pieces:
        piece = gig_sheets.add_piece(gig_sheet.id, each.name, each.specs)
        if each.band is not None:
            gig_sheets.set_provider(piece.id, Provider.BAND, bands[each.band])
        elif each.by_venue:
            gig_sheets.set_provider(piece.id, Provider.VENUE, None)
        decisions = [(band, Decision.ACCEPTS_SHARED) for band in each.accepted_by]
        if each.own_of is not None:
            decisions.append((each.own_of, Decision.BRINGS_OWN))
        for band, decision in decisions:
            name, role = SPEAKERS[band]
            gig_sheets.decide(
                BandDecision(piece.id, bands[band], decision, name, role, now)
            )
        if each.wanted_with_plan_b is not None:
            PostgresWantedRepository(connection).add(
                gig_sheet_id=gig_sheet.id,
                piece_id=piece.id,
                name=piece.name,
                deadline=datetime.combine(
                    gig_date - timedelta(days=DEADLINE_DAYS_BEFORE),
                    time(23, 59),
                    gig_time_zone(gig_sheet),
                ),
                plan_b=PlanB(played_with=each.wanted_with_plan_b),
            )
    return gig_sheet.link


def main() -> None:
    match sys.argv[1:]:
        case ["load", organizer] if "@" in organizer:
            links = load(os.environ["DATABASE_URL"], organizer, SystemClock())
            print("Conciertos de ejemplo cargados. Sus hojas:")
            print("\n".join(f"/hojas/{link}" for link in links))
        case ["remove"]:
            removed = remove(os.environ["DATABASE_URL"])
            print(f"Conciertos de ejemplo borrados: {removed}.")
        case _:
            sys.exit(
                "Uso: python -m tools.example_gigs load <correo de quien organiza>"
                " | remove"
            )


if __name__ == "__main__":
    main()
