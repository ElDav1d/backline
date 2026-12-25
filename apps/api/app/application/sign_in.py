import hmac

from app.application.ports import (
    Clock,
    Email,
    Mailer,
    SessionRepository,
    SignInCodeRepository,
)
from app.application.tokens import digest, new_code, new_token
from app.domain.refusal import Refused, WrongCode
from app.domain.session import Session
from app.domain.sign_in import (
    SignInCode,
    attempts_counted_since,
    attempts_left,
    code_usable,
    codes_counted_since,
    may_ask_for_code,
    may_try_code,
    normalize_email,
    origins_forgotten_before,
)


def start_sign_in(
    email: str,
    origin: str,
    *,
    codes: SignInCodeRepository,
    mailer: Mailer,
    clock: Clock,
    web_url: str,
) -> None:
    """Sends a code and a link to the address. It does the same whether or
    not the address was used before, so the answer reveals nothing."""
    email = normalize_email(email)
    now = clock.now()
    since = codes_counted_since(now)
    # Two requests at once would otherwise both count below the cap.
    codes.lock_counts(email=email, origin=origin)
    if not may_ask_for_code(
        for_address=codes.count_for_address(email, since),
        from_origin=codes.count_from_origin(origin, since),
    ):
        raise Refused("too_many_requests")
    code = new_code()
    token = new_token()
    codes.add(
        email=email,
        origin=origin,
        code_digest=digest(code),
        link_digest=digest(token),
        created_at=now,
    )
    mailer.send(
        Email(
            to=email,
            subject="Tu código para entrar en backline",
            body=(
                f"Tu código es {code}.\n\n"
                "O entra con este enlace:\n"
                f"{web_url}/sign-in?token={token}\n\n"
                "El código y el enlace valen 10 minutos y una sola vez. "
                "Si no lo has pedido tú, no hagas nada."
            ),
        )
    )


def forget_old_origins(*, codes: SignInCodeRepository, clock: Clock) -> None:
    """Erases where each code older than a day was asked from."""
    codes.forget_origins(origins_forgotten_before(clock.now()))


def confirm_sign_in_code(
    email: str,
    code: str,
    *,
    codes: SignInCodeRepository,
    sessions: SessionRepository,
    clock: Clock,
) -> str:
    """Opens a session when the code is right, and returns its token."""
    now = clock.now()
    email = normalize_email(email)
    # Counted after the latest code is locked, so that two attempts at once
    # cannot both count below the cap.
    latest = codes.latest_for(email)
    if not may_try_code(
        failed_for_address=codes.count_failed_attempts(
            email, attempts_counted_since(now)
        )
    ):
        raise Refused("too_many_requests")
    if latest is None or not code_usable(latest, now):
        raise Refused("code_expired")
    if not hmac.compare_digest(latest.code_digest, digest(code)):
        codes.record_attempt(latest.id)
        raise WrongCode(attempts_left(latest))
    return _open_session(latest, codes=codes, sessions=sessions, clock=clock)


def confirm_sign_in_link(
    token: str,
    *,
    codes: SignInCodeRepository,
    sessions: SessionRepository,
    clock: Clock,
) -> str:
    """Opens a session when the link is valid, and returns its token."""
    found = codes.find_by_link(digest(token))
    if found is None or not code_usable(found, clock.now()):
        raise Refused("link_expired")
    return _open_session(found, codes=codes, sessions=sessions, clock=clock)


def _open_session(
    code: SignInCode,
    *,
    codes: SignInCodeRepository,
    sessions: SessionRepository,
    clock: Clock,
) -> str:
    codes.mark_used(code.id, clock.now())
    return open_session(code.email, sessions=sessions, clock=clock)


def open_session(email: str, *, sessions: SessionRepository, clock: Clock) -> str:
    """Opens a session for an address already proven, and returns its token."""
    token = new_token()
    sessions.add(digest(token), Session(email=email, last_used_at=clock.now()))
    return token


def add_deal_link(
    email: str, deal_id: int, *, codes: SignInCodeRepository, clock: Clock
) -> str:
    """Keeps the link of the "you have been chosen" email, which proves the
    address for that deal only, and returns its token."""
    token = new_token()
    codes.add_deal_link(
        email=email, deal_id=deal_id, link_digest=digest(token), created_at=clock.now()
    )
    return token
