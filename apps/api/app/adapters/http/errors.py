"""Every error of the API answers with one body, `{"code": "…"}`, to which a
refusal may add an optional field: ours, and the ones FastAPI raises on its
own."""

from http import HTTPStatus
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException

from app.application.ports import ChoiceConflict, EmailNotSent
from app.domain.refusal import Refused, WrongCode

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
    "too_many_requests": 429,
}


class ErrorResponse(BaseModel):
    code: str
    # Only `wrong_code` carries it: the tries the code has left.
    attempts_left: int | None = None


def errors(*statuses: int) -> dict[int | str, dict[str, Any]]:
    """The errors a route answers, for the contract."""
    return {status: {"model": ErrorResponse} for status in statuses}


def _answer(status: int, code: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"code": code})


def _refused(_: Request, refusal: Exception) -> JSONResponse:
    assert isinstance(refusal, Refused)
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


def _unexpected(_: Request, __: Exception) -> JSONResponse:
    return _answer(500, "internal_server_error")


def answer_errors_with_their_code(app: FastAPI) -> None:
    app.add_exception_handler(Refused, _refused)
    app.add_exception_handler(EmailNotSent, _email_not_sent)
    app.add_exception_handler(ChoiceConflict, _choice_conflict)
    app.add_exception_handler(RequestValidationError, _validation_failed)
    app.add_exception_handler(HTTPException, _http_error)
    app.add_exception_handler(Exception, _unexpected)
