from typing import Annotated

from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel, Field

from app.adapters.http.dependencies import (
    get_clock,
    get_mailer,
    get_session_repository,
    get_sign_in_code_repository,
    get_web_url,
)
from app.adapters.http.errors import WrongCodeResponse, errors
from app.adapters.http.origin import Origin
from app.adapters.http.session_cookie import SecureCookies, keep_session
from app.application import sign_in
from app.application.ports import (
    Clock,
    Mailer,
    SessionRepository,
    SignInCodeRepository,
)

router = APIRouter(tags=["sign_in"])

Address = Annotated[str, Field(pattern=r"^[^@\s]+@[^@\s]+$", max_length=254)]


class SignInStart(BaseModel):
    email: Address


class CodeConfirmation(BaseModel):
    email: Address
    code: Annotated[str, Field(pattern=r"^\d{6}$")]


class LinkConfirmation(BaseModel):
    token: Annotated[str, Field(min_length=1, max_length=128)]


@router.post("/sign-in", status_code=204, responses=errors(422, 429, 503))
def start_sign_in(
    body: SignInStart,
    origin: Origin,
    codes: Annotated[SignInCodeRepository, Depends(get_sign_in_code_repository)],
    mailer: Annotated[Mailer, Depends(get_mailer)],
    clock: Annotated[Clock, Depends(get_clock)],
    web_url: Annotated[str, Depends(get_web_url)],
) -> None:
    sign_in.start_sign_in(
        body.email,
        origin,
        codes=codes,
        mailer=mailer,
        clock=clock,
        web_url=web_url,
    )


@router.post(
    "/sign-in/code",
    status_code=204,
    responses={**errors(422), 400: {"model": WrongCodeResponse}},
)
def confirm_sign_in_code(
    body: CodeConfirmation,
    response: Response,
    secure: SecureCookies,
    codes: Annotated[SignInCodeRepository, Depends(get_sign_in_code_repository)],
    sessions: Annotated[SessionRepository, Depends(get_session_repository)],
    clock: Annotated[Clock, Depends(get_clock)],
) -> None:
    token = sign_in.confirm_sign_in_code(
        body.email, body.code, codes=codes, sessions=sessions, clock=clock
    )
    keep_session(response, token, secure=secure)


@router.post("/sign-in/link", status_code=204, responses=errors(400, 422))
def confirm_sign_in_link(
    body: LinkConfirmation,
    response: Response,
    secure: SecureCookies,
    codes: Annotated[SignInCodeRepository, Depends(get_sign_in_code_repository)],
    sessions: Annotated[SessionRepository, Depends(get_session_repository)],
    clock: Annotated[Clock, Depends(get_clock)],
) -> None:
    token = sign_in.confirm_sign_in_link(
        body.token, codes=codes, sessions=sessions, clock=clock
    )
    keep_session(response, token, secure=secure)
