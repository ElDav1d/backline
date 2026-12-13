"""The operations on a wanted and on its replies. Each one works out who
whoever asks is and the state of the wanted, asks the permissions, and only
then does it.

The ones of the lineup go through the link of the gig sheet. Reading a wanted
and replying to it go by its id, and need no link."""

from dataclasses import dataclass
from datetime import datetime

from app.application.ports import (
    Clock,
    DealRepository,
    GigSheetRepository,
    WantedRepository,
)
from app.domain.gig_sheet import GigSheet
from app.domain.permissions import (
    WANTED_ACTIONS,
    Action,
    State,
    Who,
    allowed_actions,
    check,
    who_asks,
)
from app.domain.refusal import Refused
from app.domain.sign_in import normalize_email
from app.domain.wanted import Reply, Wanted, wanted_state


@dataclass(frozen=True)
class WantedView:
    wanted: Wanted
    state: State
    # What whoever asks may do with it.
    actions: list[Action]


@dataclass(frozen=True)
class RepliesView:
    replies: list[Reply]
    # What whoever asks may do with their wanted.
    actions: list[Action]


@dataclass(frozen=True)
class _Asked:
    """A wanted as whoever asks finds it."""

    wanted: Wanted
    gig_sheet: GigSheet
    whos: frozenset[Who]
    state: State


def read_wanted(
    wanted_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    asked = _by_id(wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.READ_WANTED, lambda _: asked.state)
    return _view(asked)


def reply(
    wanted_id: int,
    email: str | None,
    reply_email: str,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    """Replies to the wanted, with an address to be told if the reply is
    chosen. Nobody else sees it."""
    asked = _by_id(wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.REPLY, lambda _: asked.state)
    wanted.add_reply(wanted_id, normalize_email(reply_email))
    return _view(_by_id(wanted_id, email, gig_sheets, wanted, deals, clock))


def edit_wanted_piece(
    link: str,
    wanted_id: int,
    email: str | None,
    name: str,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.EDIT_WANTED_PIECE, lambda _: asked.state)
    wanted.set_name(wanted_id, name)
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def edit_wanted_deadline(
    link: str,
    wanted_id: int,
    email: str | None,
    deadline: datetime,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.EDIT_WANTED_DEADLINE, lambda _: asked.state)
    wanted.set_deadline(wanted_id, deadline)
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def close_wanted(
    link: str,
    wanted_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    wanted.lock(wanted_id)
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.CLOSE_WANTED, lambda _: asked.state)
    now = clock.now()
    # Closing withdraws the choice of a reply whose deal is not closed.
    chosen = deals.chosen_of(wanted_id)
    if chosen is not None and not chosen.closed:
        deals.withdraw(chosen.id, now)
    wanted.close(wanted_id, now)
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def read_replies(
    link: str,
    wanted_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> RepliesView:
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.READ_REPLIES, lambda _: asked.state)
    return RepliesView(wanted.replies_of(wanted_id), _view(asked).actions)


def choose_reply(
    link: str,
    wanted_id: int,
    email: str | None,
    reply_id: int,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    """Chooses a reply. A reply chosen before stops being so."""
    wanted.lock(wanted_id)
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.CHOOSE_REPLY, lambda _: asked.state)
    if not any(found.id == reply_id for found in wanted.replies_of(wanted_id)):
        raise Refused("reply_not_found")
    chosen = deals.chosen_of(wanted_id)
    if chosen is not None:
        deals.withdraw(chosen.id, clock.now())
    deals.add(wanted_id, reply_id)
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def withdraw_choice(
    link: str,
    wanted_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    wanted.lock(wanted_id)
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.WITHDRAW_CHOICE, lambda _: asked.state)
    chosen = deals.chosen_of(wanted_id)
    assert chosen is not None, "A wanted in `chosen` has a chosen reply"
    deals.withdraw(chosen.id, clock.now())
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def wanted_view(
    found: Wanted,
    gig_sheet: GigSheet,
    email: str | None,
    *,
    through_link: bool,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    """The wanted as whoever asks sees it."""
    return _view(_ask(found, gig_sheet, email, through_link, wanted, deals, clock))


def _by_id(
    wanted_id: int,
    email: str | None,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> _Asked:
    found = wanted.find(wanted_id)
    if found is None:
        raise Refused("wanted_not_found")
    gig_sheet = gig_sheets.find(found.gig_sheet_id)
    return _ask(found, gig_sheet, email, False, wanted, deals, clock)


def _by_link(
    link: str,
    wanted_id: int,
    email: str | None,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> _Asked:
    gig_sheet = gig_sheets.find_by_link(link)
    if gig_sheet is None:
        raise Refused("gig_sheet_not_found")
    found = wanted.find(wanted_id)
    if found is None or found.gig_sheet_id != gig_sheet.id:
        raise Refused("wanted_not_found")
    return _ask(found, gig_sheet, email, True, wanted, deals, clock)


def _ask(
    found: Wanted,
    gig_sheet: GigSheet,
    email: str | None,
    through_link: bool,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> _Asked:
    chosen = deals.chosen_of(found.id)
    whos = who_asks(
        email=email,
        organizer=gig_sheet.organizer,
        through_link=through_link,
        reply_author=None if chosen is None else chosen.reply_author,
        deal_closed=chosen is not None and chosen.closed,
    )
    state = wanted_state(
        found,
        replied=bool(wanted.replies_of(found.id)),
        deal=chosen,
        now=clock.now(),
    )
    return _Asked(found, gig_sheet, whos, state)


def _view(asked: _Asked) -> WantedView:
    return WantedView(
        wanted=asked.wanted,
        state=asked.state,
        actions=allowed_actions(asked.whos, WANTED_ACTIONS, lambda _: asked.state),
    )
