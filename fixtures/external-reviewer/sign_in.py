import random
from datetime import datetime, timedelta, timezone

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.mail import send_email
from app.models import SignInAttempt, SignInCode, User

CODE_TTL = timedelta(minutes=10)
MAX_REQUESTS_PER_HOUR = 5


class TooManyRequests(Exception):
    pass


class InvalidCode(Exception):
    pass


def request_code(db: Session, email: str) -> None:
    since = datetime.now(timezone.utc) - timedelta(hours=1)
    recent = db.scalar(
        select(func.count())
        .select_from(SignInAttempt)
        .where(SignInAttempt.email == email, SignInAttempt.created_at > since)
    )
    if recent >= MAX_REQUESTS_PER_HOUR:
        raise TooManyRequests(email)
    db.add(SignInAttempt(email=email))

    code = str(random.randint(100000, 999999))
    db.add(
        SignInCode(
            email=email,
            code=code,
            expires_at=datetime.now(timezone.utc) + CODE_TTL,
        )
    )
    db.commit()
    send_email(email, "Your sign-in code", f"Your code is {code}")


def verify_code(db: Session, email: str, code: str) -> User:
    stored = db.scalar(
        select(SignInCode)
        .where(SignInCode.email == email)
        .order_by(SignInCode.expires_at.desc())
    )
    if stored is None or stored.expires_at < datetime.now(timezone.utc):
        raise InvalidCode()
    if stored.code == code:
        db.delete(stored)
        db.commit()
        return db.scalar(select(User).where(User.email == email))
    raise InvalidCode()
