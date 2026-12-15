import os
from collections.abc import Iterator
from contextlib import contextmanager

import pytest
from fastapi.testclient import TestClient

from app.adapters.email import LogMailer, SmtpMailer
from app.adapters.http.dependencies import MailNotConfigured, get_mailer
from app.application.ports import Email
from app.main import app


@contextmanager
def mail_environment(
    smtp_host: str | None = None,
    mail_to_log: str | None = None,
    secure_cookies: str | None = None,
) -> Iterator[None]:
    wanted = {
        "SMTP_HOST": smtp_host,
        "MAIL_TO_LOG": mail_to_log,
        "SECURE_COOKIES": secure_cookies,
    }
    before = {name: os.environ.pop(name, None) for name in wanted}
    for name, value in wanted.items():
        if value is not None:
            os.environ[name] = value
    try:
        yield
    finally:
        for name, value in before.items():
            os.environ.pop(name, None)
            if value is not None:
                os.environ[name] = value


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


def test_mailer_is_the_log_when_asked_for_explicitly() -> None:
    with mail_environment(mail_to_log="true"):
        assert isinstance(get_mailer(), LogMailer)


def test_mailer_is_smtp_with_smtp_host() -> None:
    with mail_environment(smtp_host="smtp.example.test"):
        assert isinstance(get_mailer(), SmtpMailer)


def test_mailer_is_not_created_without_smtp_host_nor_the_explicit_mode() -> None:
    with mail_environment(), pytest.raises(MailNotConfigured, match="SMTP_HOST"):
        get_mailer()


def test_the_log_is_not_a_mailer_in_the_deployment() -> None:
    with (
        mail_environment(mail_to_log="true", secure_cookies="true"),
        pytest.raises(MailNotConfigured, match="SMTP_HOST"),
    ):
        get_mailer()


def test_the_deployment_does_not_start_without_a_way_to_send_emails() -> None:
    with (
        mail_environment(secure_cookies="true"),
        pytest.raises(MailNotConfigured),
        TestClient(app),
    ):
        pass
