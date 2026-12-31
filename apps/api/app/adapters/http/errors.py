"""Every error of the API answers with one body, `{"code": "…"}`, to which a
refusal may add an optional field: ours, and the ones FastAPI raises on its
own."""

from datetime import date
from http import HTTPStatus
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException

from app.adapters import error_reports
from app.application.ports import ChoiceConflict, EmailNotSent
from app.domain.refusal import DealGone, Refused, WrongCode

# The status of each refusal that is not a plain 400.
STATUS = {
    "not_signed_in": 401,
    "not_allowed": 403,
    "gig_sheet_not_found": 404,
    "piece_not_found": 404,
    "band_not_found": 404,
    "wanted_not_found": 404,
    # A wanted that no longer admits replies: why, and nothing else.
    "wanted_closed_by_deal": 403,
    "wanted_expired": 403,
    "wanted_closed_by_organizer": 403,
    "reply_not_found": 404,
    "deadline_out_of_range": 422,
    "piece_covered": 409,
    "deal_not_found": 404,
    # A deal the chosen replier may no longer read: why.
    "deal_choice_withdrawn": 403,
    "deal_expired": 403,
    "deal_declined": 403,
    # Whoever said they cannot bring the piece is not chosen again.
    "reply_declined": 409,
    # The gig sheet does not say whom to call, which the deal gives.
    "gig_sheet_without_whom_to_call": 409,
    # Whoever rents the piece accepts it with their name and their phone.
    "whom_to_call_missing": 422,
    # A phone that is written and is not a Spanish number.
    "phone_not_valid": 422,
    # The last day to reconfirm: asked while never reconfirmed, between today
    # and the day of the gig.
    "reconfirm_until_missing": 422,
    "reconfirm_until_out_of_range": 422,
    # The times changed since whoever rents the piece read them.
    "times_changed": 409,
    # The reasons of a failed outcome: at least one, from the list of whoever
    # marks it, and none with a fulfilled one.
    "outcome_reasons_missing": 422,
    "outcome_reason_unknown": 422,
    "outcome_reasons_unexpected": 422,
    "too_many_requests": 429,
    # PROTOTYPE (#563): the accounts.
    "account_exists": 409,
    "account_not_found": 404,
    "password_too_short": 422,
    "zone_missing": 422,
}


class DealGoneBody(BaseModel):
    """What the chosen replier may still read of a deal they may no longer
    read: what is public on the page of its wanted, and the name of whoever
    organizes only once they said they cannot bring the piece."""

    gig_date: date
    venue: str | None = None
    city: str | None = None
    piece: str
    specs: str | None = None
    organizer_name: str | None = None


class ErrorResponse(BaseModel):
    code: str
    # Only `wrong_code` carries it: the tries the code has left.
    attempts_left: int | None = None
    # Only the three ways a deal goes for its chosen replier carry it.
    deal_gone: DealGoneBody | None = None


def errors(*statuses: int) -> dict[int | str, dict[str, Any]]:
    """The errors a route answers, for the contract."""
    return {status: {"model": ErrorResponse} for status in statuses}


def _answer(status: int, code: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"code": code})


def _refused(_: Request, refusal: Exception) -> JSONResponse:
    assert isinstance(refusal, Refused)
    if isinstance(refusal, DealGone):
        gone = DealGoneBody(
            gig_date=refusal.gig_date,
            venue=refusal.venue,
            city=refusal.city,
            piece=refusal.piece,
            specs=refusal.specs,
            organizer_name=refusal.organizer_name,
        )
        return JSONResponse(
            status_code=STATUS[refusal.code],
            content={
                "code": refusal.code,
                "deal_gone": gone.model_dump(mode="json", exclude_none=True),
            },
        )
    if isinstance(refusal, WrongCode):
        return JSONResponse(
            status_code=400,
            content={"code": refusal.code, "attempts_left": refusal.attempts_left},
        )
    return _answer(STATUS.get(refusal.code, 400), refusal.code)


def _email_not_sent(_: Request, __: Exception) -> JSONResponse:
    return _answer(503, "email_not_sent")


def _choice_conflict(_: Request, __: Exception) -> JSONResponse:
    return _answer(409, "choice_changed")


def _validation_failed(_: Request, __: Exception) -> JSONResponse:
    return _answer(422, "validation_failed")


def _http_error(_: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, HTTPException)
    # `Not Found` is `not_found`.
    code = HTTPStatus(error.status_code).phrase.lower().replace(" ", "_")
    return JSONResponse(
        status_code=error.status_code,
        content={"code": code},
        headers=error.headers,
    )


def _unexpected(request: Request, error: Exception) -> JSONResponse:
    route = request.scope.get("route")
    error_reports.report(
        error, method=request.method, operation=getattr(route, "path", None)
    )
    return _answer(500, "internal_server_error")


def answer_errors_with_their_code(app: FastAPI) -> None:
    app.add_exception_handler(Refused, _refused)
    app.add_exception_handler(EmailNotSent, _email_not_sent)
    app.add_exception_handler(ChoiceConflict, _choice_conflict)
    app.add_exception_handler(RequestValidationError, _validation_failed)
    app.add_exception_handler(HTTPException, _http_error)
    app.add_exception_handler(Exception, _unexpected)
