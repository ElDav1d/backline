"""The operations on a deal. Each one works out who whoever asks is and the
state the deal is in for them, asks the permissions, and only then does it."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime

from app.application.ports import (
    Clock,
    DealRepository,
    GigSheetRepository,
    WantedRepository,
)
from app.application.time_zone import gig_time_zone
from app.domain.deal import Deal, Outcome, deal_state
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
from app.domain.refusal import Refused


@dataclass(frozen=True)
class DealView:
    deal: Deal
    # The state for whoever asks.
    state: State
    # What whoever asks may do with it.
    actions: list[Action]


@dataclass(frozen=True)
class _Asked:
    """A deal as whoever asks finds it."""

    deal: Deal
    whos: frozenset[Who]
    state_for: Callable[[Who], State]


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


def accept_deal(
    deal_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> DealView:
    """Accepts the deal for each party whoever asks is. It is closed once both
    have accepted it."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.ACCEPT_DEAL, asked.state_for)
    if _may(asked, Who.ORGANIZER, Action.ACCEPT_DEAL):
        deals.accept_as_organizer(deal_id, clock.now())
    if _may(asked, Who.REPLIER, Action.ACCEPT_DEAL):
        deals.accept_as_supplier(deal_id, clock.now())
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def set_final_times(
    deal_id: int,
    email: str | None,
    reconfirm_by: datetime,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> DealView:
    """Sets until when whoever rents the piece may reconfirm."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.SET_FINAL_TIMES, asked.state_for)
    deals.set_reconfirm_by(deal_id, reconfirm_by)
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def reconfirm(
    deal_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> DealView:
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.RECONFIRM, asked.state_for)
    deals.reconfirm(deal_id, clock.now())
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def cancel_deal(
    deal_id: int,
    email: str | None,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> DealView:
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.CANCEL_DEAL, asked.state_for)
    deals.cancel(deal_id, clock.now())
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


def mark_outcome(
    deal_id: int,
    email: str | None,
    outcome: Outcome,
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    clock: Clock,
) -> DealView:
    """Says, for each party whoever asks is, whether the other one fulfilled
    the deal."""
    _lock(deal_id, wanted, deals)
    asked = _ask(deal_id, email, gig_sheets, wanted, deals, clock)
    check(asked.whos, Action.MARK_OUTCOME, asked.state_for)
    if _may(asked, Who.ORGANIZER, Action.MARK_OUTCOME):
        deals.mark_outcome_as_organizer(deal_id, outcome)
    if _may(asked, Who.SUPPLIER, Action.MARK_OUTCOME):
        deals.mark_outcome_as_supplier(deal_id, outcome)
    return _view(_ask(deal_id, email, gig_sheets, wanted, deals, clock))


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

    return _Asked(deal, whos, state_for)


def _may(asked: _Asked, who: Who, action: Action) -> bool:
    """Whether whoever asks may do `action` as `who`."""
    return who in asked.whos and is_allowed(who, action, asked.state_for(who))


def _view(asked: _Asked) -> DealView:
    # The state for the party whoever asks is, if they are one.
    party = next(
        (who for who in (Who.ORGANIZER, Who.SUPPLIER) if who in asked.whos),
        Who.ANYONE,
    )
    return DealView(
        deal=asked.deal,
        state=asked.state_for(party),
        actions=allowed_actions(asked.whos, DEAL_ACTIONS, asked.state_for),
    )
