"""The operations on a gig sheet. Each one opens it by its link, asks the
permissions who may do what, and only then does it."""

from dataclasses import dataclass
from datetime import date, datetime, time

from app.application.ports import (
    Clock,
    DealRepository,
    GigSheetRepository,
    WantedRepository,
)
from app.application.tokens import new_token
from app.application.wanted import WantedView, wanted_view
from app.domain.gig_sheet import (
    Band,
    BandDecision,
    Decision,
    GigSheet,
    Piece,
    Provider,
)
from app.domain.permissions import (
    Action,
    Who,
    allowed_on_gig_sheet,
    check_on_gig_sheet,
    who_asks,
)
from app.domain.refusal import Refused


@dataclass(frozen=True)
class GigSheetView:
    gig_sheet: GigSheet
    bands: list[Band]
    pieces: list[Piece]
    decisions: list[BandDecision]
    # What whoever asks may do with it.
    actions: list[Action]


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
    return _view(gig_sheet, whos, gig_sheets)


def read_gig_sheet(
    link: str, email: str | None, *, gig_sheets: GigSheetRepository
) -> GigSheetView:
    gig_sheet, whos = _open(link, email, Action.READ_GIG_SHEET, gig_sheets)
    return _view(gig_sheet, whos, gig_sheets)


def edit_gig_sheet(
    link: str,
    email: str | None,
    gig_date: date,
    *,
    gig_sheets: GigSheetRepository,
) -> GigSheetView:
    gig_sheet, whos = _open(link, email, Action.EDIT_GIG_SHEET, gig_sheets)
    gig_sheets.set_gig_date(gig_sheet.id, gig_date)
    return _view(gig_sheets.find(gig_sheet.id), whos, gig_sheets)


def edit_piece(
    link: str,
    email: str | None,
    name: str,
    specs: str | None,
    *,
    gig_sheets: GigSheetRepository,
) -> tuple[GigSheetView, Piece]:
    """Adds a piece to the gig sheet, and says which one it is."""
    gig_sheet, whos = _open(link, email, Action.EDIT_PIECE, gig_sheets)
    piece = gig_sheets.add_piece(gig_sheet.id, name, specs)
    return _view(gig_sheet, whos, gig_sheets), piece


def change_piece(
    link: str,
    email: str | None,
    piece_id: int,
    name: str,
    specs: str | None,
    *,
    gig_sheets: GigSheetRepository,
) -> GigSheetView:
    """Changes the name and the specs of a piece the gig sheet has. If either
    changes, what the bands said about the piece no longer holds."""
    gig_sheet, whos = _open(link, email, Action.EDIT_PIECE, gig_sheets)
    piece = _piece(gig_sheet, piece_id, gig_sheets)
    if (piece.name, piece.specs) != (name, specs):
        gig_sheets.change_piece(piece_id, name, specs)
        gig_sheets.clear_decisions(piece_id)
    return _view(gig_sheet, whos, gig_sheets)


def set_who_provides(
    link: str,
    email: str | None,
    piece_id: int,
    provided_by: Provider | None,
    band_id: int | None,
    *,
    gig_sheets: GigSheetRepository,
) -> GigSheetView:
    """A band of the lineup provides the piece, or the venue does, or nobody
    does yet. If that changes, what the bands said about the piece no longer
    holds."""
    gig_sheet, whos = _open(link, email, Action.SET_WHO_PROVIDES, gig_sheets)
    piece = _piece(gig_sheet, piece_id, gig_sheets)
    if provided_by == Provider.BAND:
        _band(gig_sheet, band_id, gig_sheets)
    else:
        band_id = None
    if (piece.provided_by, piece.band_id) != (provided_by, band_id):
        gig_sheets.set_provider(piece_id, provided_by, band_id)
        gig_sheets.clear_decisions(piece_id)
    return _view(gig_sheet, whos, gig_sheets)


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
    return _view(gig_sheet, whos, gig_sheets)


def copy_gig_sheet(
    link: str,
    email: str | None,
    gig_date: date,
    *,
    gig_sheets: GigSheetRepository,
) -> GigSheetView:
    """A new gig sheet of the same organizer, for another date, with the city,
    the bands and the pieces of this one and who provides each piece."""
    gig_sheet, _ = _open(link, email, Action.COPY_GIG_SHEET, gig_sheets)
    copy = gig_sheets.add(
        link=new_token(),
        organizer=gig_sheet.organizer,
        gig_date=gig_date,
        city=gig_sheet.city,
    )
    bands = {
        band.id: gig_sheets.add_band(copy.id, band.name).id
        for band in gig_sheets.bands_of(gig_sheet.id)
    }
    for piece in gig_sheets.pieces_of(gig_sheet.id):
        added = gig_sheets.add_piece(copy.id, piece.name, piece.specs)
        if piece.provided_by is not None:
            gig_sheets.set_provider(
                added.id,
                piece.provided_by,
                None if piece.band_id is None else bands[piece.band_id],
            )
    whos = who_asks(email=email, organizer=copy.organizer, through_link=True)
    return _view(copy, whos, gig_sheets)


def publish_wanted(
    link: str,
    email: str | None,
    piece_id: int,
    deadline: datetime,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    """Asks in public for a piece of the gig sheet."""
    gig_sheet, _ = _open(link, email, Action.PUBLISH_WANTED, gig_sheets)
    piece = _piece(gig_sheet, piece_id, gig_sheets)
    published = wanted.add(
        gig_sheet_id=gig_sheet.id,
        piece_id=piece.id,
        name=piece.name,
        deadline=deadline,
    )
    return wanted_view(
        published,
        gig_sheet,
        email,
        through_link=True,
        wanted=wanted,
        deals=deals,
        clock=clock,
    )


def _open(
    link: str, email: str | None, action: Action, gig_sheets: GigSheetRepository
) -> tuple[GigSheet, frozenset[Who]]:
    """The gig sheet the link opens, and who whoever asks is for it, once the
    permissions let them do `action`."""
    gig_sheet = gig_sheets.find_by_link(link)
    if gig_sheet is None:
        raise Refused("gig_sheet_not_found")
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


def _view(
    gig_sheet: GigSheet, whos: frozenset[Who], gig_sheets: GigSheetRepository
) -> GigSheetView:
    return GigSheetView(
        gig_sheet=gig_sheet,
        bands=gig_sheets.bands_of(gig_sheet.id),
        pieces=gig_sheets.pieces_of(gig_sheet.id),
        decisions=gig_sheets.decisions_of(gig_sheet.id),
        actions=allowed_on_gig_sheet(whos),
    )
