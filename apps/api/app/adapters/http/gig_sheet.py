from datetime import date, datetime, time
from typing import Annotated

from fastapi import APIRouter, Depends, Path, Response
from pydantic import BaseModel, Field, StringConstraints

from app.adapters.http.asker import Email
from app.adapters.http.dependencies import (
    get_clock,
    get_deal_repository,
    get_fact_repository,
    get_gig_sheet_repository,
    get_mailer,
    get_sign_in_code_repository,
    get_wanted_repository,
)
from app.adapters.http.errors import errors
from app.application import gig_sheet
from app.application.gig_sheet import (
    GigSheetList,
    GigSheetListed,
    GigSheetView,
    PieceAsked,
)
from app.application.ports import (
    Clock,
    DealRepository,
    FactRepository,
    GigSheetRepository,
    Mailer,
    SignInCodeRepository,
    WantedRepository,
)
from app.domain.gig_sheet import Decision, Provider
from app.domain.permissions import Action, State
from app.domain.wanted import plan_b_of

router = APIRouter(tags=["gig_sheet"])

Link = Annotated[str, Path(max_length=128)]
Name = Annotated[str, Field(min_length=1, max_length=200)]
# What is written in a field, without the blanks around it: a field with only
# blanks is empty.
Written = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]
Specs = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)
]
GigSheets = Annotated[GigSheetRepository, Depends(get_gig_sheet_repository)]
WantedStore = Annotated[WantedRepository, Depends(get_wanted_repository)]
Deals = Annotated[DealRepository, Depends(get_deal_repository)]
Facts = Annotated[FactRepository, Depends(get_fact_repository)]
TheClock = Annotated[Clock, Depends(get_clock)]
TheMailer = Annotated[Mailer, Depends(get_mailer)]
Codes = Annotated[SignInCodeRepository, Depends(get_sign_in_code_repository)]


class BandResponse(BaseModel):
    id: int
    name: str


class DecisionResponse(BaseModel):
    band: int
    decision: Decision
    declared_by: str
    # `None` in a decision from before they were kept.
    declared_role: str | None
    declared_at: datetime | None


class PlanBResponse(BaseModel):
    # One of the three: a band of the lineup, the venue, or something else.
    provided_by: Provider | None
    band: int | None
    played_with: str | None


class PieceWantedResponse(BaseModel):
    """The latest wanted of a piece, as the gig sheet tells it."""

    id: int
    state: State
    deadline: datetime
    # Whether anybody replied to it.
    replied: bool
    # Whether it admits replies and its deadline is near.
    tense: bool
    # Whether its deal is closed, so that whoever rents the piece brings it.
    deal_closed: bool
    # `None` in a wanted from before the plan B was asked.
    plan_b: PlanBResponse | None


class PieceResponse(BaseModel):
    id: int
    name: str
    provided_by: Provider | None
    band: int | None
    specs: str | None
    decisions: list[DecisionResponse]
    # `None` when it has never been asked for.
    wanted: PieceWantedResponse | None
    # What whoever asks may do with the piece, which goes by its wanted.
    actions: list[Action]


class GigSheetResponse(BaseModel):
    link: str
    gig_date: date
    # `None` when it was not written: the venue only in a gig sheet from before
    # it was asked.
    venue: str | None
    city: str | None
    address: str | None
    contact_name: str | None
    contact_phone: str | None
    soundcheck_time: time | None
    gig_time: time | None
    end_time: time | None
    bands: list[BandResponse]
    pieces: list[PieceResponse]
    actions: list[Action]


class ToMarkResponse(BaseModel):
    """Whose outcome is left to mark."""

    # Whoever rented the piece.
    name: str
    # The deal of that piece.
    deal: int


class GigSheetListedResponse(BaseModel):
    """What a row of the list of gig sheets needs of one."""

    link: str
    gig_date: date
    # `None` when it was not written.
    venue: str | None
    city: str | None
    pieces: int
    # How many of the pieces have nothing missing.
    resolved: int
    # The first outcome of a deal the organizer has yet to mark, from the day
    # after the gig. `None` when there is none.
    to_mark: ToMarkResponse | None


class GigSheetListResponse(BaseModel):
    # The nearest first.
    upcoming: list[GigSheetListedResponse]
    # The latest first. A gig is over from the day after.
    past: list[GigSheetListedResponse]


class GigSheetCreation(BaseModel):
    gig_date: date
    venue: Written
    city: Written
    address: Written | None = None
    contact_name: Written | None = None
    contact_phone: Written | None = None
    soundcheck_time: time | None = None
    gig_time: time | None = None
    end_time: time | None = None
    # No gig has more bands than this, and each one is a write.
    bands: Annotated[list[Written], Field(min_length=1, max_length=20)]


class GigSheetEdit(BaseModel):
    gig_date: date


class PieceAddition(BaseModel):
    name: Name
    specs: Specs | None = None


class PieceChange(BaseModel):
    name: Name
    specs: Specs | None = None


class ProviderChoice(BaseModel):
    # `None` when nobody provides it yet.
    provided_by: Provider | None
    # The band that provides it, when a band does.
    band: int | None = None


class BandDecisionBody(BaseModel):
    decision: Decision
    declared_by: Written
    declared_role: Written


class GigSheetCopy(BaseModel):
    """The new night. Only its day is required: what is not written stays empty,
    and nothing of it comes from the gig sheet that is copied."""

    gig_date: date
    venue: Written | None = None
    city: Written | None = None
    address: Written | None = None
    contact_name: Written | None = None
    contact_phone: Written | None = None
    soundcheck_time: time | None = None
    gig_time: time | None = None
    end_time: time | None = None


def piece_wanted(asked: PieceAsked) -> PieceWantedResponse | None:
    if asked.wanted is None:
        return None
    plan_b = plan_b_of(asked.wanted)
    return PieceWantedResponse(
        id=asked.wanted.id,
        state=asked.state,
        deadline=asked.wanted.deadline,
        replied=asked.replied,
        tense=asked.tense,
        deal_closed=asked.deal_closed,
        plan_b=None
        if plan_b is None
        else PlanBResponse(
            provided_by=Provider.BAND
            if plan_b.band_id is not None
            else Provider.VENUE
            if plan_b.venue
            else None,
            band=plan_b.band_id,
            played_with=plan_b.played_with,
        ),
    )


def answer(view: GigSheetView) -> GigSheetResponse:
    return GigSheetResponse(
        link=view.gig_sheet.link,
        gig_date=view.gig_sheet.gig_date,
        venue=view.gig_sheet.venue,
        city=view.gig_sheet.city,
        address=view.gig_sheet.address,
        contact_name=view.gig_sheet.contact_name,
        contact_phone=view.gig_sheet.contact_phone,
        soundcheck_time=view.gig_sheet.soundcheck_time,
        gig_time=view.gig_sheet.gig_time,
        end_time=view.gig_sheet.end_time,
        bands=[BandResponse(id=band.id, name=band.name) for band in view.bands],
        pieces=[
            PieceResponse(
                id=piece.id,
                name=piece.name,
                provided_by=piece.provided_by,
                band=piece.band_id,
                specs=piece.specs,
                decisions=[
                    DecisionResponse(
                        band=decision.band_id,
                        decision=decision.decision,
                        declared_by=decision.declared_by,
                        declared_role=decision.declared_role,
                        declared_at=decision.declared_at,
                    )
                    for decision in view.decisions
                    if decision.piece_id == piece.id
                ],
                wanted=piece_wanted(view.asked[piece.id]),
                actions=view.asked[piece.id].actions,
            )
            for piece in view.pieces
        ],
        actions=view.actions,
    )


def listed(row: GigSheetListed) -> GigSheetListedResponse:
    return GigSheetListedResponse(
        link=row.gig_sheet.link,
        gig_date=row.gig_sheet.gig_date,
        venue=row.gig_sheet.venue,
        city=row.gig_sheet.city,
        pieces=row.pieces,
        resolved=row.resolved,
        to_mark=None
        if row.to_mark is None
        else ToMarkResponse(name=row.to_mark.supplier_name, deal=row.to_mark.deal_id),
    )


def answer_list(listing: GigSheetList) -> GigSheetListResponse:
    return GigSheetListResponse(
        upcoming=[listed(row) for row in listing.upcoming],
        past=[listed(row) for row in listing.past],
    )


@router.get("/gig-sheets", responses=errors(401))
def list_gig_sheets(
    email: Email,
    gig_sheets: GigSheets,
    wanted: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> GigSheetListResponse:
    return answer_list(
        gig_sheet.list_gig_sheets(
            email, gig_sheets=gig_sheets, wanted=wanted, deals=deals, clock=clock
        )
    )


@router.post("/gig-sheets", status_code=201, responses=errors(401, 422))
def create_gig_sheet(
    body: GigSheetCreation, email: Email, gig_sheets: GigSheets
) -> GigSheetResponse:
    return answer(
        gig_sheet.create_gig_sheet(
            email,
            body.gig_date,
            body.venue,
            body.city,
            body.address,
            body.contact_name,
            body.contact_phone,
            body.soundcheck_time,
            body.gig_time,
            body.end_time,
            body.bands,
            gig_sheets=gig_sheets,
        )
    )


@router.get("/gig-sheets/{link}", responses=errors(403, 404))
def read_gig_sheet(
    link: Link,
    email: Email,
    gig_sheets: GigSheets,
    wanted: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> GigSheetResponse:
    return answer(
        gig_sheet.read_gig_sheet(
            link, email, gig_sheets=gig_sheets, wanted=wanted, deals=deals, clock=clock
        )
    )


@router.patch("/gig-sheets/{link}", responses=errors(403, 404, 422))
def edit_gig_sheet(
    link: Link,
    body: GigSheetEdit,
    email: Email,
    gig_sheets: GigSheets,
    wanted: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> GigSheetResponse:
    return answer(
        gig_sheet.edit_gig_sheet(
            link,
            email,
            body.gig_date,
            gig_sheets=gig_sheets,
            wanted=wanted,
            deals=deals,
            clock=clock,
        )
    )


@router.post(
    "/gig-sheets/{link}/pieces",
    responses={
        **errors(403, 404, 422),
        200: {
            "headers": {
                "Location": {
                    "description": "The address of the piece that was added.",
                    "schema": {"type": "string"},
                }
            }
        },
    },
)
def edit_piece(
    link: Link,
    body: PieceAddition,
    email: Email,
    gig_sheets: GigSheets,
    wanted: WantedStore,
    deals: Deals,
    clock: TheClock,
    response: Response,
) -> GigSheetResponse:
    view, piece = gig_sheet.edit_piece(
        link,
        email,
        body.name,
        body.specs,
        gig_sheets=gig_sheets,
        wanted=wanted,
        deals=deals,
        clock=clock,
    )
    response.headers["Location"] = f"/gig-sheets/{link}/pieces/{piece.id}"
    return answer(view)


@router.patch("/gig-sheets/{link}/pieces/{piece}", responses=errors(403, 404, 422))
def change_piece(
    link: Link,
    piece: int,
    body: PieceChange,
    email: Email,
    gig_sheets: GigSheets,
    wanted: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> GigSheetResponse:
    return answer(
        gig_sheet.change_piece(
            link,
            email,
            piece,
            body.name,
            body.specs,
            gig_sheets=gig_sheets,
            wanted=wanted,
            deals=deals,
            clock=clock,
        )
    )


@router.put(
    "/gig-sheets/{link}/pieces/{piece}/provider", responses=errors(403, 404, 422)
)
def set_who_provides(
    link: Link,
    piece: int,
    body: ProviderChoice,
    email: Email,
    gig_sheets: GigSheets,
    wanted: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    clock: TheClock,
) -> GigSheetResponse:
    return answer(
        gig_sheet.set_who_provides(
            link,
            email,
            piece,
            body.provided_by,
            body.band,
            gig_sheets=gig_sheets,
            wanted=wanted,
            deals=deals,
            mailer=mailer,
            clock=clock,
        )
    )


@router.put(
    "/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
    responses=errors(403, 404, 422),
)
def say_accepts_shared_or_brings_own(
    link: Link,
    piece: int,
    band: int,
    body: BandDecisionBody,
    email: Email,
    gig_sheets: GigSheets,
    wanted: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> GigSheetResponse:
    return answer(
        gig_sheet.say_accepts_shared_or_brings_own(
            link,
            email,
            piece,
            band,
            body.decision,
            body.declared_by,
            body.declared_role,
            gig_sheets=gig_sheets,
            wanted=wanted,
            deals=deals,
            clock=clock,
        )
    )


@router.post(
    "/gig-sheets/{link}/copies", status_code=201, responses=errors(403, 404, 422)
)
def copy_gig_sheet(
    link: Link, body: GigSheetCopy, email: Email, gig_sheets: GigSheets
) -> GigSheetResponse:
    return answer(
        gig_sheet.copy_gig_sheet(
            link,
            email,
            body.gig_date,
            body.venue,
            body.city,
            body.address,
            body.contact_name,
            body.contact_phone,
            body.soundcheck_time,
            body.gig_time,
            body.end_time,
            gig_sheets=gig_sheets,
        )
    )
