"""The operations on a deal. Each one works out who whoever asks is and the
state the deal is in for them, asks the permissions, and only then does it."""

from collections.abc import Callable
from contextlib import suppress
from dataclasses import dataclass, replace
from datetime import date, datetime, time

from app.application.ports import (
    Clock,
    DealRepository,
    Email,
    EmailNotSent,
    FactRepository,
    GigSheetRepository,
    Mailer,
    SessionRepository,
    SignInCodeRepository,
    WantedRepository,
)
from app.application.sign_in import open_session
from app.application.time_zone import gig_time_zone
from app.application.tokens import digest
from app.application.wanted import LatestWanted, latest_wanted_of_each_piece
from app.application.wanted_emails import (
    Agreed,
    FinalTimes,
    cancelled_to_organizer,
    cancelled_to_supplier,
    closed_to_organizer,
    closed_to_supplier,
    deal_with_someone_else,
    declined,
    times_changed,
    to_reconfirm,
)
from app.domain.deal import (
    Deal,
    FinalTime,
    MarkedOutcome,
    Marking,
    asks_reconfirm_by,
    change_to_tell,
    changed_times,
    check_reasons,
    check_reconfirm_until,
    check_times_seen,
    deal_state,
    gone_code,
    names_the_organizer,
    opens_session,
    outcome_marked_by,
    reconfirm_deadline,
    reconfirm_until,
)
from app.domain.fact import Fact, FactKind, days_before_gig
from app.domain.gig_sheet import GigSheet
from app.domain.permissions import (
    DEAL_ACTIONS,
    Action,
    State,
    Who,
    allowed_actions,
    check,
    is_allowed,
    who_asks,
)
from app.domain.phone import check_phone
from app.domain.refusal import DealGone, Refused
from app.domain.wanted import Reply, Wanted, plan_b_of


@dataclass(frozen=True)
class DealPlanB:
    """The plan B of the wanted of a deal, with its band by name."""

    band: str | None
    venue: bool
    played_with: str | None


@dataclass(frozen=True)
class DealView:
    deal: Deal
    # The state for whoever asks.
    state: State
    # What whoever asks may do with it.
    actions: list[Action]
    wanted: Wanted
    gig_sheet: GigSheet
    # The chosen reply.
    reply: Reply
    # Whether whoever asks is whoever replied: only they read their own
    # address.
    by_replier: bool
    # Whether whoever asks is whoever organizes: only they read the link of
    # their gig sheet.
    by_organizer: bool
    # What happens with the piece without a deal. Only for whoever organizes
    # (question 188 of the plan).
    plan_b: DealPlanB | None
    # The last day to reconfirm, at the venue.
    reconfirm_until: date | None
    # The times that changed since they were reconfirmed, which whoever rents
    # the piece reconfirms again.
    changed_times: list[FinalTime]
    # What whoever asks marked of the other party, and nothing of what the
    # other party marked.
    marked: MarkedOutcome | None


@dataclass(frozen=True)
class _Asked:
    """A deal as whoever asks finds it."""

    deal: Deal
    wanted: Wanted
    gig_sheet: GigSheet
    reply: Reply
    plan_b: DealPlanB | None
    whos: frozenset[Who]
    state_for: Callable[[Who], State]
    # Whether whoever organizes may still publish another wanted of the piece.
    may_publish_again: bool


def read_deal(
    deal_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> DealView:
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.READ_DEAL, asked.state_for)
    return _view(asked)


@dataclass(frozen=True)
class WhomToCall:
    """What whoever rents the piece writes when they accept: the name and the
    phone that whoever organizes calls on the day of the gig."""

    name: str
    phone: str


def accept_deal(
    deal_id: int,
    email: str | None,
    whom_to_call: WhomToCall | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    facts: FactRepository,
    clock: Clock,
    web_url: str,
) -> DealView:
    """Accepts the deal for each party whoever asks is. Whoever rents the
    piece accepts it with whom to call. It is closed once both have accepted
    it: each party gets what was agreed, whoever replied and was not chosen
    is told, and then their addresses are forgotten. The deal is closed
    first: an email that is not sent does not undo it, and is not sent again
    (question 240 of the plan)."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.ACCEPT_DEAL, asked.state_for)
    now = clock.now()
    if _may(asked, Who.ORGANIZER, Action.ACCEPT_DEAL):
        deals.accept_as_organizer(deal_id, now)
    if _may(asked, Who.REPLIER, Action.ACCEPT_DEAL):
        if whom_to_call is None:
            raise Refused("whom_to_call_missing")
        check_phone(whom_to_call.phone)
        deals.accept_as_supplier(
            deal_id, now, name=whom_to_call.name, phone=whom_to_call.phone
        )
    accepted = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    if accepted.deal.closed and not asked.deal.closed:
        facts.record(_fact(FactKind.DEAL_CLOSED, accepted.deal, now))
        _tell_closed(accepted, gig_sheets, wanted, deals, mailer, now, web_url)
    return _view(accepted)


def _tell_closed(
    asked: _Asked,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    now: datetime,
    web_url: str,
) -> None:
    deal = asked.deal
    assert deal.supplier_name is not None and deal.supplier_phone is not None, (
        "A closed deal has whom to call of whoever rents the piece"
    )
    replies = wanted.replies_of(asked.wanted.id)
    reply = asked.reply
    agreed = Agreed(
        wanted=asked.wanted,
        gig_sheet=asked.gig_sheet,
        reply=reply,
        supplier_name=deal.supplier_name,
        supplier_phone=deal.supplier_phone,
        closed_on=now.astimezone(gig_time_zone(asked.gig_sheet)).date(),
        deal_link=f"{web_url}/tratos/{deal.id}",
    )
    emails = [closed_to_supplier(agreed), closed_to_organizer(agreed)]
    declined_replies = set(deals.declined_replies_of(asked.wanted.id))
    told: set[str] = set()
    for each in replies:
        if each.id == reply.id or each.id in declined_replies or not each.email:
            continue
        if each.email in told or each.email == reply.email:
            continue
        told.add(each.email)
        emails.append(deal_with_someone_else(each.email, asked.wanted, asked.gig_sheet))
    for email in emails:
        with suppress(EmailNotSent):
            mailer.send(email)
    wanted.forget_addresses(asked.wanted.id, keep=reply.id)


def open_deal_link(
    deal_id: int,
    token: str,
    *,
    codes: SignInCodeRepository,
    sessions: SessionRepository,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> tuple[DealView, str]:
    """Opens the link of the "you have been chosen" email, which is good for
    its deal only. It proves the address of whoever replied: while they may
    read the deal, it opens a session for them and returns its token. Once
    they may not, it says why, with the day, the venue and the piece, also
    after the wanted closed and their address was forgotten."""
    deal = deals.find(deal_id)
    if deal is None:
        raise Refused("deal_not_found")
    found = codes.find_deal_link(digest(token))
    if found is None or found.deal_id != deal_id:
        raise Refused("link_expired")
    asked = _ask(deal_id, found.email or None, gig_sheets, wanted, deals, clock)
    if Who.REPLIER not in asked.whos or not opens_session(asked.state_for(Who.REPLIER)):
        raise _gone(asked, gig_sheets)
    return _view(asked), open_session(found.email, sessions=sessions, clock=clock)


def decline_deal(
    deal_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    clock: Clock,
    web_url: str,
) -> DealView:
    """Says, for whoever was chosen, that they cannot bring the piece. Whoever
    organizes is told, and may choose another reply."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.DECLINE_DEAL, asked.state_for)
    deals.decline(deal_id, clock.now())
    mailer.send(
        declined(
            asked.wanted,
            asked.gig_sheet,
            plan_b_of(asked.wanted),
            _band_names(asked.gig_sheet, gig_sheets),
            web_url=web_url,
            zone=gig_time_zone(asked.gig_sheet),
        )
    )
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


@dataclass(frozen=True)
class NewTimes:
    """What whoever organizes sets: the time of delivery and the time of
    pickup, at the venue, and the last day to reconfirm them. The day is asked
    only while the deal was never reconfirmed (question 189 of the plan)."""

    delivery: time
    pickup: time
    reconfirm_until: date | None


@dataclass(frozen=True)
class SeenTimes:
    """The two times whoever rents the piece had in front of them when they
    reconfirmed."""

    delivery: time
    pickup: time


def set_final_times(
    deal_id: int,
    email: str | None,
    times: NewTimes,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    clock: Clock,
    web_url: str,
) -> DealView:
    """Sets the final times. While the deal was never reconfirmed, with until
    when to reconfirm them, and whoever rents the piece is asked to, also when
    they change (question 204 of the plan). Once reconfirmed, a change of a
    time asks them to reconfirm the new one, without a deadline (question
    186). If the email is not sent, nothing is set: whoever organizes tries
    again."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.SET_FINAL_TIMES, asked.state_for)
    deal = asked.deal
    gig_sheet = asked.gig_sheet
    zone = gig_time_zone(gig_sheet)
    told = FinalTimes(
        wanted=asked.wanted,
        gig_sheet=gig_sheet,
        to=asked.reply.email,
        delivery=times.delivery,
        pickup=times.pickup,
        deal_link=f"{web_url}/tratos/{deal.id}",
    )
    if asks_reconfirm_by(deal):
        day = check_reconfirm_until(
            times.reconfirm_until,
            today=clock.now().astimezone(zone).date(),
            gig_date=gig_sheet.gig_date,
        )
        deals.set_final_times(
            deal_id,
            delivery=times.delivery,
            pickup=times.pickup,
            reconfirm_by=reconfirm_deadline(day, zone),
        )
        mailer.send(to_reconfirm(told, day, changed=deal.reconfirm_by is not None))
        return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))
    deals.set_final_times(
        deal_id, delivery=times.delivery, pickup=times.pickup, reconfirm_by=None
    )
    before = change_to_tell(deal, times.delivery, times.pickup)
    if before is not None:
        mailer.send(times_changed(told, before))
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def reconfirm(
    deal_id: int,
    email: str | None,
    seen: SeenTimes,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    facts: FactRepository,
    clock: Clock,
) -> DealView:
    """Reconfirms the final times, for whoever rents the piece: the ones they
    had in front of them, which must still be the ones there are."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.RECONFIRM, asked.state_for)
    check_times_seen(asked.deal, seen.delivery, seen.pickup)
    now = clock.now()
    deals.reconfirm(deal_id, now)
    facts.record(_fact(FactKind.DEAL_RECONFIRMED, asked.deal, now))
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def cancel_deal(
    deal_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    mailer: Mailer,
    facts: FactRepository,
    clock: Clock,
    web_url: str,
) -> DealView:
    """Cancels the deal, for either of its parties, and tells the other one.
    The deal is cancelled first: an email that is not sent does not undo it, as
    when it is closed."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.CANCEL_DEAL, asked.state_for)
    now = clock.now()
    # Whoever is both parties cancels as whoever organizes.
    who = (
        Who.ORGANIZER
        if _may(asked, Who.ORGANIZER, Action.CANCEL_DEAL)
        else Who.SUPPLIER
    )
    deals.cancel(deal_id, now)
    days = days_before_gig(
        now,
        gig_date=asked.gig_sheet.gig_date,
        zone=gig_time_zone(asked.gig_sheet),
    )
    facts.record(
        replace(
            _fact(FactKind.DEAL_CANCELLED, asked.deal, now),
            who=who,
            days_before_gig=days,
        )
    )
    with suppress(EmailNotSent):
        mailer.send(_cancelled_email(asked, who, gig_sheets, web_url))
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def _cancelled_email(
    asked: _Asked, who: Who, gig_sheets: GigSheetRepository, web_url: str
) -> Email:
    """To the party that did not cancel: `who` did."""
    if who == Who.ORGANIZER:
        return cancelled_to_supplier(
            asked.reply.email,
            asked.wanted,
            asked.gig_sheet,
            deal_link=f"{web_url}/tratos/{asked.deal.id}",
        )
    assert asked.deal.supplier_name is not None, "A closed deal has its supplier"
    return cancelled_to_organizer(
        asked.deal.supplier_name,
        asked.wanted,
        asked.gig_sheet,
        plan_b_of(asked.wanted),
        _band_names(asked.gig_sheet, gig_sheets),
        web_url=web_url,
    )


def mark_outcome(
    deal_id: int,
    email: str | None,
    marking: Marking,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    facts: FactRepository,
    clock: Clock,
) -> DealView:
    """Says, for each party whoever asks is, whether the other one fulfilled
    the deal, and why not."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.MARK_OUTCOME, asked.state_for)
    now = clock.now()
    as_organizer = _may(asked, Who.ORGANIZER, Action.MARK_OUTCOME)
    as_supplier = _may(asked, Who.SUPPLIER, Action.MARK_OUTCOME)
    # Refuses before writing anything: whoever is both parties marks both, and
    # the reasons have to be in the list of each.
    if as_organizer:
        check_reasons(Who.ORGANIZER, marking.outcome, marking.reasons)
    if as_supplier:
        check_reasons(Who.SUPPLIER, marking.outcome, marking.reasons)
    if as_organizer:
        deals.mark_outcome_as_organizer(deal_id, marking, now)
        facts.record(_marked_fact(asked.deal, now, Who.ORGANIZER, marking))
    if as_supplier:
        deals.mark_outcome_as_supplier(deal_id, marking, now)
        facts.record(_marked_fact(asked.deal, now, Who.SUPPLIER, marking))
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def _fact(kind: FactKind, deal: Deal, at: datetime) -> Fact:
    """A fact of a deal."""
    return Fact(kind, at, deal.wanted_id, reply_id=deal.reply_id, deal_id=deal.id)


def _marked_fact(deal: Deal, at: datetime, who: Who, marking: Marking) -> Fact:
    """That `who` marked the outcome. Neither the reasons nor the note."""
    fact = _fact(FactKind.OUTCOME_MARKED, deal, at)
    return replace(fact, who=who, outcome=marking.outcome)


def _lock(deal_id: int, wanted: WantedRepository, deals: DealRepository) -> None:
    """Locks the wanted of the deal, so that no other operation changes its
    choice or its deal until this one ends."""
    deal = deals.find(deal_id)
    if deal is not None:
        wanted.lock(deal.wanted_id)


def _ask(
    deal_id: int,
    email: str | None,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> _Asked:
    deal = deals.find(deal_id)
    if deal is None:
        raise Refused("deal_not_found")
    its_wanted = wanted.find(deal.wanted_id)
    assert its_wanted is not None, "A deal belongs to a wanted"
    gig_sheet = gig_sheets.find(its_wanted.gig_sheet_id)
    now = clock.now()
    whos = who_asks(
        email=email,
        organizer=gig_sheet.organizer,
        reply_author=deal.reply_author,
        deal_closed=deal.closed,
    )

    def state_for(who: Who) -> State:
        return deal_state(
            deal,
            deadline=its_wanted.deadline,
            gig_date=gig_sheet.gig_date,
            zone=gig_time_zone(gig_sheet),
            now=now,
            asked_by=who,
        )

    reply = next(
        each for each in wanted.replies_of(its_wanted.id) if each.id == deal.reply_id
    )
    # The piece is asked for again from the state of its latest wanted, and
    # only while the gig has not been played.
    latest = latest_wanted_of_each_piece(
        gig_sheet.id, wanted=wanted, deals=deals, clock=clock
    )
    piece_state = latest.get(its_wanted.piece_id, LatestWanted()).state
    today = now.astimezone(gig_time_zone(gig_sheet)).date()
    may_publish_again = today <= gig_sheet.gig_date and is_allowed(
        Who.ORGANIZER, Action.PUBLISH_WANTED, piece_state
    )
    return _Asked(
        deal,
        its_wanted,
        gig_sheet,
        reply,
        _plan_b(its_wanted, gig_sheet, gig_sheets),
        whos,
        state_for,
        may_publish_again,
    )


def _band_names(gig_sheet: GigSheet, gig_sheets: GigSheetRepository) -> dict[int, str]:
    return {band.id: band.name for band in gig_sheets.bands_of(gig_sheet.id)}


def _plan_b(
    found: Wanted, gig_sheet: GigSheet, gig_sheets: GigSheetRepository
) -> DealPlanB | None:
    plan_b = plan_b_of(found)
    if plan_b is None:
        return None
    band = next(
        (
            each.name
            for each in gig_sheets.bands_of(gig_sheet.id)
            if each.id == plan_b.band_id
        ),
        None,
    )
    return DealPlanB(band, plan_b.venue, plan_b.played_with)


def _gone(asked: _Asked, gig_sheets: GigSheetRepository) -> Refused:
    """Why the chosen replier may not read the deal, with what they may still
    read of it."""
    state = asked.state_for(Who.REPLIER)
    code = gone_code(state)
    if code is None:
        # Closed: whoever rents the piece signs in with their code.
        return Refused("link_expired")
    pieces = gig_sheets.pieces_of(asked.gig_sheet.id)
    specs = next(
        (piece.specs for piece in pieces if piece.id == asked.wanted.piece_id), None
    )
    return DealGone(
        code,
        gig_date=asked.gig_sheet.gig_date,
        venue=asked.gig_sheet.venue,
        city=asked.gig_sheet.city,
        piece=asked.wanted.name,
        specs=specs,
        organizer_name=(
            asked.gig_sheet.contact_name if names_the_organizer(state) else None
        ),
    )


def _may(asked: _Asked, who: Who, action: Action) -> bool:
    """Whether whoever asks may do `action` as `who`."""
    return who in asked.whos and is_allowed(who, action, asked.state_for(who))


def _view(asked: _Asked) -> DealView:
    # The state for the party whoever asks is, if they are one.
    party = next(
        (who for who in (Who.ORGANIZER, Who.SUPPLIER) if who in asked.whos),
        Who.ANYONE,
    )
    actions = allowed_actions(asked.whos, DEAL_ACTIONS, asked.state_for)
    cancelled = asked.state_for(Who.ORGANIZER) == State.CANCELLED
    if Who.ORGANIZER in asked.whos and cancelled and asked.may_publish_again:
        actions.append(Action.PUBLISH_WANTED)
    return DealView(
        deal=asked.deal,
        state=asked.state_for(party),
        actions=actions,
        wanted=asked.wanted,
        gig_sheet=asked.gig_sheet,
        reply=asked.reply,
        by_replier=bool(asked.whos & {Who.REPLIER, Who.SUPPLIER}),
        by_organizer=Who.ORGANIZER in asked.whos,
        plan_b=asked.plan_b if Who.ORGANIZER in asked.whos else None,
        reconfirm_until=_reconfirm_until(asked),
        changed_times=changed_times(asked.deal),
        marked=outcome_marked_by(asked.deal, party),
    )


def _reconfirm_until(asked: _Asked) -> date | None:
    if asked.deal.reconfirm_by is None:
        return None
    return reconfirm_until(asked.deal.reconfirm_by, gig_time_zone(asked.gig_sheet))
