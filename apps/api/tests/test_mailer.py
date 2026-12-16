import pytest
from fastapi.testclient import TestClient

from app.adapters.email import LogMailer, SmtpMailer
from app.adapters.http.dependencies import MailNotConfigured, mailer_for
from app.application.ports import Email
from app.main import app


def test_log_mailer_writes_the_code_and_the_link_but_not_the_address(
    caplog: pytest.LogCaptureFixture,
) -> None:
    email = Email(
        to="a@example.test",
        subject="Your code",
        body="Code 123456 or http://localhost:3000/link/abc",
    )

    with caplog.at_level("INFO", logger="uvicorn.error"):
        LogMailer().send(email)

    assert "a@example.test" not in caplog.text
    assert "Code 123456 or http://localhost:3000/link/abc" in caplog.text


def test_mailer_is_the_log_when_asked_for_explicitly() -> None:
    assert isinstance(mailer_for({"MAIL_TO_LOG": "true"}), LogMailer)


def test_mailer_is_smtp_with_smtp_host() -> None:
    assert isinstance(mailer_for({"SMTP_HOST": "smtp.example.test"}), SmtpMailer)


def test_mailer_is_not_created_without_smtp_host_nor_the_explicit_mode() -> None:
    with pytest.raises(MailNotConfigured, match="SMTP_HOST"):
        mailer_for({})


def test_the_log_is_not_a_mailer_in_the_deployment() -> None:
    with pytest.raises(MailNotConfigured, match="SMTP_HOST"):
        mailer_for({"MAIL_TO_LOG": "true", "SECURE_COOKIES": "true"})


def test_the_deployment_does_not_start_without_a_way_to_send_emails(
    secure_cookies: None,
) -> None:
    with pytest.raises(MailNotConfigured), TestClient(app):
        pass
