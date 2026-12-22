from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Response
from pydantic import AwareDatetime, BaseModel, Field

from app.adapters.http.asker import Email
from app.adapters.http.dependencies import get_session_repository, get_web_url
from app.adapters.http.errors import errors
from app.adapters.http.gig_sheet import (
    Codes,
    Deals,
    GigSheets,
    TheClock,
    TheMailer,
    WantedStore,
)
from app.adapters.http.session_cookie import SecureCookies, keep_session
from app.application import deal
from app.application.deal import DealView
from app.application.ports import SessionRepository
from app.domain.deal import Outcome
from app.domain.permissions import Action, State

router = APIRouter(tags=["deal"])


class DealResponse(BaseModel):
    id: int
    state: State
    organizer_accepted_at: datetime | None
    supplier_accepted_at: datetime | None
    reconfirm_by: datetime | None
    actions: list[Action]


class DealLink(BaseModel):
    # The token of the link of the "you have been chosen" email.
    token: Annotated[str, Field(min_length=1, max_length=128)]


class FinalTimes(BaseModel):
    # Until when whoever rents the piece may reconfirm.
    reconfirm_by: AwareDatetime


class OutcomeBody(BaseModel):
    # Whether the other party fulfilled the deal.
    outcome: Outcome


def answer(view: DealView) -> DealResponse:
    return DealResponse(
        id=view.deal.id,
        state=view.state,
        organizer_accepted_at=view.deal.organizer_accepted_at,
        supplier_accepted_at=view.deal.supplier_accepted_at,
        reconfirm_by=view.deal.reconfirm_by,
        actions=view.actions,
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


@router.post("/deals/{deal_id}/acceptance", responses=errors(403, 404))
def accept_deal(
    deal_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.accept_deal(
            deal_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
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


@router.put("/deals/{deal_id}/times", responses=errors(403, 404, 422))
def set_final_times(
    deal_id: int,
    body: FinalTimes,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.set_final_times(
            deal_id,
            email,
            body.reconfirm_by,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
        )
    )


@router.post("/deals/{deal_id}/reconfirmation", responses=errors(403, 404))
def reconfirm(
    deal_id: int,
    email: Email,
    gig_sheets: GigSheets,
    wanted_store: WantedStore,
    deals: Deals,
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.reconfirm(
            deal_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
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
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.cancel_deal(
            deal_id,
            email,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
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
    clock: TheClock,
) -> DealResponse:
    return answer(
        deal.mark_outcome(
            deal_id,
            email,
            body.outcome,
            gig_sheets=gig_sheets,
            wanted=wanted_store,
            deals=deals,
            clock=clock,
        )
    )
