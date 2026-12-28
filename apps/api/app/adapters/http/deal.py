from datetime import date, datetime, time
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel, Field, StringConstraints

from app.adapters.http.asker import Email
from app.adapters.http.dependencies import get_session_repository, get_web_url
from app.adapters.http.errors import errors
from app.adapters.http.gig_sheet import (
    Codes,
    Deals,
    Facts,
    GigSheets,
    TheClock,
    TheMailer,
    WantedStore,
)
from app.adapters.http.session_cookie import SecureCookies, keep_session
from app.application import deal
from app.application.deal import DealView, NewTimes, SeenTimes, WhomToCall
from app.application.ports import SessionRepository
from app.domain.deal import FinalTime, Marking, Outcome, Reason
from app.domain.permissions import Action, State, Who

router = APIRouter(tags=["deal"])


class TermsResponse(BaseModel):
    """What the deal says, as both parties read it before accepting: the
    piece, the gig and the money. Never whom to call: whoever rents the piece
    sees it once they accept."""

    # The piece that is asked for, and the one whoever replied has.
    piece: str
    reply_piece: str | None
    reply_specs: str | None
    price: Decimal | None
    gig_date: date
    venue: str | None
    city: str | None
    address: str | None
    # The name of whoever organizes, who will read whom to call.
    organizer_name: str | None
    # The address in whose name whoever rents the piece accepts. Only to
    # them: nobody else reads it, whoever organizes neither.
    supplier_email: str | None
    # Whether whoever replied said that somebody of the lineup knows them.
    vouched: bool


class DealPlanBResponse(BaseModel):
    """What happens with the piece without a deal, by one of its three: the
    name of the band of the lineup that brings it, the venue, or what it is
    played with."""

    band: str | None
    venue: bool
    played_with: str | None


class MarkedResponse(BaseModel):
    """What whoever asks marked of the other party, and when. Never what
    the other party marked, nor the text the other party wrote."""

    outcome: Outcome
    reasons: list[Reason]
    # What they wrote, which only they read (question 256 of the plan).
    note: str | None
    # Missing in what was marked before the day was kept.
    marked_at: datetime | None


class DealResponse(BaseModel):
    id: int
    state: State
    organizer_accepted_at: datetime | None
    supplier_accepted_at: datetime | None
    reconfirm_by: datetime | None
    # The last day to reconfirm, at the venue: `reconfirm_by` is when it ends.
    reconfirm_until: date | None
    reconfirmed_at: datetime | None
    cancelled_at: datetime | None
    # The party that cancelled it, which both read. `None` too in a cancelled
    # deal that nobody reconfirmed in time.
    cancelled_by: Who | None
    # The final times, at the venue.
    delivery_time: time | None
    pickup_time: time | None
    # The times that changed since whoever rents the piece reconfirmed them:
    # they reconfirm them again, without a deadline (question 186 of the plan).
    changed_times: list[FinalTime]
    # Whom to call, as whoever rents the piece wrote it when they accepted, and
    # the phone of whoever organizes. Both parties read them once the deal is
    # closed: before, neither has accepted yet.
    supplier_name: str | None
    supplier_phone: str | None
    organizer_phone: str | None
    # Where whoever organizes goes back to: their gig sheet and the piece of
    # the deal. Only they read them: the link opens the sheet.
    gig_sheet_link: str | None
    piece_id: int | None
    # The plan B of the wanted, only to whoever organizes: whoever rents the
    # piece never reads it (question 188 of the plan). `None` too in a wanted
    # from before it was asked.
    plan_b: DealPlanBResponse | None
    actions: list[Action]
    # What whoever asks marked of the other party, once they did.
    marked: MarkedResponse | None
    terms: TermsResponse


class Acceptance(BaseModel):
    """Whom to call of whoever rents the piece: they write it when they
    accept. Whoever organizes accepts without it."""

    name: Annotated[str, StringConstraints(strip_whitespace=True, max_length=200)] = ""
    phone: Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)] = ""

    def whom_to_call(self) -> WhomToCall | None:
        if not self.name or not self.phone:
            return None
        return WhomToCall(name=self.name, phone=self.phone)


class DealLink(BaseModel):
    # The token of the link of the "you have been chosen" email.
    token: Annotated[str, Field(min_length=1, max_length=128)]


class FinalTimes(BaseModel):
    """The time of delivery and the time of pickup, at the venue, and the
    last day to reconfirm them, which is asked only while the deal was never
    reconfirmed."""

    delivery_time: time
    pickup_time: time
    reconfirm_until: date | None = None


class Reconfirmation(BaseModel):
    """The two times whoever rents the piece had in front of them: they
    reconfirm those, and no others."""

    delivery_time: time
    pickup_time: time


class OutcomeBody(BaseModel):
    # Whether the other party fulfilled the deal.
    outcome: Outcome
    # Why not: one or more of the closed list of whoever marks it, and what
    # they wrote, which is optional.
    reasons: list[Reason] = []
    note: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] = ""

    def marking(self) -> Marking:
        return Marking(
            self.outcome, tuple(dict.fromkeys(self.reasons)), self.note or None
        )


def marked_of(view: DealView) -> MarkedResponse | None:
    if view.marked is None:
        return None
    return MarkedResponse(
        outcome=view.marked.outcome,
        reasons=list(view.marked.reasons),
        note=view.marked.note,
        marked_at=view.marked.marked_at,
    )


def plan_b_answer(view: DealView) -> DealPlanBResponse | None:
    if view.plan_b is None:
        return None
    return DealPlanBResponse(
        band=view.plan_b.band,
        venue=view.plan_b.venue,
        played_with=view.plan_b.played_with,
    )


def answer(view: DealView) -> DealResponse:
    return DealResponse(
        id=view.deal.id,
        state=view.state,
        organizer_accepted_at=view.deal.organizer_accepted_at,
        supplier_accepted_at=view.deal.supplier_accepted_at,
        reconfirm_by=view.deal.reconfirm_by,
        reconfirm_until=view.reconfirm_until,
        reconfirmed_at=view.deal.reconfirmed_at,
        cancelled_at=view.deal.cancelled_at,
        cancelled_by=view.deal.cancelled_by,
        delivery_time=view.deal.delivery_time,
        pickup_time=view.deal.pickup_time,
        changed_times=view.changed_times,
        supplier_name=view.deal.supplier_name if view.deal.closed else None,
        supplier_phone=view.deal.supplier_phone if view.deal.closed else None,
        organizer_phone=view.gig_sheet.contact_phone if view.deal.closed else None,
        gig_sheet_link=view.gig_sheet.link if view.by_organizer else None,
        piece_id=view.wanted.piece_id if view.by_organizer else None,
        plan_b=plan_b_answer(view),
        actions=view.actions,
        marked=marked_of(view),
        terms=TermsResponse(
            piece=view.wanted.name,
            reply_piece=view.reply.piece,
            reply_specs=view.reply.specs,
            price=view.reply.price,
            gig_date=view.gig_sheet.gig_date,
            venue=view.gig_sheet.venue,
            city=view.gig_sheet.city,
            address=view.gig_sheet.address,
            organizer_name=view.gig_sheet.contact_name,
            supplier_email=view.reply.email if view.by_replier else None,
            vouched=view.reply.vouched,
        ),
    )


@router.get("/deals/{deal_id}", responses=errors(403, 404))
def read_deal(
    deal_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.read_deal(
            deal_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
        )
    )


@router.post("/deals/{deal_id}/acceptance", responses=errors(403, 404, 422, 503))
def accept_deal(
    deal_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    facts: Facts,
    clock: TheClock,
    web_url: Annotated[str, Depends(get_web_url)],
    body: Acceptance | None = None,
) -> DealResponse:
    return answer(
        deal.accept_deal(
            deal_id,
            email,
            None if body is None else body.whom_to_call(),
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            facts=facts,
            clock=clock,
            web_url=web_url,
        )
    )


@router.post("/deals/{deal_id}/link", responses=errors(400, 403, 404, 422))
def open_deal_link(
    deal_id: int,
    body: DealLink,
    response: Response,
    secure: SecureCookies,
    codes: Codes,
    sessions: Annotated[SessionRepository, Depends(get_session_repository)],
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> DealResponse:
    """Opens the link of the "you have been chosen" email, which identifies
    whoever replied. Once they may no longer read the deal, it answers 403 with
    why, and with the day, the venue and the piece."""
    view, token = deal.open_deal_link(
        deal_id,
        body.token,
        codes=codes,
        sessions=sessions,
        gig_sheets=gig_sheets,
        wanted=wanted_store,
        deals=deals,
        clock=clock,
    )
    keep_session(response, token, secure=secure)
    return answer(view)


@router.post("/deals/{deal_id}/decline", responses=errors(403, 404, 503))
def decline_deal(
    deal_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    clock: TheClock,
    web_url: Annotated[str, Depends(get_web_url)],
) -> DealResponse:
    return answer(
        deal.decline_deal(
            deal_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            clock=clock,
            web_url=web_url,
        )
    )


@router.put("/deals/{deal_id}/times", responses=errors(403, 404, 422, 503))
def set_final_times(
    deal_id: int,
    body: FinalTimes,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    clock: TheClock,
    web_url: Annotated[str, Depends(get_web_url)],
) -> DealResponse:
    return answer(
        deal.set_final_times(
            deal_id,
            email,
            NewTimes(
                delivery=body.delivery_time,
                pickup=body.pickup_time,
                reconfirm_until=body.reconfirm_until,
            ),
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            clock=clock,
            web_url=web_url,
        )
    )


@router.post("/deals/{deal_id}/reconfirmation", responses=errors(403, 404, 409, 422))
def reconfirm(
    deal_id: int,
    body: Reconfirmation,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    facts: Facts,
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.reconfirm(
            deal_id,
            email,
            SeenTimes(delivery=body.delivery_time, pickup=body.pickup_time),
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            facts=facts,
            clock=clock,
        )
    )


@router.post("/deals/{deal_id}/cancellation", responses=errors(403, 404))
def cancel_deal(
    deal_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    mailer: TheMailer,
    facts: Facts,
    clock: TheClock,
    web_url: Annotated[str, Depends(get_web_url)],
) -> DealResponse:
    return answer(
        deal.cancel_deal(
            deal_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            mailer=mailer,
            facts=facts,
            clock=clock,
            web_url=web_url,
        )
    )


@router.post("/deals/{deal_id}/outcome", responses=errors(403, 404, 422))
def mark_outcome(
    deal_id: int,
    body: OutcomeBody,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    facts: Facts,
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.mark_outcome(
            deal_id,
            email,
            body.marking(),
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            facts=facts,
            clock=clock,
        )
    )
