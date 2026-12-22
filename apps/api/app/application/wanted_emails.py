"""The emails about a wanted. Their text is the one of the contract photo,
`contract-photo/deal-emails/deal-emails.md`."""

from datetime import date
from decimal import Decimal
from zoneinfo import ZoneInfo

from app.application.ports import Email
from app.domain.gig_sheet import GigSheet
from app.domain.wanted import PlanB, Reply, Wanted

WEEKDAYS = (
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábado",
    "domingo",
)
MONTHS = (
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
)


def _short_day(day: date) -> str:
    """«sábado 19»."""
    return f"{WEEKDAYS[day.weekday()]} {day.day}"


def _long_day(day: date) -> str:
    """«sábado 19 de diciembre»."""
    return f"{_short_day(day)} de {MONTHS[day.month - 1]}"


def no_longer_wanted(to: str, wanted: Wanted, gig_sheet: GigSheet) -> Email:
    """To whoever replied, when whoever organizes closes the wanted without
    choosing their reply or any other, or covers the piece."""
    who = f" - {gig_sheet.contact_name}:" if gig_sheet.contact_name else " -"
    where = [part for part in (gig_sheet.venue, gig_sheet.city) if part]
    in_the_venue = f" en {', '.join(where)}" if where else ""
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    return Email(
        to=to,
        subject=(
            f"bookliner{who} Ya no se busca · {wanted.name}{subject_where}, "
            f"{_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            f"Gracias por responder al «se busca» de {wanted.name} para el "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue}.\n\n"
            "Quien organiza ha cerrado el «se busca» sin elegir ninguna "
            "respuesta: ya no necesita la pieza. No tienes que hacer nada."
        ),
    )


def _plan_b_text(plan_b: PlanB, band_names: dict[int, str]) -> str:
    if plan_b.band_id is not None:
        return f"la pone {band_names[plan_b.band_id]}"
    if plan_b.venue:
        return "la pone la sala"
    return f"se toca con {plan_b.played_with}"


def deadline_passed(
    wanted: Wanted,
    gig_sheet: GigSheet,
    plan_b: PlanB | None,
    band_names: dict[int, str],
    *,
    web_url: str,
) -> Email:
    """To whoever organizes, when the deadline of their wanted passes with no
    deal. `plan_b` says what happens with the piece, if it was asked, and
    `band_names` has the names of the bands of the gig sheet."""
    where = [part for part in (gig_sheet.venue, gig_sheet.city) if part]
    in_the_venue = f" en {', '.join(where)}," if where else ""
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    enters = (
        f"Entra el plan B: {_plan_b_text(plan_b, band_names)}."
        if plan_b is not None
        else "Entra el plan B."
    )
    return Email(
        to=gig_sheet.organizer,
        subject=(
            f"bookliner - Sin trato, entra el plan B · {wanted.name}"
            f"{subject_where}, {_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            f"Tu «se busca» de {wanted.name} para el "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue} ha llegado a su "
            "fecha límite sin trato. Ya no admite respuestas.\n\n"
            f"{enters} La hoja y las listas de carga ya lo dicen; avisa a las "
            "bandas del cartel.\n\n"
            f"La hoja del concierto:\n{web_url}/hojas/{gig_sheet.link}"
        ),
    )


def _euros(price: Decimal) -> str:
    """«40 €» or «40,50 €»."""
    whole = price == price.to_integral_value()
    return f"{price:.0f} €" if whole else f"{price:.2f}".replace(".", ",") + " €"


def new_reply(
    wanted: Wanted,
    gig_sheet: GigSheet,
    reply: Reply,
    *,
    web_url: str,
    zone: ZoneInfo,
) -> Email:
    """To whoever organizes, when somebody replies to their wanted. It says
    nothing of whoever replied but what they ask and whether somebody of the
    lineup knows them: they have not identified themselves."""
    assert reply.price is not None, "A reply that was just made has its price"
    where = [part for part in (gig_sheet.venue, gig_sheet.city) if part]
    in_the_venue = f" en {', '.join(where)}" if where else ""
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    asks = f"Pide {_euros(reply.price)}"
    asks += ", y le conoce alguien del cartel." if reply.vouched else "."
    until = wanted.deadline.astimezone(zone)
    return Email(
        to=gig_sheet.organizer,
        subject=(
            f"bookliner - Respuesta nueva · {wanted.name}{subject_where}, "
            f"{_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            f"Alguien ha respondido a tu «se busca» de {wanted.name} para el "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue}. {asks}\n\n"
            "Mírala, y elígela si te vale:\n"
            f"{web_url}/hojas/{gig_sheet.link}/se-busca/{wanted.id}"
            f"/respuestas/{reply.id}\n\n"
            "Puedes esperar a que lleguen más: se puede responder hasta el "
            f"{_long_day(until.date())}."
        ),
    )
