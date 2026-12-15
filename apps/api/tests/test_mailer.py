import os
from collections.abc import Iterator
from contextlib import contextmanager

import pytest

from app.adapters.email import LogMailer, SmtpMailer
from app.adapters.http.dependencies import get_mailer
from app.application.ports import Email


@contextmanager
def smtp_host(value: str | None) -> Iterator[None]:
    before = os.environ.pop("SMTP_HOST", None)
    if value is not None:
        os.environ["SMTP_HOST"] = value
    try:
        yield
    finally:
        os.environ.pop("SMTP_HOST", None)
        if before is not None:
            os.environ["SMTP_HOST"] = before


def test_log_mailer_writes_the_whole_email_in_the_log(
    caplog: pytest.LogCaptureFixture,
) -> None:
    email = Email(
        to="a@example.test",
        subject="Your code",
        body="Code 123456 or http://localhost:3000/link/abc",
    )

    with caplog.at_level("INFO", logger="uvicorn.error"):
        LogMailer().send(email)

    assert "a@example.test" in caplog.text
    assert "Your code" in caplog.text
    assert "Code 123456 or http://localhost:3000/link/abc" in caplog.text


def test_mailer_is_the_log_without_smtp_host() -> None:
    with smtp_host(None):
        assert isinstance(get_mailer(), LogMailer)


def test_mailer_is_smtp_with_smtp_host() -> None:
    with smtp_host("smtp.example.test"):
        assert isinstance(get_mailer(), SmtpMailer)
