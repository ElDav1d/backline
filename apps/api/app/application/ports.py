"""What the application needs from outside, declared as types."""

from dataclasses import dataclass
from datetime import date, datetime, time
from decimal import Decimal
from typing import Protocol

from app.domain.account import Account, ListedWanted, SentReply
from app.domain.deal import Deal, Marking, Outcome
from app.domain.fact import Fact
from app.domain.gig_sheet import Band, BandDecision, GigSheet, Piece, Provider
from app.domain.session import Session
from app.domain.sign_in import DealLink, SignInCode
from app.domain.wanted import PlanB, Reply, Wanted


class HealthRepository(Protocol):
    def read_status(self) -> str: ...


class Clock(Protocol):
    def now(self) -> datetime: ...


@dataclass(frozen=True)
class Email:
    to: str
    subject: str
    body: str


class ChoiceConflict(Exception):
    """Another operation chose a reply of the same wanted at the same time."""


class EmailNotSent(Exception):
    """The email provider did not take the email in time."""


class Mailer(Protocol):
    def send(self, email: Email) -> None:
        """Raises `EmailNotSent` when the provider does not answer in time."""
        ...


class SignInCodeRepository(Protocol):
    def add(
        self,
        *,
        email: str,
        origin: str,
        code_digest: str,
        link_digest: str,
        created_at: datetime,
    ) -> None: ...

    def add_deal_link(
        self, *, email: str, deal_id: int, link_digest: str, created_at: datetime
    ) -> None:
        """Keeps the link of a deal. It is none of the codes and links of
        signing in: they neither find it nor count it."""
        ...

    def find_deal_link(self, link_digest: str) -> DealLink | None: ...

    def lock_counts(self, *, email: str, origin: str) -> None:
        """Until the operation ends, no other one counts or adds codes for the
        address or from the origin."""
        ...

    def count_for_address(self, email: str, since: datetime) -> int: ...

    def count_from_origin(self, origin: str, since: datetime) -> int: ...

    def forget_origins(self, asked_before: datetime) -> None:
        """Erases the origin of every code asked for before then. The codes and
        their links stay."""
        ...

    def count_failed_attempts(self, email: str, since: datetime) -> int:
        """The wrong attempts on the address's codes sent since then."""
        ...

    def latest_for(self, email: str) -> SignInCode | None: ...

    def find_by_link(self, link_digest: str) -> SignInCode | None: ...

    def record_attempt(self, code_id: int) -> None: ...

    def mark_used(self, code_id: int, used_at: datetime) -> None: ...


class SessionRepository(Protocol):
    def add(self, token_digest: str, session: Session) -> None: ...

    def find(self, token_digest: str) -> Session | None: ...

    def touch(self, token_digest: str, last_used_at: datetime) -> None: ...

    def remove(self, token_digest: str) -> None: ...


class GigSheetRepository(Protocol):
    def add(
        self,
        *,
        link: str,
        organizer: str,
        gig_date: date,
        venue: str | None = None,
        city: str | None = None,
        address: str | None = None,
        contact_name: str | None = None,
        contact_phone: str | None = None,
        soundcheck_time: time | None = None,
        gig_time: time | None = None,
        end_time: time | None = None,
    ) -> GigSheet: ...

    def find_by_link(self, link: str) -> GigSheet | None: ...

    def find(self, gig_sheet_id: int) -> GigSheet: ...

    def of_organizer(self, organizer: str) -> list[GigSheet]:
        """The gig sheets of the organizer, the earliest gig first."""
        ...

    def set_gig_date(self, gig_sheet_id: int, gig_date: date) -> None: ...

    def add_band(self, gig_sheet_id: int, name: str) -> Band: ...

    def bands_of(self, gig_sheet_id: int) -> list[Band]: ...

    def add_piece(self, gig_sheet_id: int, name: str, specs: str | None) -> Piece: ...

    def change_piece(self, piece_id: int, name: str, specs: str | None) -> None: ...

    def pieces_of(self, gig_sheet_id: int) -> list[Piece]: ...

    def set_provider(
        self, piece_id: int, provided_by: Provider | None, band_id: int | None
    ) -> None: ...

    def decide(self, decision: BandDecision) -> None:
        """What the band says about the piece. The last one counts."""
        ...

    def decisions_of(self, gig_sheet_id: int) -> list[BandDecision]: ...

    def clear_decisions(self, piece_id: int) -> None:
        """Forgets what the bands said about the piece."""
        ...

    def lock_piece(self, piece_id: int) -> None:
        """Until the operation ends, no other one publishes a wanted for the
        piece or changes who provides it."""
        ...


class WantedRepository(Protocol):
    def add(
        self,
        *,
        gig_sheet_id: int,
        piece_id: int,
        name: str,
        deadline: datetime,
        plan_b: PlanB | None = None,
    ) -> Wanted: ...

    def find(self, wanted_id: int) -> Wanted | None: ...

    def latest_of_piece(self, piece_id: int) -> Wanted | None:
        """The wanted of the piece that was published last."""
        ...

    def of_gig_sheet(self, gig_sheet_id: int) -> list[Wanted]:
        """All the wanted of the gig sheet, the oldest first."""
        ...

    def lock(self, wanted_id: int) -> None:
        """Until the operation ends, no other one changes the choice or the
        deal of the wanted."""
        ...

    def set_name(self, wanted_id: int, name: str) -> None: ...

    def set_deadline(self, wanted_id: int, deadline: datetime) -> None: ...

    def set_plan_b(self, wanted_id: int, plan_b: PlanB) -> None: ...

    def close(self, wanted_id: int, closed_at: datetime) -> None: ...

    def past_deadline_not_noticed(self, now: datetime) -> list[Wanted]:
        """The wanted not closed whose deadline has passed and whose organizer
        was not told of it, the oldest first. Until the operation ends, no
        other one takes them."""
        ...

    def mark_deadline_noticed(self, wanted_id: int, noticed_at: datetime) -> None:
        """Marks the wanted as dealt with by the deadline notices: its
        organizer was told, or its deal was closed and there was nothing to
        tell."""
        ...

    def add_reply(
        self,
        wanted_id: int,
        email: str,
        *,
        piece: str,
        specs: str,
        price: Decimal,
        vouched: bool,
    ) -> Reply: ...

    def replies_of(self, wanted_id: int) -> list[Reply]: ...

    def forget_addresses(self, wanted_id: int, *, keep: int | None = None) -> None:
        """Forgets the address of every reply of the wanted, which nobody
        needs once it is closed, but for the reply `keep` of its closed
        deal."""
        ...


class FactRepository(Protocol):
    def record(self, fact: Fact) -> None:
        """Keeps the fact. A second cancellation of a deal is not kept."""
        ...

    def recorded(self) -> list[Fact]:
        """All the facts, in the order they were recorded."""
        ...


class DealRepository(Protocol):
    def add(self, wanted_id: int, reply_id: int) -> Deal:
        """Raises `ChoiceConflict` if the wanted already has a chosen reply."""
        ...

    def find(self, deal_id: int) -> Deal | None: ...

    def chosen_of(self, wanted_id: int) -> Deal | None:
        """The deal of the wanted whose choice was not withdrawn."""
        ...

    def count_of(self, wanted_id: int) -> int:
        """How many times the wanted was chosen."""
        ...

    def declined_replies_of(self, wanted_id: int) -> list[int]:
        """The replies of the wanted whose author said they cannot bring the
        piece."""
        ...

    def withdraw(self, deal_id: int, withdrawn_at: datetime) -> None: ...

    def decline(self, deal_id: int, declined_at: datetime) -> None:
        """Keeps when the chosen replier said they cannot bring the piece. Its
        choice stops holding at that time too."""
        ...

    def accept_as_organizer(self, deal_id: int, accepted_at: datetime) -> None:
        """Keeps the first acceptance."""
        ...

    def accept_as_supplier(
        self, deal_id: int, accepted_at: datetime, *, name: str, phone: str
    ) -> None:
        """Keeps the first acceptance, with whom to call of whoever rents the
        piece."""
        ...

    def set_final_times(
        self,
        deal_id: int,
        *,
        delivery: time,
        pickup: time,
        reconfirm_by: datetime | None,
    ) -> None:
        """Sets the two final times and, if given, until when to reconfirm
        them. Without it, the one it had stays."""
        ...

    def reconfirm(self, deal_id: int, reconfirmed_at: datetime) -> None:
        """Keeps when whoever rents the piece reconfirmed, and the times they
        reconfirmed."""
        ...

    def cancel(self, deal_id: int, cancelled_at: datetime) -> None: ...

    def unreconfirmed_not_recorded(self, now: datetime) -> list[Deal]:
        """The closed deals that nobody cancelled nor reconfirmed by their
        deadline, and whose cancellation is not recorded, the oldest first.
        Until the operation ends, no other one takes them."""
        ...

    def mark_outcome_as_organizer(
        self, deal_id: int, marking: Marking, marked_at: datetime
    ) -> None: ...

    def mark_outcome_as_supplier(
        self, deal_id: int, marking: Marking, marked_at: datetime
    ) -> None: ...


class AccountRepository(Protocol):
    """PROTOTYPE (#563), not to be merged."""

    def add(self, account: Account, created_at: datetime) -> None: ...

    def find(self, email: str) -> Account | None: ...

    def outcomes_as_organizer(self, email: str) -> list[Outcome]:
        """What whoever rented said of them in each deal, the latest first."""
        ...

    def outcomes_as_supplier(self, email: str) -> list[Outcome]:
        """What whoever organized said of them in each deal, the latest
        first."""
        ...

    def replies_of(self, email: str) -> list[SentReply]:
        """Their replies, the latest first."""
        ...

    def open_wanted(self, now: datetime) -> list[ListedWanted]:
        """The wanted that still admit replies, the nearest gig first."""
        ...
