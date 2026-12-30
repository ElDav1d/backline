import hmac
from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Self

from fastapi import APIRouter, Depends, Header, HTTPException, Path
from pydantic import AwareDatetime, BaseModel, Field, model_validator

from app.adapters.http.asker import Email
from app.adapters.http.dependencies import (
    forget_old_origins,
    get_deadline_notice_secret,
    get_web_url,
)
from app.adapters.http.errors import errors
from app.adapters.http.gig_sheet import (
    Codes,
    Deals,
    Facts,
    GigSheets,
    Link,
    Name,
    Specs,
    TheClock,
    TheMailer,
    WantedStore,
    Written,
)
from app.application import gig_sheet, wanted
from app.application.facts import record_unreconfirmed_deals
from app.application.wanted import Board, ReplyData, WantedPage, WantedView
from app.domain.gig_sheet import Provider
from app.domain.permissions import Action, State
from app.domain.wanted import PlanB

router = APIRouter(tags=["wanted"])

Address = Annotated[str, Field(pattern=r"^[^@\s]+@[^@\s]+$", max_length=254)]
# As long as the city of a gig sheet may be.
City = Annotated[str, Path(max_length=200)]


class WantedResponse(BaseModel):
    id: int
    name: str
    deadline: datetime
    state: State
    actions: list[Action]


class WantedPageResponse(BaseModel):
    """What the public page of a wanted shows. A field without a value does
    not come out."""

    id: int
    piece: str
    specs: str | None = None
    gig_date: date
    venue: str | None = None
    city: str | None = None
    deadline: datetime
    actions: list[Action]
    # Only for whoever may read its replies.
    state: State | None = None


class BoardWantedResponse(BaseModel):
    """A wanted as the board of its city shows it. Its specs are left out: they
    are on its own page."""

    id: int
    piece: str
    gig_date: date
    venue: str | None = None
    # Not shown: whoever keeps the answer knows until when it holds.
    deadline: datetime
    actions: list[Action]


class BoardResponse(BaseModel):
    """What the board of a city shows. A field without a value does not come
    out."""

    # What goes in the address of the board, however the city was asked for.
    key: str
    # Only with some wanted: the board of a city with none does not name it.
    city: str | None = None
    wanted: list[BoardWantedResponse]


class ReplyResponse(BaseModel):
    """A reply as whoever organizes reads it. Never the address of whoever
    replied. A reply from before the rest was asked has none of it."""

    id: int
    piece: str | None
    specs: str | None
    price: Decimal | None
    vouched: bool


class RepliesResponse(BaseModel):
    replies: list[ReplyResponse]
    actions: list[Action]
    # The reply chosen whose deal is not closed, if there is one.
    chosen: int | None
    # The replies whose author said they cannot bring the piece: they are not
    # chosen again.
    declined: list[int]


class PlanBBody(BaseModel):
    """What happens with the piece if there is no deal: exactly one of a band
    of the lineup, the venue, or what it is played with."""

    provided_by: Provider | None = None
    band: int | None = None
    played_with: Written | None = None

    @model_validator(mode="after")
    def says_one_thing(self) -> Self:
        provides = self.provided_by is not None
        if provides == (self.played_with is not None):
            raise ValueError("A plan B says who provides the piece or what plays")
        if (self.provided_by == Provider.BAND) != (self.band is not None):
            raise ValueError("A band provides it only if the plan B says which")
        return self

    def to_plan_b(self) -> PlanB:
        return PlanB(
            band_id=self.band,
            venue=self.provided_by == Provider.VENUE,
            played_with=self.played_with,
        )


class WantedPublication(BaseModel):
    # No price: whoever replies puts it.
    deadline: AwareDatetime
    plan_b: PlanBBody


class WantedPieceEdit(BaseModel):
    name: Name


class WantedDeadlineEdit(BaseModel):
    """The deadline, the plan B or both: whatever is sent is changed together,
    or nothing is."""

    deadline: AwareDatetime | None = None
    plan_b: PlanBBody | None = None

    @model_validator(mode="after")
    def changes_something(self) -> Self:
        if self.deadline is None and self.plan_b is None:
            raise ValueError("A change says the deadline, the plan B or both")
        return self


class ReplyBody(BaseModel):
    # Only to tell them if their reply is chosen. Nobody else sees it.
    email: Address
    piece: Written
    specs: Specs
    # In euros, to the cent.
    price: Annotated[Decimal, Field(gt=0, max_digits=9, decimal_places=2)]
    vouched: bool = False


class ReplyChoice(BaseModel):
    reply: int


def answer(view: WantedView) -> WantedResponse:
    return WantedResponse(
        id=view.wanted.id,
        name=view.wanted.name,
        deadline=view.wanted.deadline,
        state=view.state,
        actions=view.actions,
    )


@router.post(
    "/gig-sheets/{link}/pieces/{piece}/wanted",
    status_code=201,
    responses=errors(403, 404, 409, 422),
)
def publish_wanted(
    link: Link,
    piece: int,
    body: WantedPublication,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    facts: Facts,
    clock: TheClock,
) -> WantedResponse:
    return answer(
        gig_sheet.publish_wanted(
            link,
            email,
            piece,
            body.deadline,
            body.plan_b.to_plan_b(),
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            facts=facts,
            clock=clock,
        )
    )


@router.patch("/gig-sheets/{link}/wanted/{wanted_id}", responses=errors(403, 404, 422))
def edit_wanted_piece(
    link: Link,
    wanted_id: int,
    body: WantedPieceEdit,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> WantedResponse:
    return answer(
        wanted.edit_wanted_piece(
            link,
            wanted_id,
            email,
            body.name,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
        )
    )


@router.put(
    "/gig-sheets/{link}/wanted/{wanted_id}/deadline", responses=errors(403, 404, 422)
)
def edit_wanted_deadline(
    link: Link,
    wanted_id: int,
    body: WantedDeadlineEdit,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> WantedResponse:
    return answer(
        wanted.edit_wanted_deadline(
            link,
            wanted_id,
            email,
            body.deadline,
            None if body.plan_b is None else body.plan_b.to_plan_b(),
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
        )
    )


@router.post(
    "/gig-sheets/{link}/wanted/{wanted_id}/closure", responses=errors(403, 404)
)
def close_wanted(
    link: Link,
    wanted_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    clock: TheClock,
) -> WantedResponse:
    return answer(
        wanted.close_wanted(
            link,
            wanted_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            clock=clock,
        )
    )


@router.get("/gig-sheets/{link}/wanted/{wanted_id}/replies", responses=errors(403, 404))
def read_replies(
    link: Link,
    wanted_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> RepliesResponse:
    view = wanted.read_replies(
        link,
        wanted_id,
        email,
        gig_sheets=gig_sheets,
        wanted=wanted_store,
        deals=deals,
        clock=clock,
    )
    return RepliesResponse(
        replies=[
            ReplyResponse(
                id=one.id,
                piece=one.piece,
                specs=one.specs,
                price=one.price,
                vouched=one.vouched,
            )
            for one in view.replies
        ],
        actions=view.actions,
        chosen=view.chosen,
        declined=view.declined,
    )


@router.put(
    "/gig-sheets/{link}/wanted/{wanted_id}/choice",
    responses=errors(403, 404, 409, 422, 503),
)
def choose_reply(
    link: Link,
    wanted_id: int,
    body: ReplyChoice,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    codes: Codes,
    mailer: TheMailer,
    facts: Facts,
    clock: TheClock,
    web_url: Annotated[str, Depends(get_web_url)],
) -> WantedResponse:
    return answer(
        wanted.choose_reply(
            link,
            wanted_id,
            email,
            body.reply,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            codes=codes,
            mailer=mailer,
            facts=facts,
            clock=clock,
            web_url=web_url,
        )
    )


@router.delete(
    "/gig-sheets/{link}/wanted/{wanted_id}/choice", responses=errors(403, 404, 503)
)
def withdraw_choice(
    link: Link,
    wanted_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    clock: TheClock,
) -> WantedResponse:
    return answer(
        wanted.withdraw_choice(
            link,
            wanted_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            clock=clock,
        )
    )


def page(found: WantedPage) -> WantedPageResponse:
    return WantedPageResponse(
        id=found.wanted.id,
        piece=found.wanted.name,
        specs=found.specs,
        gig_date=found.gig_sheet.gig_date,
        venue=found.gig_sheet.venue,
        city=found.gig_sheet.city,
        deadline=found.wanted.deadline,
        actions=found.actions,
        state=found.state,
    )


@router.get(
    "/wanted/{wanted_id}",
    responses=errors(403, 404),
    response_model_exclude_none=True,
)
def read_wanted(
    wanted_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> WantedPageResponse:
    return page(
        wanted.read_wanted(
            wanted_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
        )
    )


@router.post(
    "/wanted/{wanted_id}/replies",
    responses=errors(403, 404, 422, 429, 503),
    response_model_exclude_none=True,
)
def reply(
    wanted_id: int,
    body: ReplyBody,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    facts: Facts,
    clock: TheClock,
    web_url: Annotated[str, Depends(get_web_url)],
) -> WantedPageResponse:
    return page(
        wanted.reply(
            wanted_id,
            email,
            ReplyData(
                email=body.email,
                piece=body.piece,
                specs=body.specs,
                price=body.price,
                vouched=body.vouched,
            ),
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            facts=facts,
            clock=clock,
            web_url=web_url,
        )
    )


def board(found: Board) -> BoardResponse:
    return BoardResponse(
        key=found.key,
        city=found.city,
        wanted=[
            BoardWantedResponse(
                id=row.wanted.id,
                piece=row.wanted.name,
                gig_date=row.gig_sheet.gig_date,
                venue=row.gig_sheet.venue,
                deadline=row.wanted.deadline,
                actions=row.actions,
            )
            for row in found.rows
        ],
    )


# The rest of the address is the city, slashes included: «Alicante/Alacant».
@router.get(
    "/board/{city:path}",
    responses=errors(404, 422),
    response_model_exclude_none=True,
)
def read_board(
    city: City,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> BoardResponse:
    return board(wanted.read_board(city, wanted=wanted_store, deals=deals, clock=clock))


class NoticesResponse(BaseModel):
    noticed: int


def check_deadline_notice_secret(
    secret: Annotated[str | None, Depends(get_deadline_notice_secret)],
    shown: Annotated[str, Header(alias="X-Deadline-Notice-Secret")] = "",
) -> None:
    if secret is None or not hmac.compare_digest(shown.encode(), secret.encode()):
        raise HTTPException(status_code=401)


@router.post(
    "/deadline-notices",
    responses=errors(401),
    # In this order: without the secret, nothing is erased. This is the only
    # daily pass, so the erasing of old origins goes with it.
    dependencies=[
        Depends(check_deadline_notice_secret),
        Depends(forget_old_origins),
    ],
)
def notify_expired_wanted(
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    facts: Facts,
    mailer: TheMailer,
    clock: TheClock,
    web_url: Annotated[str, Depends(get_web_url)],
) -> NoticesResponse:
    """For the daily workflow, not for a person: tells whoever organizes each
    wanted whose deadline passed with no deal. It also records as cancelled
    each deal nobody reconfirmed in time, and erases the IP of every code asked
    for more than a day before."""
    # Before any email goes out: if this fails, nothing was sent.
    record_unreconfirmed_deals(
        gig_sheets=gig_sheets,
        wanted=wanted_store,
        deals=deals,
        facts=facts,
        clock=clock,
    )
    return NoticesResponse(
        noticed=wanted.notify_expired_wanted(
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            clock=clock,
            web_url=web_url,
        )
    )
