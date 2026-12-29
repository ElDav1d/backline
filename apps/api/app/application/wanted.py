"""The operations on a wanted and on its replies. Each one works out who
whoever asks is and the state of the wanted, asks the permissions, and only
then does it.

The ones of the lineup go through the link of the gig sheet. Reading a wanted
and replying to it go by its id, and need no link."""

from collections import Counter
from contextlib import suppress
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from app.application.ports import (
    Clock,
    DealRepository,
    EmailNotSent,
    FactRepository,
    GigSheetRepository,
    Mailer,
    SignInCodeRepository,
    WantedRepository,
)
from app.application.sign_in import add_deal_link
from app.application.time_zone import gig_time_zone
from app.application.wanted_emails import (
    choice_withdrawn,
    chosen,
    deadline_passed,
    new_reply,
    no_longer_wanted,
)
from app.domain.city import city_key
from app.domain.deal import (
    Deal,
    check_choices_left,
    check_choosable,
    check_whom_to_call,
    covers_piece,
)
from app.domain.fact import Fact, FactKind
from app.domain.gig_sheet import GigSheet
from app.domain.permissions import (
    WANTED_ACTIONS,
    Action,
    State,
    Who,
    allowed_actions,
    check,
    is_allowed,
    may,
    who_asks,
)
from app.domain.refusal import Refused
from app.domain.sign_in import normalize_email
from app.domain.wanted import (
    MAX_REPLIES,
    PlanB,
    Reply,
    Wanted,
    check_deadline,
    closed_reason,
    plan_b_of,
    wanted_state,
)


@dataclass(frozen=True)
class WantedView:
    wanted: Wanted
    state: State
    # What whoever asks may do with it.
    actions: list[Action]


@dataclass(frozen=True)
class WantedPage:
    """The wanted as its public page shows it. It says nothing of its replies,
    unless whoever asks may read them."""

    wanted: Wanted
    gig_sheet: GigSheet
    # The specs of the piece it asks for, if they were written.
    specs: str | None
    actions: list[Action]
    # Only for whoever may read its replies: the state tells whether it has
    # any, or one chosen.
    state: State | None


@dataclass(frozen=True)
class RepliesView:
    replies: list[Reply]
    # What whoever asks may do with their wanted.
    actions: list[Action]
    # The reply chosen, while its deal waits for whoever wrote it to accept.
    chosen: int | None
    # The replies whose author said they cannot bring the piece.
    declined: list[int]


@dataclass(frozen=True)
class _Asked:
    """A wanted as whoever asks finds it."""

    wanted: Wanted
    gig_sheet: GigSheet
    whos: frozenset[Who]
    state: State
    # Its deal whose choice was not withdrawn, if it has one.
    deal: Deal | None
    now: datetime


def read_wanted(
    wanted_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedPage:
    asked = _by_id(wanted_id, email, gig_sheets, wanted, deals, clock)
    _check_public(asked, Action.READ_WANTED)
    return _page(asked, gig_sheets)


@dataclass(frozen=True)
class BoardRow:
    wanted: Wanted
    gig_sheet: GigSheet
    # What anyone may do with it.
    actions: list[Action]


@dataclass(frozen=True)
class Board:
    """The wanted of a city that anyone may read."""

    key: str
    # The city as most of their gig sheets write it, or `None` with no wanted.
    city: str | None
    rows: list[BoardRow]


def read_board(
    city: str,
    *,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> Board:
    """The board of a city, which says the same to everybody: whoever asks is
    always anyone. A city exists while it has a wanted that anyone may read, so
    one with none and one nobody wrote are told apart by nothing."""
    key = city_key(city)
    if key is None:
        raise Refused("city_not_found")
    rows: list[BoardRow] = []
    cities: Counter[str] = Counter()
    for found, gig_sheet in wanted.still_asked_for(clock.now()):
        if gig_sheet.city is None or city_key(gig_sheet.city) != key:
            continue
        asked = _ask(found, gig_sheet, None, False, wanted, deals, clock)
        if not is_allowed(Who.ANYONE, Action.READ_WANTED, asked.state):
            continue
        rows.append(BoardRow(found, gig_sheet, _view(asked).actions))
        cities[gig_sheet.city] += 1
    # The first of the list, when two ways to write it are as repeated.
    most_repeated = next((name for name, _ in cities.most_common(1)), None)
    return Board(key, most_repeated, rows)


@dataclass(frozen=True)
class ReplyData:
    """What whoever replies says, as they wrote it."""

    # To be told if the reply is chosen. Nobody else sees it.
    email: str
    piece: str
    specs: str
    price: Decimal
    # Whether somebody of the lineup knows them.
    vouched: bool


def reply(
    wanted_id: int,
    email: str | None,
    data: ReplyData,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    facts: FactRepository,
    mailer: Mailer,
    clock: Clock,
    web_url: str,
) -> WantedPage:
    """Replies to the wanted, and tells whoever organizes. If they cannot be
    told, the reply is not kept: whoever replies sends it again."""
    # Closing holds the same lock, so a reply is saved before the wanted closes
    # and is told about it, or finds it closed.
    wanted.lock(wanted_id)
    asked = _by_id(wanted_id, email, gig_sheets, wanted, deals, clock)
    _check_public(asked, Action.REPLY)
    # Nobody has to identify themselves to reply, and each reply sends an
    # email: a wanted takes no more than this many, so that nobody fills the
    # inbox of whoever organizes or runs the email provider out of its quota.
    if len(wanted.replies_of(wanted_id)) >= MAX_REPLIES:
        raise Refused("too_many_requests")
    added = wanted.add_reply(
        wanted_id,
        normalize_email(data.email),
        piece=data.piece,
        specs=data.specs,
        price=data.price,
        vouched=data.vouched,
    )
    facts.record(
        Fact(FactKind.REPLY_RECEIVED, clock.now(), wanted_id, reply_id=added.id)
    )
    mailer.send(
        new_reply(
            asked.wanted,
            asked.gig_sheet,
            added,
            web_url=web_url,
            zone=gig_time_zone(asked.gig_sheet),
        )
    )
    return _page(_by_id(wanted_id, email, gig_sheets, wanted, deals, clock), gig_sheets)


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
    deadline: datetime | None,
    plan_b: PlanB | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> WantedView:
    """Changes its deadline, its plan B or both. Everything is checked before
    anything is written, so that a refusal changes none of them."""
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.EDIT_WANTED_DEADLINE, lambda _: asked.state)
    if deadline is not None:
        check_deadline(
            deadline,
            gig_date=asked.gig_sheet.gig_date,
            zone=gig_time_zone(asked.gig_sheet),
            now=clock.now(),
        )
    if plan_b is not None and plan_b.band_id is not None:
        bands = gig_sheets.bands_of(asked.gig_sheet.id)
        if not any(band.id == plan_b.band_id for band in bands):
            raise Refused("band_not_found")
    if deadline is not None:
        wanted.set_deadline(wanted_id, deadline)
    if plan_b is not None:
        wanted.set_plan_b(wanted_id, plan_b)
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def close_wanted(
    link: str,
    wanted_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    clock: Clock,
) -> WantedView:
    """Closes the wanted without choosing a reply. Whoever replied is told that
    it is no longer wanted, and then their addresses are forgotten."""
    wanted.lock(wanted_id)
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.CLOSE_WANTED, lambda _: asked.state)
    close_and_tell(
        asked.wanted,
        asked.gig_sheet,
        wanted=wanted,
        deals=deals,
        mailer=mailer,
        now=clock.now(),
    )
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def close_and_tell(
    found: Wanted,
    gig_sheet: GigSheet,
    *,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    now: datetime,
) -> None:
    """Closes a wanted that is not closed, with its lock held. Closing
    withdraws the choice of a reply whose deal is not closed. The email goes to
    whoever replied before their addresses are forgotten. One that is not sent
    neither undoes the closing nor is tried again."""
    chosen = deals.chosen_of(found.id)
    if chosen is not None and not chosen.closed:
        deals.withdraw(chosen.id, now)
    wanted.close(found.id, now)
    for replied in wanted.replies_of(found.id):
        with suppress(EmailNotSent):
            mailer.send(no_longer_wanted(replied.email, found, gig_sheet))
    wanted.forget_addresses(found.id)


def notify_expired_wanted(
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    clock: Clock,
    web_url: str,
) -> int:
    """Tells whoever organizes each wanted whose deadline passed with no deal,
    once, and says how many it told. A wanted whose email is not sent stays
    untold, for the next call. A wanted whose chosen deal is closed has no
    deal to miss: it is marked, so that no call reads it again, and nothing is
    sent."""
    now = clock.now()
    told = 0
    for found in wanted.past_deadline_not_noticed(now):
        chosen = deals.chosen_of(found.id)
        if chosen is not None and chosen.closed:
            wanted.mark_deadline_noticed(found.id, now)
            continue
        # The replies do not change the state of an expired wanted.
        state = wanted_state(found, replied=False, deal=chosen, now=now)
        if state != State.EXPIRED:
            continue
        gig_sheet = gig_sheets.find(found.gig_sheet_id)
        plan_b = plan_b_of(found)
        band_names = (
            {band.id: band.name for band in gig_sheets.bands_of(gig_sheet.id)}
            if plan_b is not None
            else {}
        )
        try:
            mailer.send(
                deadline_passed(found, gig_sheet, plan_b, band_names, web_url=web_url)
            )
        except EmailNotSent:
            continue
        wanted.mark_deadline_noticed(found.id, now)
        told += 1
    return told


def latest_wanted_of_each_piece(
    gig_sheet_id: int,
    *,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> dict[int, tuple[Wanted, State, bool, bool]]:
    """The latest wanted of each piece of the gig sheet that has one, with its
    state, whether anybody replied and whether its deal covers the piece. A piece
    never has two that admit replies at once, so the latest is the one that
    counts."""
    latest = {found.piece_id: found for found in wanted.of_gig_sheet(gig_sheet_id)}
    now = clock.now()
    asked: dict[int, tuple[Wanted, State, bool, bool]] = {}
    for piece_id, found in latest.items():
        deal = deals.chosen_of(found.id)
        replied = bool(wanted.replies_of(found.id))
        state = wanted_state(found, replied=replied, deal=deal, now=now)
        asked[piece_id] = (found, state, replied, _covers(deal, now))
    return asked


def _covers(deal: Deal | None, now: datetime) -> bool:
    return deal is not None and covers_piece(deal, now)


def state_of(
    found: Wanted, *, wanted: WantedRepository, deals: DealRepository, clock: Clock
) -> State:
    return wanted_state(
        found,
        replied=bool(wanted.replies_of(found.id)),
        deal=deals.chosen_of(found.id),
        now=clock.now(),
    )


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
    return RepliesView(
        wanted.replies_of(wanted_id),
        _view(asked).actions,
        chosen=_waiting_choice(asked.deal),
        declined=deals.declined_replies_of(wanted_id),
    )


def _waiting_choice(deal: Deal | None) -> int | None:
    """The reply chosen, while whoever wrote it has not accepted the deal."""
    if deal is None or deal.closed:
        return None
    return deal.reply_id


def choose_reply(
    link: str,
    wanted_id: int,
    email: str | None,
    reply_id: int,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    codes: SignInCodeRepository,
    facts: FactRepository,
    mailer: Mailer,
    clock: Clock,
    web_url: str,
) -> WantedView:
    """Chooses a reply, which is also the acceptance of the deal by whoever
    organizes. Its author gets the deal by email, with a link that identifies
    them. A reply chosen before stops being so, and its author is told."""
    wanted.lock(wanted_id)
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.CHOOSE_REPLY, lambda _: asked.state)
    found = next(
        (each for each in wanted.replies_of(wanted_id) if each.id == reply_id), None
    )
    if found is None:
        raise Refused("reply_not_found")
    check_whom_to_call(asked.gig_sheet.contact_name, asked.gig_sheet.contact_phone)
    if asked.deal is not None and asked.deal.reply_id == reply_id:
        # Chosen already, maybe by an earlier try whose answer was lost.
        return _view(asked)
    check_choosable(reply_id, deals.declined_replies_of(wanted_id))
    check_choices_left(deals.count_of(wanted_id))
    now = clock.now()
    if asked.deal is not None:
        deals.withdraw(asked.deal.id, now)
    added = deals.add(wanted_id, reply_id)
    deals.accept_as_organizer(added.id, now)
    facts.record(
        Fact(
            FactKind.REPLY_CHOSEN,
            now,
            wanted_id,
            reply_id=reply_id,
            deal_id=added.id,
        )
    )
    token = add_deal_link(found.email, added.id, codes=codes, clock=clock)
    # If this one is not sent, nothing is kept and nobody was told anything.
    mailer.send(
        chosen(
            asked.wanted,
            asked.gig_sheet,
            found,
            link=f"{web_url}/tratos/{added.id}?token={token}",
            zone=gig_time_zone(asked.gig_sheet),
        )
    )
    if asked.deal is not None:
        # Once the new choice is told, it holds even if the old one cannot be:
        # their link already says the choice was withdrawn.
        with suppress(EmailNotSent):
            mailer.send(
                choice_withdrawn(asked.deal.reply_author, asked.wanted, asked.gig_sheet)
            )
    return _view(_by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock))


def withdraw_choice(
    link: str,
    wanted_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    clock: Clock,
) -> WantedView:
    """Withdraws the choice before its author accepts it, and tells them."""
    wanted.lock(wanted_id)
    asked = _by_link(link, wanted_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.WITHDRAW_CHOICE, lambda _: asked.state)
    assert asked.deal is not None, "A wanted in `chosen` has a chosen reply"
    deals.withdraw(asked.deal.id, clock.now())
    mailer.send(
        choice_withdrawn(asked.deal.reply_author, asked.wanted, asked.gig_sheet)
    )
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
    now = clock.now()
    state = wanted_state(
        found,
        replied=bool(wanted.replies_of(found.id)),
        deal=chosen,
        now=now,
    )
    return _Asked(found, gig_sheet, whos, state, chosen, now)


def _check_public(asked: _Asked, action: Action) -> None:
    """Refuses an action of the public page unless whoever asks may do it. A
    wanted that no longer admits replies says why, and nothing else."""
    if not may(asked.whos, action, lambda _: asked.state):
        reason = closed_reason(asked.wanted, deal=asked.deal, now=asked.now)
        raise Refused(reason or "not_allowed")


def _page(asked: _Asked, gig_sheets: GigSheetRepository) -> WantedPage:
    pieces = gig_sheets.pieces_of(asked.gig_sheet.id)
    specs = next(
        (piece.specs for piece in pieces if piece.id == asked.wanted.piece_id), None
    )
    actions = _view(asked).actions
    return WantedPage(
        wanted=asked.wanted,
        gig_sheet=asked.gig_sheet,
        specs=specs,
        actions=actions,
        state=asked.state if Action.READ_REPLIES in actions else None,
    )


def _view(asked: _Asked) -> WantedView:
    return WantedView(
        wanted=asked.wanted,
        state=asked.state,
        actions=allowed_actions(asked.whos, WANTED_ACTIONS, lambda _: asked.state),
    )
