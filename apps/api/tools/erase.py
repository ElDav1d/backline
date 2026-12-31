"""Erases by hand what somebody asks to be erased: a gig sheet, or all that is
of an email address.

uv run python -m tools.erase gig-sheet <what follows /hojas/ in its address>
uv run python -m tools.erase email <address>

It works on the database of `DATABASE_URL`. It says first what it is going to
erase and how much, and erases it only once confirmed. The example gigs stay.
docs/agents/server.md, «Borrar lo de una persona o una hoja».
"""

import os
import sys
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime

import psycopg

from app.adapters.clock import SystemClock
from app.adapters.postgres.erasure_repository import (
    PostgresErasureRepository,
    SheetToErase,
)
from app.application.ports import Clock
from app.domain.sign_in import normalize_email
from tools.example_gigs import LINK_PREFIX

CONFIRMATION = "borrar"
USAGE = "Uso: python -m tools.erase gig-sheet <enlace de la hoja> | email <correo>"
# The tables of a gig sheet, as they are told to whoever runs this.
NAMES = {
    "gig_sheet": "Hojas",
    "band": "Bandas",
    "piece": "Piezas",
    "band_decision": "«Nos vale» y «Traemos lo nuestro»",
    "wanted": "«Se busca»",
    "reply": "Respuestas",
    "deal": "Tratos",
    "sign_in_code": "Enlaces de tratos",
}


@dataclass(frozen=True)
class Report:
    # What was erased, line by line.
    erased: list[str]
    # What stays and whoever runs this has to know.
    stays: list[str] = field(default_factory=list)


# What erases something and reports it.
type Erasure = Callable[[PostgresErasureRepository], Report]


def run(
    args: list[str],
    database_url: str,
    clock: Clock,
    *,
    ask: Callable[[str], str],
    say: Callable[[str], None],
) -> None:
    match args:
        case ["gig-sheet", link]:
            erasure = _of_gig_sheet(link)
        case ["email", address] if "@" in address:
            erasure = _of_address(normalize_email(address), clock.now())
        case _:
            sys.exit(USAGE)
    # It is erased and undone to count it, so that what is said is what is
    # done, and no row stays locked while whoever runs this reads it.
    found = _apply(database_url, erasure, keep=False)
    for line in found.stays:
        say(line)
    if not found.erased:
        say("No hay nada que borrar.")
        return
    say("Se va a borrar:")
    for line in found.erased:
        say(line)
    if ask(f"Escribe «{CONFIRMATION}» para borrarlo: ") != CONFIRMATION:
        say("No se ha borrado nada.")
        return
    erased = _apply(database_url, erasure, keep=True)
    say("Borrado:")
    for line in erased.erased:
        say(line)


def _apply(database_url: str, erasure: Erasure, *, keep: bool) -> Report:
    with psycopg.connect(database_url) as connection:
        report = erasure(PostgresErasureRepository(connection))
        if not keep:
            connection.rollback()
    return report


def _of_gig_sheet(link: str) -> Erasure:
    def erasure(repository: PostgresErasureRepository) -> Report:
        if link.startswith(LINK_PREFIX):
            sys.exit(
                "Es un concierto de ejemplo, y este comando no los borra:"
                " `python -m tools.example_gigs remove`."
            )
        sheet = repository.gig_sheet_of_link(link)
        if sheet is None:
            sys.exit("No hay ninguna hoja con ese enlace.")
        return Report(_erase_sheets(repository, [sheet]))

    return erasure


def _of_address(email: str, now: datetime) -> Erasure:
    def erasure(repository: PostgresErasureRepository) -> Report:
        sheets = repository.gig_sheets_of(email, but=LINK_PREFIX)
        lines = _erase_sheets(repository, sheets) if sheets else []
        # Their deals in the gig sheets that are left: somebody else's.
        deals = repository.deals_of_supplier(email)
        emptied = repository.empty_deals_of_supplier(email, now)
        replies = repository.erase_replies_of(email)
        for name, count in (
            ("Sesiones", repository.erase_sessions_of(email)),
            ("Códigos y enlaces de entrada", repository.erase_codes_of(email)),
            ("Sus respuestas en otras hojas, borradas", replies),
            ("Sus respuestas con trato, vaciadas", emptied),
        ):
            if count:
                lines.append(f"  {name}: {count}")
        if deals:
            lines.append(
                f"  Tratos de otra persona que quedan sin su nombre, su teléfono"
                f" ni su correo: {len(deals)}"
            )
            lines.append(
                "  Avisa a quien organiza de los que sean de un concierto sin"
                " tocar: el producto no le manda nada."
            )
            lines.extend(
                f"    {_told(deal.gig_date.isoformat(), deal.venue)}"
                f" ({'cerrado' if deal.closed else 'sin aceptar: deja de valer'})"
                for deal in deals
            )
        # With their own gig sheets gone, the ones left are examples.
        examples = repository.count_gig_sheets_of(email)
        if not examples:
            return Report(lines)
        note = (
            f"Se quedan {examples} conciertos de ejemplo con su correo:"
            " `python -m tools.example_gigs remove`."
        )
        return Report(lines, [note])

    return erasure


def _erase_sheets(
    repository: PostgresErasureRepository, sheets: list[SheetToErase]
) -> list[str]:
    counts = repository.erase_gig_sheets([sheet.id for sheet in sheets])
    lines = [
        f"  {name}: {counts[table]}" for table, name in NAMES.items() if counts[table]
    ]
    lines.extend(
        f"    Hoja del {_told(sheet.gig_date.isoformat(), sheet.venue)}"
        for sheet in sheets
    )
    return lines


def _told(gig_date: str, venue: str | None) -> str:
    return gig_date if venue is None else f"{gig_date}, {venue}"


def main() -> None:
    def ask(question: str) -> str:
        try:
            return input(question)
        except EOFError:
            return ""

    run(sys.argv[1:], os.environ["DATABASE_URL"], SystemClock(), ask=ask, say=print)


if __name__ == "__main__":
    main()
