"""The emails about a wanted. Their text is the one of the contract photo,
`contract-photo/deal-emails/deal-emails.md`."""

from dataclasses import dataclass
from datetime import date, time
from decimal import Decimal
from zoneinfo import ZoneInfo

from app.application.ports import Email
from app.domain.deal import TimesBefore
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
            f"noroadie{who} Ya no se busca · {wanted.name}{subject_where}, "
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
        return f"{band_names[plan_b.band_id]} pone la pieza"
    if plan_b.venue:
        return "la sala pone la pieza"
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
            f"noroadie - Sin trato, entra el plan B · {wanted.name}"
            f"{subject_where}, {_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            f"Tu «se busca» de {wanted.name} para el "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue} ha llegado a su "
            "fecha límite sin trato. Ya no admite respuestas.\n\n"
            f"{enters} La hoja ya lo dice; avisa a las "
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
            f"noroadie - Respuesta nueva · {wanted.name}{subject_where}, "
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


def _organizer_says(gig_sheet: GigSheet) -> str:
    """«Ana, que organiza», or «Quien organiza» in a gig sheet without the name
    of whom to call."""
    if gig_sheet.contact_name:
        return f"{gig_sheet.contact_name}, que organiza"
    return "Quien organiza"


def chosen(
    wanted: Wanted,
    gig_sheet: GigSheet,
    reply: Reply,
    *,
    link: str,
    zone: ZoneInfo,
) -> Email:
    """To whoever replied, when whoever organizes chooses their reply. `link`
    opens the deal and identifies them."""
    assert reply.price is not None, "A reply that can be chosen has its price"
    who = f" - {gig_sheet.contact_name}:" if gig_sheet.contact_name else " -"
    where = [part for part in (gig_sheet.venue, gig_sheet.city) if part]
    in_the_venue = f" en {', '.join(where)}," if where else ","
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    until = wanted.deadline.astimezone(zone)
    return Email(
        to=reply.email,
        subject=(
            f"noroadie{who} Te han elegido · {wanted.name}{subject_where}, "
            f"{_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            f"{_organizer_says(gig_sheet)} el concierto del "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue} ha elegido tu "
            f"{reply.piece or wanted.name}. Cobras {_euros(reply.price)} en mano."
            "\n\nPara cerrar el trato, ábrelo y acéptalo hasta el "
            f"{_long_day(until.date())}:\n{link}\n\n"
            "Con el enlace entras sin contraseña: no lo reenvíes. Si ya no "
            "puedes llevarla, dilo desde el mismo enlace."
        ),
    )


def choice_withdrawn(to: str, wanted: Wanted, gig_sheet: GigSheet) -> Email:
    """To whoever was chosen, when whoever organizes withdraws the choice or
    chooses another reply before they accept."""
    who = f" - {gig_sheet.contact_name}:" if gig_sheet.contact_name else " -"
    in_the_venue = f" en {gig_sheet.venue}" if gig_sheet.venue else ""
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    return Email(
        to=to,
        subject=(
            f"noroadie{who} Elección retirada · {wanted.name}{subject_where}, "
            f"{_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            f"{_organizer_says(gig_sheet)} el concierto del "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue}, ha retirado su "
            f"elección: ya no hace falta tu {wanted.name}.\n\n"
            "El enlace que te llegó ya no vale. No tienes que hacer nada."
        ),
    )


def declined(
    wanted: Wanted,
    gig_sheet: GigSheet,
    plan_b: PlanB | None,
    band_names: dict[int, str],
    *,
    web_url: str,
    zone: ZoneInfo,
) -> Email:
    """To whoever organizes, when whoever they chose says they cannot bring
    the piece before accepting the deal."""
    in_the_venue = f" en {gig_sheet.venue}" if gig_sheet.venue else ""
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    until = wanted.deadline.astimezone(zone)
    enters = (
        f"entra el plan B: {_plan_b_text(plan_b, band_names)}."
        if plan_b is not None
        else "entra el plan B."
    )
    return Email(
        to=gig_sheet.organizer,
        subject=(
            f"noroadie - No puede llevarla · {wanted.name}{subject_where}, "
            f"{_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            "La persona que elegiste para tu «se busca» de "
            f"{wanted.name} no puede llevar su pieza al concierto del "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue}.\n\n"
            f"Puedes elegir otra respuesta hasta el {_long_day(until.date())}:\n"
            f"{web_url}/hojas/{gig_sheet.link}/se-busca/{wanted.id}\n\n"
            f"Si no eliges ninguna, {enters}"
        ),
    )


@dataclass(frozen=True)
class Agreed:
    """What a closed deal says, for the emails that summarize it."""

    wanted: Wanted
    gig_sheet: GigSheet
    reply: Reply
    # Whom to call of whoever rents the piece.
    supplier_name: str
    supplier_phone: str
    # The day it was closed, at the venue.
    closed_on: date
    deal_link: str


def _agreed_lines(
    agreed: Agreed, *, times: str, paid: str, broken: str, call: str
) -> str:
    gig_sheet = agreed.gig_sheet
    reply = agreed.reply
    assert reply.price is not None, "A chosen reply has its price"
    piece = reply.piece or agreed.wanted.name
    if reply.specs:
        piece = f"{piece}, {reply.specs}"
    if not piece.endswith("."):
        piece += "."
    where = ", ".join(
        part for part in (gig_sheet.venue, gig_sheet.address, gig_sheet.city) if part
    )
    return (
        "Lo acordado:\n"
        f"La pieza: {piece}\n"
        f"Dónde: {where}.\n"
        "Entrega y recogida: antes de la prueba de sonido y al acabar. "
        f"{times}\n"
        f"El dinero: {_euros(reply.price)}, en mano al entregar. {paid}\n"
        f"{broken}\n"
        f"A quién llamar: {call}."
    )


def _closed_subject(name: str, agreed: Agreed) -> str:
    gig_sheet = agreed.gig_sheet
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    return (
        f"noroadie - {name}: Trato cerrado · {agreed.wanted.name}"
        f"{subject_where}, {_short_day(gig_sheet.gig_date)}"
    )


def closed_to_organizer(agreed: Agreed) -> Email:
    """To whoever organizes, when whoever rents the piece accepts the deal:
    their copy of what was agreed."""
    name = agreed.supplier_name
    in_the_venue = f" a {agreed.gig_sheet.venue}" if agreed.gig_sheet.venue else ""
    lines = _agreed_lines(
        agreed,
        times=f"Las horas las fijas tú unos días antes, y {name} las reconfirma.",
        paid=f"Se los pagas tú a {name}.",
        broken="Si algo se rompe, respondes tú.",
        call=f"{name}, {agreed.supplier_phone}",
    )
    return Email(
        to=agreed.gig_sheet.organizer,
        subject=_closed_subject(name, agreed),
        body=(
            f"{name} ha aceptado el trato: lleva su {agreed.wanted.name}"
            f"{in_the_venue}. Queda registrado, con la fecha de hoy, "
            f"{_long_day(agreed.closed_on)}.\n\n"
            f"{lines}\n\n"
            f"El trato, siempre al día:\n{agreed.deal_link}\n\n"
            "Guarda este correo: es tu copia de lo acordado."
        ),
    )


def closed_to_supplier(agreed: Agreed) -> Email:
    """To whoever rents the piece, when they accept the deal: their copy of
    what was agreed."""
    gig_sheet = agreed.gig_sheet
    assert gig_sheet.contact_name and gig_sheet.contact_phone, (
        "A reply is chosen only with whom to call"
    )
    lines = _agreed_lines(
        agreed,
        times=(
            "Las horas se fijan unos días antes, y te pediremos que las reconfirmes."
        ),
        paid=f"Te los paga {gig_sheet.contact_name}, que organiza.",
        broken=f"Si algo se rompe, responde {gig_sheet.contact_name}.",
        call=f"{gig_sheet.contact_name}, {gig_sheet.contact_phone}",
    )
    return Email(
        to=agreed.reply.email,
        subject=_closed_subject(gig_sheet.contact_name, agreed),
        body=(
            "Has aceptado el trato. Queda registrado a tu nombre, con tu correo "
            f"y la fecha de hoy, {_long_day(agreed.closed_on)}.\n\n"
            f"{lines}\n\n"
            f"El trato, siempre al día:\n{agreed.deal_link}\n\n"
            "Guarda este correo: es tu copia de lo acordado."
        ),
    )


def _cancelled_subject(name: str | None, wanted: Wanted, gig_sheet: GigSheet) -> str:
    who = f" - {name}:" if name else " -"
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    return (
        f"noroadie{who} Trato cancelado · {wanted.name}{subject_where}, "
        f"{_short_day(gig_sheet.gig_date)}"
    )


def cancelled_to_organizer(
    supplier_name: str,
    wanted: Wanted,
    gig_sheet: GigSheet,
    plan_b: PlanB | None,
    band_names: dict[int, str],
    *,
    web_url: str,
) -> Email:
    """To whoever organizes, when whoever rents the piece cancels the closed
    deal: the plan B enters."""
    in_the_venue = f" a {gig_sheet.venue}" if gig_sheet.venue else ""
    enters = (
        f"Entra el plan B: {_plan_b_text(plan_b, band_names)}."
        if plan_b is not None
        else "Entra el plan B."
    )
    return Email(
        to=gig_sheet.organizer,
        subject=_cancelled_subject(supplier_name, wanted, gig_sheet),
        body=(
            f"{supplier_name} ha cancelado el trato: no puede llevar su "
            f"{wanted.name}{in_the_venue} el {_long_day(gig_sheet.gig_date)}."
            f"\n\n{enters} La hoja y las listas de carga ya lo dicen; avisa a "
            "las bandas del cartel.\n\n"
            "Si te da tiempo, puedes publicar otro «se busca» desde la hoja:\n"
            f"{web_url}/hojas/{gig_sheet.link}"
        ),
    )


def cancelled_to_supplier(
    to: str, wanted: Wanted, gig_sheet: GigSheet, *, deal_link: str
) -> Email:
    """To whoever rents the piece, when whoever organizes cancels the closed
    deal. It does not name the plan B (question 188 of the plan)."""
    organizer = gig_sheet.contact_name
    phone = gig_sheet.contact_phone
    in_the_venue = f" a {gig_sheet.venue}" if gig_sheet.venue else ""
    # A gig sheet from before whom to call was asked has neither.
    call = (
        f" Si tienes dudas, llama a {organizer}: {phone}."
        if organizer and phone
        else ""
    )
    return Email(
        to=to,
        subject=_cancelled_subject(organizer, wanted, gig_sheet),
        body=(
            f"{organizer or 'Quien organiza'} ha cancelado el trato: ya no hace falta que lleves tu "
            f"{wanted.name}{in_the_venue} el {_long_day(gig_sheet.gig_date)}."
            f"\n\nNo tienes que hacer nada.{call}\n\n"
            f"El trato, ya cancelado:\n{deal_link}"
        ),
    )


def deal_with_someone_else(to: str, wanted: Wanted, gig_sheet: GigSheet) -> Email:
    """To whoever replied and was not chosen, when the deal is closed with
    another reply."""
    who = f" - {gig_sheet.contact_name}:" if gig_sheet.contact_name else " -"
    where = [part for part in (gig_sheet.venue, gig_sheet.city) if part]
    in_the_venue = f" en {', '.join(where)}" if where else ""
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    return Email(
        to=to,
        subject=(
            f"noroadie{who} Trato con otra persona · {wanted.name}"
            f"{subject_where}, {_short_day(gig_sheet.gig_date)}"
        ),
        body=(
            f"Gracias por responder al «se busca» de {wanted.name} para el "
            f"{_long_day(gig_sheet.gig_date)}{in_the_venue}.\n\n"
            "Quien organiza ha cerrado el trato con otra persona. No tienes que "
            "hacer nada."
        ),
    )


@dataclass(frozen=True)
class FinalTimes:
    """What the emails of the final times say: the deal, its two times and the
    link to it."""

    wanted: Wanted
    gig_sheet: GigSheet
    # The address of whoever rents the piece.
    to: str
    delivery: time
    pickup: time
    deal_link: str


def _at(at: time) -> str:
    """«a las 17:00», «a las 0:30». From 1:00 to 1:59, «a la 1:00» (question 261
    of the plan)."""
    article = "la" if at.hour == 1 else "las"
    return f"a {article} {at.hour}:{at.minute:02d}"


def _times_subject(stage: str, times: FinalTimes) -> str:
    gig_sheet = times.gig_sheet
    subject_where = f", {gig_sheet.venue}" if gig_sheet.venue else ""
    return (
        f"noroadie - {gig_sheet.contact_name}: {stage} · {times.wanted.name}"
        f"{subject_where}, {_short_day(gig_sheet.gig_date)}"
    )


def to_reconfirm(times: FinalTimes, reconfirm_until: date, *, changed: bool) -> Email:
    """To whoever rents the piece, when whoever organizes sets the final times,
    or changes them before they were reconfirmed (question 204 of the plan):
    until when to reconfirm them. It does not name the plan B (question 188)."""
    gig_sheet = times.gig_sheet
    organizer = gig_sheet.contact_name
    did = "ha cambiado" if changed else "ha fijado"
    in_the_venue = f" en {gig_sheet.venue}" if gig_sheet.venue else ""
    return Email(
        to=times.to,
        subject=_times_subject(
            f"Reconfirma hasta el {_short_day(reconfirm_until)}", times
        ),
        body=(
            f"{organizer} {did} las horas del {_long_day(gig_sheet.gig_date)}"
            f"{in_the_venue}:\n"
            f"Entrega: {_at(times.delivery)}, antes de la prueba de "
            "sonido.\n"
            f"Recogida: {_at(times.pickup)}, al acabar.\n\n"
            "Si te van bien, reconfírmalo hasta el "
            f"{_long_day(reconfirm_until)}:\n{times.deal_link}\n\n"
            f"Si no te van bien, llama a {organizer}: {gig_sheet.contact_phone}. "
            "Si no lo reconfirmas a tiempo, el trato se cancela."
        ),
    )


def _was(before: time | None) -> str:
    """What a time was when it was reconfirmed, or that it is still that one."""
    if before is None:
        return ", como estaba."
    return f". Antes era {_at(before)}."


def times_changed(times: FinalTimes, before: TimesBefore) -> Email:
    """To whoever rents the piece, when whoever organizes changes the time of
    delivery, the time of pickup or both after they reconfirmed them: they
    reconfirm what is new. It names no deadline, so it is the same on the day
    of the gig (questions 186 and 197 of the plan)."""
    gig_sheet = times.gig_sheet
    organizer = gig_sheet.contact_name
    in_the_venue = f" en {gig_sheet.venue}" if gig_sheet.venue else ""
    stage, what, new = "Nueva hora, reconfírmala", "la hora de entrega", "la nueva hora"
    if before.delivery is None:
        what = "la hora de recogida"
    elif before.pickup is not None:
        stage = "Nuevas horas, reconfírmalas"
        what = "las horas de entrega y de recogida"
        new = "las nuevas horas"
    return Email(
        to=times.to,
        subject=_times_subject(stage, times),
        body=(
            f"{organizer} ha cambiado {what} de tu "
            f"{times.wanted.name}{in_the_venue}, el "
            f"{_long_day(gig_sheet.gig_date)}:\n"
            f"Entrega: {_at(times.delivery)}{_was(before.delivery)}\n"
            f"Recogida: {_at(times.pickup)}{_was(before.pickup)}\n\n"
            f"Reconfirma {new} en el trato:\n{times.deal_link}\n\n"
            "Si ya no te va bien, di desde el mismo enlace que no puedes: el "
            f"trato se cancela y {organizer} lo sabrá al momento."
        ),
    )
