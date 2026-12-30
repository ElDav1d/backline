"""The operations on a gig sheet. Each one opens it by its link, asks the
permissions who may do what, and only then does it."""

from dataclasses import dataclass
from datetime import date, datetime, time

from app.application.ports import (
    Clock,
    DealRepository,
    FactRepository,
    GigSheetRepository,
    Mailer,
    WantedRepository,
)
from app.application.time_zone import gig_time_zone
from app.application.tokens import new_token
from app.application.wanted import (
    WantedView,
    close_and_tell,
    latest_wanted_of_each_piece,
    state_of,
    wanted_view,
)
from app.domain.deal import deal_state
from app.domain.fact import Fact, FactKind
from app.domain.gig_sheet import (
    Band,
    BandDecision,
    Decision,
    GigSheet,
    Piece,
    Provider,
    is_resolved,
)
from app.domain.permissions import (
    ADMITS_REPLIES,
    Action,
    State,
    Who,
    allowed_on_gig_sheet,
    allowed_on_piece,
    check,
    check_on_gig_sheet,
    who_asks,
)
from app.domain.phone import check_phone
from app.domain.refusal import Refused
from app.domain.wanted import PlanB, Wanted, check_deadline, deadline_is_near


@dataclass(frozen=True)
class PieceAsked:
    """What a piece asks for in public, and what whoever asks may do with the
    piece because of it."""

    # Its latest wanted, if it has had one.
    wanted: Wanted | None
    state: State
    # Whether anybody replied to it.
    replied: bool
    # Whether it admits replies and its deadline is near.
    tense: bool
    # Whether the deal of the wanted is closed: whoever rents the piece brings
    # it.
    deal_closed: bool
    actions: list[Action]


@dataclass(frozen=True)
class GigSheetView:
    gig_sheet: GigSheet
    bands: list[Band]
    pieces: list[Piece]
    decisions: list[BandDecision]
    # By the id of each piece.
    asked: dict[int, PieceAsked]
    # What whoever asks may do with it.
    actions: list[Action]


@dataclass(frozen=True)
class ToMark:
    """The deal whose outcome is left to mark."""

    deal_id: int
    supplier_name: str


@dataclass(frozen=True)
class GigSheetListed:
    """What a row of the list says of a gig sheet."""

    gig_sheet: GigSheet
    pieces: int
    # How many of them have nothing missing.
    resolved: int
    # Who rented a piece and whose outcome the organizer has yet to mark, the
    # first one: only from the day after the gig, as in the deal.
    to_mark: ToMark | None


@dataclass(frozen=True)
class GigSheetList:
    # The nearest first.
    upcoming: list[GigSheetListed]
    # The latest first.
    past: list[GigSheetListed]


def create_gig_sheet(
    email: str | None,
    gig_date: date,
    venue: str,
    city: str,
    address: str | None,
    contact_name: str | None,
    contact_phone: str | None,
    soundcheck_time: time | None,
    gig_time: time | None,
    end_time: time | None,
    bands: list[str],
    *,
    gig_sheets: GigSheetRepository,
) -> GigSheetView:
    """A new gig sheet of whoever is signed in, who becomes its organizer. It
    is not an action of the matrix: there is no gig sheet yet to ask about, and
    all it takes is to be identified (ADR 0001)."""
    if email is None:
        raise Refused("not_signed_in")
    if contact_phone is not None:
        check_phone(contact_phone)
    gig_sheet = gig_sheets.add(
        link=new_token(),
        organizer=email,
        gig_date=gig_date,
        venue=venue,
        city=city,
        address=address,
        contact_name=contact_name,
        contact_phone=contact_phone,
        soundcheck_time=soundcheck_time,
        gig_time=gig_time,
        end_time=end_time,
    )
    for name in bands:
        gig_sheets.add_band(gig_sheet.id, name)
    whos = who_asks(email=email, organizer=gig_sheet.organizer, through_link=True)
    return _new_view(gig_sheet, whos, gig_sheets)


def list_gig_sheets(
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> GigSheetList:
    """The gig sheets of whoever is signed in, split into those still to come
    and those that are over. Like creating one, it is not an action of the
    matrix: it takes only to be identified, and it lists only their own. A gig
    is over from the day after, in the venue's time."""
    if email is None:
        raise Refused("not_signed_in")
    listed = [
        _listed(gig_sheet, gig_sheets, wanted, deals, clock)
        for gig_sheet in gig_sheets.of_organizer(email)
    ]
    now = clock.now()
    upcoming: list[GigSheetListed] = []
    past: list[GigSheetListed] = []
    for row in listed:
        today = now.astimezone(gig_time_zone(row.gig_sheet)).date()
        (upcoming if row.gig_sheet.gig_date >= today else past).append(row)
    return GigSheetList(upcoming=upcoming, past=past[::-1])


def read_gig_sheet(
    link: str,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> GigSheetView:
    gig_sheet, whos = _open(link, email, Action.READ_GIG_SHEET, gig_sheets)
    return _view(gig_sheet, whos, gig_sheets, wanted, deals, clock)


def edit_gig_sheet(
    link: str,
    email: str | None,
    gig_date: date,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> GigSheetView:
    gig_sheet, whos = _open(link, email, Action.EDIT_GIG_SHEET, gig_sheets)
    gig_sheets.set_gig_date(gig_sheet.id, gig_date)
    return _view(gig_sheets.find(gig_sheet.id), whos, gig_sheets, wanted, deals, clock)


def edit_piece(
    link: str,
    email: str | None,
    name: str,
    specs: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> tuple[GigSheetView, Piece]:
    """Adds a piece to the gig sheet, and says which one it is."""
    gig_sheet, whos = _open(link, email, Action.EDIT_PIECE, gig_sheets)
    piece = gig_sheets.add_piece(gig_sheet.id, name, specs)
    return _view(gig_sheet, whos, gig_sheets, wanted, deals, clock), piece


def change_piece(
    link: str,
    email: str | None,
    piece_id: int,
    name: str,
    specs: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> GigSheetView:
    """Changes the name and the specs of a piece the gig sheet has. If either
    changes, what the bands said about the piece no longer holds."""
    gig_sheet, whos = _open(link, email, Action.EDIT_PIECE, gig_sheets)
    piece = _piece(gig_sheet, piece_id, gig_sheets)
    if (piece.name, piece.specs) != (name, specs):
        gig_sheets.change_piece(piece_id, name, specs)
        gig_sheets.clear_decisions(piece_id)
    return _view(gig_sheet, whos, gig_sheets, wanted, deals, clock)


def set_who_provides(
    link: str,
    email: str | None,
    piece_id: int,
    provided_by: Provider | None,
    band_id: int | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    clock: Clock,
) -> GigSheetView:
    """A band of the lineup provides the piece, or the venue does, or nobody
    does yet. If that changes, what the bands said about the piece no longer
    holds. If it covers a piece that is being asked for, the wanted closes."""
    gig_sheet = _find(link, gig_sheets)
    whos = who_asks(email=email, organizer=gig_sheet.organizer, through_link=True)
    gig_sheets.lock_piece(piece_id)
    # Read now that it is locked: another operation may have changed it
    # meanwhile.
    piece = _piece(gig_sheet, piece_id, gig_sheets)
    latest = wanted.latest_of_piece(piece_id)
    if latest is not None:
        wanted.lock(latest.id)
        # Read again now that it is locked: it may have closed meanwhile.
        latest = wanted.find(latest.id)
    state = _state_of_piece(latest, wanted, deals, clock)
    check(whos, Action.SET_WHO_PROVIDES, lambda _: state)
    if provided_by == Provider.BAND:
        _band(gig_sheet, band_id, gig_sheets)
    else:
        band_id = None
    if (piece.provided_by, piece.band_id) != (provided_by, band_id):
        gig_sheets.set_provider(piece_id, provided_by, band_id)
        gig_sheets.clear_decisions(piece_id)
        if latest is not None and provided_by is not None and state in ADMITS_REPLIES:
            close_and_tell(
                latest,
                gig_sheet,
                wanted=wanted,
                deals=deals,
                mailer=mailer,
                now=clock.now(),
            )
    return _view(gig_sheet, whos, gig_sheets, wanted, deals, clock)


def say_accepts_shared_or_brings_own(
    link: str,
    email: str | None,
    piece_id: int,
    band_id: int,
    decision: Decision,
    declared_by: str,
    declared_role: str,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> GigSheetView:
    """What a band says about a piece, with the name and the role whoever says
    it declares, and when they say it."""
    gig_sheet, whos = _open(
        link, email, Action.SAY_ACCEPTS_SHARED_OR_BRINGS_OWN, gig_sheets
    )
    _piece(gig_sheet, piece_id, gig_sheets)
    _band(gig_sheet, band_id, gig_sheets)
    gig_sheets.decide(
        BandDecision(
            piece_id, band_id, decision, declared_by, declared_role, clock.now()
        )
    )
    return _view(gig_sheet, whos, gig_sheets, wanted, deals, clock)


def copy_gig_sheet(
    link: str,
    email: str | None,
    gig_date: date,
    venue: str | None,
    city: str | None,
    address: str | None,
    contact_name: str | None,
    contact_phone: str | None,
    soundcheck_time: time | None,
    gig_time: time | None,
    end_time: time | None,
    *,
    gig_sheets: GigSheetRepository,
) -> GigSheetView:
    """A new gig sheet of the same organizer, for another night, with the bands
    and the pieces of this one and which band provides each piece. The venue may
    be another: what it provided is left without anybody who provides it."""
    gig_sheet, _ = _open(link, email, Action.COPY_GIG_SHEET, gig_sheets)
    if contact_phone is not None:
        check_phone(contact_phone)
    copy = gig_sheets.add(
        link=new_token(),
        organizer=gig_sheet.organizer,
        gig_date=gig_date,
        venue=venue,
        city=city,
        address=address,
        contact_name=contact_name,
        contact_phone=contact_phone,
        soundcheck_time=soundcheck_time,
        gig_time=gig_time,
        end_time=end_time,
    )
    bands = {
        band.id: gig_sheets.add_band(copy.id, band.name).id
        for band in gig_sheets.bands_of(gig_sheet.id)
    }
    for piece in gig_sheets.pieces_of(gig_sheet.id):
        added = gig_sheets.add_piece(copy.id, piece.name, piece.specs)
        if piece.band_id is not None:
            gig_sheets.set_provider(added.id, Provider.BAND, bands[piece.band_id])
    whos = who_asks(email=email, organizer=copy.organizer, through_link=True)
    return _new_view(copy, whos, gig_sheets)


def publish_wanted(
    link: str,
    email: str | None,
    piece_id: int,
    deadline: datetime,
    plan_b: PlanB,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    facts: FactRepository,
    clock: Clock,
) -> WantedView:
    """Asks in public for a piece of the gig sheet, until a day and with a plan
    B."""
    gig_sheet = _find(link, gig_sheets)
    whos = who_asks(email=email, organizer=gig_sheet.organizer, through_link=True)
    # Two at once would otherwise both find the piece without a wanted, and
    # this one would not see that another has just covered it.
    gig_sheets.lock_piece(piece_id)
    piece = _piece(gig_sheet, piece_id, gig_sheets)
    state = _state_of_piece(wanted.latest_of_piece(piece_id), wanted, deals, clock)
    check(whos, Action.PUBLISH_WANTED, lambda _: state)
    if piece.provided_by is not None:
        raise Refused("piece_covered")
    check_deadline(
        deadline,
        gig_date=gig_sheet.gig_date,
        zone=gig_time_zone(gig_sheet),
        now=clock.now(),
    )
    if plan_b.band_id is not None:
        _band(gig_sheet, plan_b.band_id, gig_sheets)
    published = wanted.add(
        gig_sheet_id=gig_sheet.id,
        piece_id=piece.id,
        name=piece.name,
        deadline=deadline,
        plan_b=plan_b,
    )
    facts.record(Fact(FactKind.WANTED_PUBLISHED, clock.now(), published.id))
    return wanted_view(
        published,
        gig_sheet,
        email,
        through_link=True,
        wanted=wanted,
        deals=deals,
        clock=clock,
    )


def _state_of_piece(
    latest: Wanted | None,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> State:
    if latest is None:
        return State.NO_WANTED
    return state_of(latest, wanted=wanted, deals=deals, clock=clock)


def _listed(
    gig_sheet: GigSheet,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> GigSheetListed:
    pieces = gig_sheets.pieces_of(gig_sheet.id)
    latest = latest_wanted_of_each_piece(
        gig_sheet.id, wanted=wanted, deals=deals, clock=clock
    )
    brings_own = {
        decision.piece_id
        for decision in gig_sheets.decisions_of(gig_sheet.id)
        if decision.decision == Decision.BRINGS_OWN
    }
    resolved = 0
    for piece in pieces:
        _, state, replied, rented = latest.get(
            piece.id, (None, State.NO_WANTED, False, False)
        )
        if is_resolved(
            piece,
            asked=state in ADMITS_REPLIES,
            unanswered=state == State.EXPIRED and not replied,
            brings_own=piece.id in brings_own,
            rented=rented,
        ):
            resolved += 1
    return GigSheetListed(
        gig_sheet,
        len(pieces),
        resolved,
        _supplier_to_mark(gig_sheet, wanted, deals, clock),
    )


def _supplier_to_mark(
    gig_sheet: GigSheet,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> ToMark | None:
    """The deal of whoever rented the first piece whose outcome the organizer
    has not marked: a deal is in `after_gig` for them by the same rule that
    the page of the deal uses."""
    for each in wanted.of_gig_sheet(gig_sheet.id):
        deal = deals.chosen_of(each.id)
        if deal is None:
            continue
        state = deal_state(
            deal,
            deadline=each.deadline,
            gig_date=gig_sheet.gig_date,
            zone=gig_time_zone(gig_sheet),
            now=clock.now(),
            asked_by=Who.ORGANIZER,
        )
        if state == State.AFTER_GIG:
            assert deal.supplier_name is not None, "A closed deal has its supplier"
            return ToMark(deal.id, deal.supplier_name)
    return None


def _find(link: str, gig_sheets: GigSheetRepository) -> GigSheet:
    gig_sheet = gig_sheets.find_by_link(link)
    if gig_sheet is None:
        raise Refused("gig_sheet_not_found")
    return gig_sheet


def _open(
    link: str, email: str | None, action: Action, gig_sheets: GigSheetRepository
) -> tuple[GigSheet, frozenset[Who]]:
    """The gig sheet the link opens, and who whoever asks is for it, once the
    permissions let them do `action`."""
    gig_sheet = _find(link, gig_sheets)
    whos = who_asks(email=email, organizer=gig_sheet.organizer, through_link=True)
    check_on_gig_sheet(whos, action)
    return gig_sheet, whos


def _piece(gig_sheet: GigSheet, piece_id: int, gig_sheets: GigSheetRepository) -> Piece:
    for piece in gig_sheets.pieces_of(gig_sheet.id):
        if piece.id == piece_id:
            return piece
    raise Refused("piece_not_found")


def _band(
    gig_sheet: GigSheet, band_id: int | None, gig_sheets: GigSheetRepository
) -> None:
    if not any(band.id == band_id for band in gig_sheets.bands_of(gig_sheet.id)):
        raise Refused("band_not_found")


def _new_view(
    gig_sheet: GigSheet, whos: frozenset[Who], gig_sheets: GigSheetRepository
) -> GigSheetView:
    """A gig sheet that has just been created: none of its pieces is asked
    for."""
    return _build(gig_sheet, whos, gig_sheets, {})


def _view(
    gig_sheet: GigSheet,
    whos: frozenset[Who],
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> GigSheetView:
    latest = latest_wanted_of_each_piece(
        gig_sheet.id, wanted=wanted, deals=deals, clock=clock
    )
    return _build(gig_sheet, whos, gig_sheets, latest, clock.now())


def _build(
    gig_sheet: GigSheet,
    whos: frozenset[Who],
    gig_sheets: GigSheetRepository,
    latest: dict[int, tuple[Wanted, State, bool, bool]],
    now: datetime | None = None,
) -> GigSheetView:
    pieces = gig_sheets.pieces_of(gig_sheet.id)
    asked: dict[int, PieceAsked] = {}
    for piece in pieces:
        found, state, replied, deal_closed = latest.get(
            piece.id, (None, State.NO_WANTED, False, False)
        )
        tense = (
            found is not None
            and now is not None
            and deadline_is_near(found, state, now)
        )
        asked[piece.id] = PieceAsked(
            found, state, replied, tense, deal_closed, allowed_on_piece(whos, state)
        )
    return GigSheetView(
        gig_sheet=gig_sheet,
        bands=gig_sheets.bands_of(gig_sheet.id),
        pieces=pieces,
        decisions=gig_sheets.decisions_of(gig_sheet.id),
        asked=asked,
        actions=allowed_on_gig_sheet(whos),
    )
