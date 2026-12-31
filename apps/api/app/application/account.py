"""PROTOTYPE (#563), not to be merged. The accounts of whoever organizes and
whoever rents, their panel and the public list of wanted.

An account opens the same session a sign-in code does: the address is the
identity, and what the session may do is still decided by the permissions."""

from dataclasses import dataclass

from app.application.passwords import hash_password, password_matches
from app.application.ports import AccountRepository, Clock, SessionRepository
from app.application.session import read_session
from app.application.sign_in import open_session
from app.domain.account import (
    Account,
    ListedWanted,
    ReputationCount,
    Role,
    SentReply,
    check_password,
    check_zone,
    found_by,
    reputation_of,
)
from app.domain.refusal import Refused
from app.domain.sign_in import normalize_email


@dataclass(frozen=True)
class AccountPanel:
    account: Account
    reputation: ReputationCount
    # What whoever rents replied. Whoever organizes has none.
    replies: list[SentReply]


def _zone_of(role: Role, zone: str | None) -> str | None:
    check_zone(role, zone)
    if role is Role.ORGANIZER or zone is None:
        return None
    return zone.strip()


def register_account(
    email: str,
    password: str,
    name: str,
    role: Role,
    zone: str | None,
    *,
    accounts: AccountRepository,
    sessions: SessionRepository,
    clock: Clock,
) -> str:
    """Opens an account with a password, and a session with it. Returns the
    token of the session."""
    email = normalize_email(email)
    check_password(password)
    kept_zone = _zone_of(role, zone)
    if accounts.find(email) is not None:
        raise Refused("account_exists")
    accounts.add(
        Account(
            email=email,
            name=name.strip(),
            role=role,
            zone=kept_zone,
            password_hash=hash_password(password),
            with_google=False,
        ),
        clock.now(),
    )
    return open_session(email, sessions=sessions, clock=clock)


def enter_account(
    email: str,
    password: str,
    *,
    accounts: AccountRepository,
    sessions: SessionRepository,
    clock: Clock,
) -> str:
    """Opens a session when the password is the one of the account. It
    refuses the same way an address without an account and a wrong password,
    so the answer does not say which addresses have one."""
    email = normalize_email(email)
    found = accounts.find(email)
    if (
        found is None
        or found.password_hash is None
        or not password_matches(password, found.password_hash)
    ):
        raise Refused("wrong_email_or_password")
    return open_session(email, sessions=sessions, clock=clock)


def enter_with_google(
    email: str,
    name: str,
    role: Role,
    zone: str | None,
    *,
    accounts: AccountRepository,
    sessions: SessionRepository,
    clock: Clock,
) -> str:
    """SIMULATED: there are no credentials of Google. It believes the address
    it is told, as if Google had vouched for it, opens the account if there
    was none and opens a session."""
    email = normalize_email(email)
    if accounts.find(email) is None:
        accounts.add(
            Account(
                email=email,
                name=name.strip(),
                role=role,
                zone=_zone_of(role, zone),
                password_hash=None,
                with_google=True,
            ),
            clock.now(),
        )
    return open_session(email, sessions=sessions, clock=clock)


def read_account(
    token: str | None,
    *,
    accounts: AccountRepository,
    sessions: SessionRepository,
    clock: Clock,
) -> AccountPanel:
    """The panel of whoever has a session and an account. A session opened
    with a code, without an account, has no panel."""
    email = read_session(token, sessions=sessions, clock=clock).email
    found = accounts.find(email)
    if found is None:
        raise Refused("account_not_found")
    if found.role is Role.ORGANIZER:
        return AccountPanel(
            found, reputation_of(accounts.outcomes_as_organizer(email)), []
        )
    return AccountPanel(
        found,
        reputation_of(accounts.outcomes_as_supplier(email)),
        accounts.replies_of(email),
    )


def list_wanted(
    city: str | None,
    piece: str | None,
    *,
    accounts: AccountRepository,
    clock: Clock,
) -> list[ListedWanted]:
    """The wanted that admit replies, for anyone, searched by city and by
    piece."""
    return found_by(accounts.open_wanted(clock.now()), city=city, piece=piece)
