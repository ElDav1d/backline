"""Every error of the API answers with one body, `{"code": "…"}`: ours, and the
ones FastAPI raises on its own."""

from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


def _answer(status: int, code: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"code": code})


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
    app.add_exception_handler(RequestValidationError, _validation_failed)
    app.add_exception_handler(HTTPException, _http_error)
    app.add_exception_handler(Exception, _unexpected)
