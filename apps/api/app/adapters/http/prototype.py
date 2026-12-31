"""PROTOTYPE (#563), not to be merged. The accounts of whoever organizes and
whoever rents, their panel with its reputation, and the public list of wanted.

Everything is under `/prototype`. What opens a session answers only locally:
an account does not prove that the address is of whoever writes it, and the
entry with Google is simulated."""

from datetime import date, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel, Field

from app.adapters.http.dependencies import (
    get_account_repository,
    get_clock,
    get_secure_cookies,
    get_session_repository,
)
from app.adapters.http.errors import errors
from app.adapters.http.session_cookie import (
    SESSION_COOKIE,
    SecureCookies,
    keep_session,
)
from app.application import account
from app.application.account import AccountPanel
from app.application.ports import AccountRepository, Clock, SessionRepository
from app.domain.account import Reputation, Role
from app.domain.refusal import Refused

router = APIRouter(prefix="/prototype", tags=["prototype"])

Address = Annotated[str, Field(pattern=r"^[^@\s]+@[^@\s]+$", max_length=254)]
Name = Annotated[str, Field(min_length=1, max_length=80, pattern=r"\S")]
Password = Annotated[str, Field(min_length=1, max_length=200)]
Zone = Annotated[str, Field(max_length=80)]

Accounts = Annotated[AccountRepository, Depends(get_account_repository)]
Sessions = Annotated[SessionRepository, Depends(get_session_repository)]
TheClock = Annotated[Clock, Depends(get_clock)]


def only_locally(deployed: Annotated[bool, Depends(get_secure_cookies)]) -> None:
    """In the deployment nothing of the prototype opens a session."""
    if deployed:
        raise Refused("not_allowed")


OnlyLocally = Depends(only_locally)


class Registration(BaseModel):
    email: Address
    password: Password
    name: Name
    role: Role
    zone: Zone | None = None


class Entry(BaseModel):
    email: Address
    password: Password


class GoogleEntry(BaseModel):
    email: Address
    name: Name
    role: Role
    zone: Zone | None = None


class ReputationResponse(BaseModel):
    state: Reputation
    fulfilled: int
    failed: int


class SentReplyResponse(BaseModel):
    wanted_id: int
    piece: str
    gig_date: date
    city: str | None = None
    deal_id: int | None = None


class AccountResponse(BaseModel):
    email: str
    name: str
    role: Role
    zone: str | None = None
    with_google: bool
    reputation: ReputationResponse
    replies: list[SentReplyResponse]


class ListedWantedResponse(BaseModel):
    id: int
    piece: str
    gig_date: date
    venue: str | None = None
    city: str | None = None
    deadline: datetime


class WantedListResponse(BaseModel):
    wanted: list[ListedWantedResponse]


def panel(found: AccountPanel) -> AccountResponse:
    return AccountResponse(
        email=found.account.email,
        name=found.account.name,
        role=found.account.role,
        zone=found.account.zone,
        with_google=found.account.with_google,
        reputation=ReputationResponse(
            state=found.reputation.reputation,
            fulfilled=found.reputation.fulfilled,
            failed=found.reputation.failed,
        ),
        replies=[
            SentReplyResponse(
                wanted_id=reply.wanted_id,
                piece=reply.piece,
                gig_date=reply.gig_date,
                city=reply.city,
                deal_id=reply.deal_id,
            )
            for reply in found.replies
        ],
    )


@router.post(
    "/accounts",
    status_code=204,
    responses=errors(400, 403, 409, 422),
    dependencies=[OnlyLocally],
)
def register_account(
    body: Registration,
    response: Response,
    secure: SecureCookies,
    accounts: Accounts,
    sessions: Sessions,
    clock: TheClock,
) -> None:
    token = account.register_account(
        body.email,
        body.password,
        body.name,
        body.role,
        body.zone,
        accounts=accounts,
        sessions=sessions,
        clock=clock,
    )
    keep_session(response, token, secure=secure)


@router.post(
    "/account-session",
    status_code=204,
    responses=errors(400, 403, 422),
    dependencies=[OnlyLocally],
)
def enter_account(
    body: Entry,
    response: Response,
    secure: SecureCookies,
    accounts: Accounts,
    sessions: Sessions,
    clock: TheClock,
) -> None:
    token = account.enter_account(
        body.email, body.password, accounts=accounts, sessions=sessions, clock=clock
    )
    keep_session(response, token, secure=secure)


@router.post(
    "/google-session",
    status_code=204,
    responses=errors(400, 403, 422),
    dependencies=[OnlyLocally],
)
def enter_with_google(
    body: GoogleEntry,
    response: Response,
    secure: SecureCookies,
    accounts: Accounts,
    sessions: Sessions,
    clock: TheClock,
) -> None:
    token = account.enter_with_google(
        body.email,
        body.name,
        body.role,
        body.zone,
        accounts=accounts,
        sessions=sessions,
        clock=clock,
    )
    keep_session(response, token, secure=secure)


@router.get("/account", responses=errors(401, 404), response_model_exclude_none=True)
def read_account(
    request: Request, accounts: Accounts, sessions: Sessions, clock: TheClock
) -> AccountResponse:
    return panel(
        account.read_account(
            request.cookies.get(SESSION_COOKIE),
            accounts=accounts,
            sessions=sessions,
            clock=clock,
        )
    )


@router.get("/wanted", response_model_exclude_none=True)
def list_wanted(
    accounts: Accounts,
    clock: TheClock,
    city: Annotated[str | None, Field(max_length=80)] = None,
    piece: Annotated[str | None, Field(max_length=80)] = None,
) -> WantedListResponse:
    return WantedListResponse(
        wanted=[
            ListedWantedResponse(
                id=wanted.id,
                piece=wanted.piece,
                gig_date=wanted.gig_date,
                venue=wanted.venue,
                city=wanted.city,
                deadline=wanted.deadline,
            )
            for wanted in account.list_wanted(
                city, piece, accounts=accounts, clock=clock
            )
        ]
    )
