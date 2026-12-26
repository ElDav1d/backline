"""The facts of the product: recording the one nobody does, and the three
queries over all of them (docs/discovery/05-plan.md, «Las tres consultas de
eventos»)."""

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import timedelta
from statistics import median

from app.application.ports import (
    Clock,
    DealRepository,
    FactRepository,
    GigSheetRepository,
    WantedRepository,
)
from app.application.time_zone import gig_time_zone
from app.domain.deal import Outcome
from app.domain.fact import Fact, FactKind, days_before_gig
from app.domain.permissions import Who


def record_unreconfirmed_deals(
    *,
    gig_sheets: GigSheetRepository,
    wanted: WantedRepository,
    deals: DealRepository,
    facts: FactRepository,
    clock: Clock,
) -> None:
    """Records as cancelled, once, each deal that nobody reconfirmed by its
    deadline, at the moment the deadline ended. Nobody did it, so no request
    records it. The deal does not change: its state is worked out on reading."""
    for deal in deals.unreconfirmed_not_recorded(clock.now()):
        assert deal.reconfirm_by is not None, "It was not reconfirmed in time"
        found = wanted.find(deal.wanted_id)
        assert found is not None, "A deal belongs to a wanted"
        gig_sheet = gig_sheets.find(found.gig_sheet_id)
        facts.record(
            Fact(
                FactKind.DEAL_CANCELLED,
                at=deal.reconfirm_by,
                wanted_id=deal.wanted_id,
                reply_id=deal.reply_id,
                deal_id=deal.id,
                days_before_gig=days_before_gig(
                    deal.reconfirm_by,
                    gig_date=gig_sheet.gig_date,
                    zone=gig_time_zone(gig_sheet),
                ),
            )
        )


@dataclass(frozen=True)
class WantedReplied:
    """Of the wanted published, how many get a reply and how long the first
    one takes (H17 and H20)."""

    published: int
    replied: int
    # The median of the ones with a reply.
    hours_to_first_reply: float | None


@dataclass(frozen=True)
class ChosenClosed:
    """Of the replies chosen, how many end in a closed deal (H22)."""

    chosen: int
    closed: int


@dataclass(frozen=True)
class DealsKept:
    """Of the closed deals, how many are fulfilled, how many are cancelled, by
    whom and how long before the gig (H21). Each closed deal is in one and only
    one of the six counts after `closed`."""

    closed: int
    cancelled_by_organizer: int
    cancelled_by_supplier: int
    cancelled_not_reconfirmed: int
    failed: int
    fulfilled: int
    unmarked: int
    days_before_gig_organizer: float | None
    days_before_gig_supplier: float | None
    days_before_gig_not_reconfirmed: float | None


def wanted_replied(*, facts: FactRepository) -> WantedReplied:
    recorded = facts.recorded()
    published = {
        fact.wanted_id: fact.at
        for fact in recorded
        if fact.kind == FactKind.WANTED_PUBLISHED
    }
    waits: dict[int, timedelta] = {}
    for fact in recorded:
        if fact.kind != FactKind.REPLY_RECEIVED or fact.wanted_id not in published:
            continue
        wait = fact.at - published[fact.wanted_id]
        waits[fact.wanted_id] = min(wait, waits.get(fact.wanted_id, wait))
    hours = [wait / timedelta(hours=1) for wait in waits.values()]
    return WantedReplied(len(published), len(waits), _median(hours))


def chosen_closed(*, facts: FactRepository) -> ChosenClosed:
    recorded = facts.recorded()
    chosen = {fact.reply_id for fact in recorded if fact.kind == FactKind.REPLY_CHOSEN}
    closed = {fact.reply_id for fact in recorded if fact.kind == FactKind.DEAL_CLOSED}
    return ChosenClosed(len(chosen), len(chosen & closed))


def deals_kept(*, facts: FactRepository) -> DealsKept:
    recorded = facts.recorded()
    closed = {fact.deal_id for fact in recorded if fact.kind == FactKind.DEAL_CLOSED}
    cancelled = {
        fact.deal_id: fact
        for fact in recorded
        if fact.kind == FactKind.DEAL_CANCELLED and fact.deal_id in closed
    }
    marked = [fact for fact in recorded if fact.kind == FactKind.OUTCOME_MARKED]
    standing = closed - cancelled.keys()
    failed = standing & {
        fact.deal_id for fact in marked if fact.outcome == Outcome.FAILED
    }
    fulfilled = (standing - failed) & {
        fact.deal_id for fact in marked if fact.outcome == Outcome.FULFILLED
    }
    by_organizer = _days_of(cancelled.values(), Who.ORGANIZER)
    by_supplier = _days_of(cancelled.values(), Who.SUPPLIER)
    by_nobody = _days_of(cancelled.values(), None)
    return DealsKept(
        closed=len(closed),
        cancelled_by_organizer=len(by_organizer),
        cancelled_by_supplier=len(by_supplier),
        cancelled_not_reconfirmed=len(by_nobody),
        failed=len(failed),
        fulfilled=len(fulfilled),
        unmarked=len(standing - failed - fulfilled),
        days_before_gig_organizer=_median(by_organizer),
        days_before_gig_supplier=_median(by_supplier),
        days_before_gig_not_reconfirmed=_median(by_nobody),
    )


def _days_of(cancellations: Iterable[Fact], who: Who | None) -> list[int]:
    """How long before the gig each cancellation by `who` was."""
    days = []
    for fact in cancellations:
        if fact.who == who:
            assert fact.days_before_gig is not None, "A cancellation says it"
            days.append(fact.days_before_gig)
    return days


def _median(values: list[float] | list[int]) -> float | None:
    return float(median(values)) if values else None
