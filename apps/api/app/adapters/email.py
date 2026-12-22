import logging
import os
import smtplib
from email.message import EmailMessage

from app.application.ports import Email, EmailNotSent

logger = logging.getLogger("uvicorn.error")

# How long the provider may take to answer, so that a provider that hangs does
# not hang the request, and its connection to the database, with it.
SMTP_TIMEOUT_SECONDS = 10


class SmtpMailer:
    """Sends through any SMTP provider, chosen in the environment."""

    def send(self, email: Email) -> None:
        message = EmailMessage()
        message["From"] = os.environ["EMAIL_FROM"]
        message["To"] = email.to
        message["Subject"] = email.subject
        message.set_content(email.body)
        try:
            with smtplib.SMTP(
                os.environ["SMTP_HOST"],
                int(os.environ["SMTP_PORT"]),
                timeout=SMTP_TIMEOUT_SECONDS,
            ) as smtp:
                smtp.starttls()
                smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
                smtp.send_message(message)
        except (OSError, smtplib.SMTPException) as error:
            # Any failure of the provider, not only its silence: a different
            # error would undo the marks of the emails already sent.
            raise EmailNotSent from error


class LogMailer:
    """Locally, without a provider: sends nothing and writes the body, with its
    code and its link, in the log that uvicorn shows. Not the address: a log
    keeps no one's email (docs/agents/server.md)."""

    def send(self, email: Email) -> None:
        logger.info("Email not sent (MAIL_TO_LOG).\n%s", email.body)


class Outbox:
    """The test version: keeps what would have been sent, and sends nothing."""

    def __init__(self) -> None:
        self._sent: list[Email] = []
        self._answering = True
        self._not_answering_to: set[str] = set()

    def send(self, email: Email) -> None:
        if not self._answering or email.to in self._not_answering_to:
            raise EmailNotSent
        self._sent.append(email)

    def stop_answering(self) -> None:
        """From now on, behaves as a provider that does not answer in time."""
        self._answering = False

    def stop_answering_to(self, address: str) -> None:
        """From now on, the emails to `address` are not sent, and the rest
        are."""
        self._not_answering_to.add(address)

    def start_answering(self) -> None:
        """From now on, behaves as a provider that answers again."""
        self._answering = True

    def sent_to(self, address: str) -> list[Email]:
        return [email for email in self._sent if email.to == address]

    def last_to(self, address: str) -> Email:
        return self.sent_to(address)[-1]
