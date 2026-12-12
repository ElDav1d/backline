import os
import smtplib
from email.message import EmailMessage

from app.application.ports import Email


class SmtpMailer:
    """Sends through any SMTP provider, chosen in the environment."""

    def send(self, email: Email) -> None:
        message = EmailMessage()
        message["From"] = os.environ["EMAIL_FROM"]
        message["To"] = email.to
        message["Subject"] = email.subject
        message.set_content(email.body)
        with smtplib.SMTP(
            os.environ["SMTP_HOST"], int(os.environ["SMTP_PORT"])
        ) as smtp:
            smtp.starttls()
            smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
            smtp.send_message(message)


class Outbox:
    """The test version: keeps what would have been sent, and sends nothing."""

    def __init__(self) -> None:
        self._sent: list[Email] = []

    def send(self, email: Email) -> None:
        self._sent.append(email)

    def sent_to(self, address: str) -> list[Email]:
        return [email for email in self._sent if email.to == address]

    def last_to(self, address: str) -> Email:
        return self.sent_to(address)[-1]
