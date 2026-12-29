"""The runner of the permissions matrix, `specs/permissions.csv`. Who and what
are the ones its rows name: whoever appears in a row needs a row for every
action that appears in another.

This header fixes the door through which the runner asks the code. Ticket #55
built it as written, without touching this file. Ticket #116 connected each row
to it: every row is asked to the rule of the domain and to the route of its
action.


The rule of the domain

    app/domain/permissions.py

    def is_allowed(who: Who, action: Action, state: State) -> bool

`Who`, `Action` and `State` are `StrEnum`s of that module, and their values are
the cells of the columns `who`, `action` and `state`. The function is pure and
answers `False` to whatever the matrix does not allow: there is no trio that
raises.

`any` is not a member of `State`. A row with `any` says the answer does not
depend on the state, and the runner asks it once with each member of `State`.


Who is who

Every who is relative to the thing the action is on: a gig sheet, or a piece,
a wanted, a reply or a deal of that gig sheet.

    organizer   Identified. The one who created the gig sheet.
    sheet_link  Asks through the link of the gig sheet. Not identified, or
                identified as someone who is not its organizer.
    replier     Identified by opening the link of the "you have been chosen"
                email: the author of that reply, while the deal is not closed.
                Before being chosen, whoever replies is `anyone`.
    supplier    Identified. The other party of the deal, once it is closed.
    anyone      None of the above.

Whoever asks can be several at once. The application works out all of them and
allows the action if `is_allowed` does for any.


The states

Of a wanted, for the actions on it and on its replies:

    open              Published, without replies.
    replied           With at least one reply, none chosen.
    chosen            A reply is chosen and its deal is not closed.
    expired           Its deadline has passed without a closed deal.
    closed            Closed by its organizer, or by a closed deal.

Of a piece, for `set_who_provides` and `publish_wanted`:

    no_wanted         It has no wanted.

Otherwise it is the state of its wanted: of the latest, if it has had several.
A piece never has two wanted that admit replies at once.
`no_wanted` is of a piece only: no wanted and no deal is ever in it.

Of a deal:

    chosen            Proposed to the chosen replier, not yet accepted by both.
    choice_withdrawn  The organizer withdrew the choice, or chose another reply.
    declined          The chosen replier said they cannot bring it. Its wanted
                      goes back to `replied`.
    expired           The deadline of its wanted passed before it was closed.
    closed            Accepted by both parties, without final times.
    times_set         With final times and a reconfirmation pending, up to
                      the day of the gig included.
    reconfirmed       Reconfirmed, before the day of the gig.
    gig_day           Closed and not cancelled, on the day of the gig, with
                      no reconfirmation pending.
    after_gig         Not cancelled, from the day after the gig, no outcome
                      marked by whoever asks.
    outcome_marked    Whoever asks has already marked the outcome.
    cancelled         Cancelled by a party, or never reconfirmed by its
                      deadline. A time change after a reconfirmation asks to
                      reconfirm again without a deadline: it never cancels.

What depends on a date comes from the clock, which the tests set.


The route of each action

`{link}` is the link of a gig sheet, which cannot be guessed. The routes under
it are the ones of the lineup: the organizer asks them with the session, and
`sheet_link` with nothing else. The other routes take the id of the thing and,
where a row needs an identity, the session.

    read_gig_sheet    GET    /gig-sheets/{link}
    edit_gig_sheet    PATCH  /gig-sheets/{link}
    edit_piece        POST   /gig-sheets/{link}/pieces
                      PATCH  /gig-sheets/{link}/pieces/{piece}
    set_who_provides  PUT    /gig-sheets/{link}/pieces/{piece}/provider
    say_accepts_shared_or_brings_own
                      PUT    /gig-sheets/{link}/pieces/{piece}/decisions/{band}
    copy_gig_sheet    POST   /gig-sheets/{link}/copies
    publish_wanted    POST   /gig-sheets/{link}/pieces/{piece}/wanted
    edit_wanted_piece PATCH  /gig-sheets/{link}/wanted/{wanted}
    edit_wanted_deadline
                      PUT    /gig-sheets/{link}/wanted/{wanted}/deadline
    close_wanted      POST   /gig-sheets/{link}/wanted/{wanted}/closure
    read_replies      GET    /gig-sheets/{link}/wanted/{wanted}/replies
    choose_reply      PUT    /gig-sheets/{link}/wanted/{wanted}/choice
    withdraw_choice   DELETE /gig-sheets/{link}/wanted/{wanted}/choice
    read_wanted       GET    /wanted/{wanted}
    reply             POST   /wanted/{wanted}/replies
    read_deal         GET    /deals/{deal}
    accept_deal       POST   /deals/{deal}/acceptance
    decline_deal      POST   /deals/{deal}/decline
    set_final_times   PUT    /deals/{deal}/times
    reconfirm         POST   /deals/{deal}/reconfirmation
    cancel_deal       POST   /deals/{deal}/cancellation
    mark_outcome      POST   /deals/{deal}/outcome

A row with `yes` answers 2xx. A row with `no` answers 401, 403 or 404, with the
body of every error, and changes nothing. Whoever has no link of the gig sheet
asks a route under `{link}` with a link that is none: it answers 404. An action
with two routes is asked through both.


How a row is asked to the domain

Once with each of its states: `is_allowed` answers what its cell `allowed`
says. And nothing else is allowed: every trio of who, action and state that no
row with `yes` covers answers `False`, in the states its thing can be in.


How a row is asked over HTTP

The runner saves a scene with `tests/builders.py`, the repositories and the
clock: a gig sheet with a band and a piece and, where the scene needs them, a
wanted, its replies and a deal. Each scene says the state of its piece, of its
wanted and of its deal. A row is asked in every scene whose thing is in the
state of the row, and one with `any` in every state of its thing. A gig sheet
has no state: its rows are asked in every scene of a piece.

Who asks, with a session opened as a person would, with the code of the email:

    organizer   With their session, and the link on a route under `{link}`.
    sheet_link  Without a session, with the link on a route under `{link}`.
    replier     With the session of the author of the chosen reply, and a link
    supplier    that is none.
    anyone      With the session of somebody else, and a link that is none.

A row with `no` changes nothing: after the answer no table differs, other than
the one of the sessions, which keeps when each was last used, and no email was
sent.


What is not asked over HTTP

Two who are defined by the deal. A replier is the author of a chosen reply
whose deal is not closed, and a supplier the other party of a closed one. So
nobody can ask as a replier about a closed deal, nor about a wanted or a piece
that has no reply yet, `open` and `no_wanted`. And nobody can ask as a supplier
about a deal that is not closed, nor about a wanted or a piece that is not
`closed`. Those are asked to the domain only. The runner fails if a row is left
unasked over HTTP in a state for any other reason.
"""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from typing import Literal

import psycopg
import pytest
from fastapi.testclient import TestClient
from psycopg import sql

from app.adapters.clock import FixedClock
from app.adapters.email import Outbox
from app.adapters.postgres.deal_repository import PostgresDealRepository
from app.adapters.postgres.gig_sheet_repository import PostgresGigSheetRepository
from app.adapters.postgres.wanted_repository import PostgresWantedRepository
from app.application.tokens import new_token
from app.domain.deal import Marking, Outcome
from app.domain.gig_sheet import GigSheet
from app.domain.permissions import Action, State, Who, is_allowed
from tests.builders import (
    DealBuilder,
    GigSheetBuilder,
    WantedBuilder,
)
from tests.session import sign_in
from tests.specs.tables import Row, rows

MATRIX = rows("permissions.csv")


def missing_combinations(matrix: list[Row]) -> list[tuple[str, str]]:
    who = sorted({row["who"] for row in matrix})
    actions = sorted({row["action"] for row in matrix})
    present = {(row["who"], row["action"]) for row in matrix}
    return [(w, a) for w in who for a in actions if (w, a) not in present]


def test_every_who_has_a_row_for_every_action() -> None:
    missing = missing_combinations(rows("permissions.csv"))

    assert missing == [], "Falta en specs/permissions.csv una fila para: " + ", ".join(
        f"{who} y {action}" for who, action in missing
    )


def test_a_combination_of_who_and_action_without_a_row_is_missing() -> None:
    matrix = [
        Row("permissions.csv", 2, {"who": "organizer", "action": "edit"}),
        Row("permissions.csv", 3, {"who": "anyone", "action": "read"}),
        Row("permissions.csv", 4, {"who": "organizer", "action": "read"}),
    ]

    assert missing_combinations(matrix) == [("anyone", "edit")]


def allows(row: Row) -> bool:
    return row["allowed"] == "yes"


def states_of(row: Row) -> list[State]:
    """The states a row is asked to the domain with."""
    return list(State) if row["state"] == "any" else [State(row["state"])]


@pytest.mark.parametrize("row", MATRIX, ids=str)
def test_row_in_the_domain(row: Row) -> None:
    who, action = Who(row["who"]), Action(row["action"])

    answers = {state: is_allowed(who, action, state) for state in states_of(row)}

    assert answers == dict.fromkeys(states_of(row), allows(row)), row.unmet()


# What an action is on. A gig sheet has no state.
Thing = Literal["gig_sheet", "piece", "wanted", "deal"]

THING: dict[Action, Thing] = {
    Action.READ_GIG_SHEET: "gig_sheet",
    Action.EDIT_GIG_SHEET: "gig_sheet",
    Action.EDIT_PIECE: "gig_sheet",
    Action.SAY_ACCEPTS_SHARED_OR_BRINGS_OWN: "gig_sheet",
    Action.COPY_GIG_SHEET: "gig_sheet",
    Action.SET_WHO_PROVIDES: "piece",
    Action.PUBLISH_WANTED: "piece",
    Action.READ_WANTED: "wanted",
    Action.EDIT_WANTED_PIECE: "wanted",
    Action.EDIT_WANTED_DEADLINE: "wanted",
    Action.CLOSE_WANTED: "wanted",
    Action.REPLY: "wanted",
    Action.READ_REPLIES: "wanted",
    Action.CHOOSE_REPLY: "wanted",
    Action.WITHDRAW_CHOICE: "wanted",
    Action.READ_DEAL: "deal",
    Action.ACCEPT_DEAL: "deal",
    Action.DECLINE_DEAL: "deal",
    Action.SET_FINAL_TIMES: "deal",
    Action.RECONFIRM: "deal",
    Action.CANCEL_DEAL: "deal",
    Action.MARK_OUTCOME: "deal",
}

WANTED_STATES = [
    State.OPEN,
    State.REPLIED,
    State.CHOSEN,
    State.EXPIRED,
    State.CLOSED,
]
# A deal that is not closed: its other party is still a replier.
NOT_CLOSED = [
    State.CHOSEN,
    State.CHOICE_WITHDRAWN,
    State.DECLINED,
    State.EXPIRED,
]
# The states of each thing, as the header lists them. The rows of a gig sheet
# are asked in the ones of a piece.
STATES: dict[Thing, list[State]] = {
    "gig_sheet": [State.NO_WANTED, *WANTED_STATES],
    "piece": [State.NO_WANTED, *WANTED_STATES],
    "wanted": WANTED_STATES,
    "deal": [
        *NOT_CLOSED,
        State.CLOSED,
        State.TIMES_SET,
        State.RECONFIRMED,
        State.GIG_DAY,
        State.AFTER_GIG,
        State.OUTCOME_MARKED,
        State.CANCELLED,
    ],
}


def test_the_domain_allows_nothing_the_matrix_does_not() -> None:
    in_the_matrix = {
        (Who(row["who"]), Action(row["action"]), state)
        for row in MATRIX
        if allows(row)
        for state in states_of(row)
    }

    allowed = {
        (who, action, state)
        for who in Who
        for action in Action
        for state in STATES[THING[action]]
        if is_allowed(who, action, state)
    }

    assert allowed - in_the_matrix == set(), (
        "El dominio permite lo que ninguna fila de specs/permissions.csv permite"
    )


def can_be(who: Who, thing: Thing, state: State) -> bool:
    """Whether somebody can be `who` for a thing in `state`: a replier and a
    supplier are defined by the deal."""
    if who == Who.REPLIER:
        if thing == "deal":
            return state in NOT_CLOSED
        return state not in (State.NO_WANTED, State.OPEN)
    if who == Who.SUPPLIER:
        if thing == "deal":
            return state not in NOT_CLOSED
        return state == State.CLOSED
    return True


ORGANIZER = "organizer@example.test"
# The author of the chosen reply: the replier, and then the supplier.
CHOSEN = "supplier@example.test"
NOT_CHOSEN = "other@example.test"
SOMEBODY_ELSE = "somebody@example.test"
NEW = "new@example.test"

# Everything happens within the 30 days a session lasts.
START = datetime(2030, 1, 1, 12, tzinfo=UTC)
DEADLINE = datetime(2030, 1, 20, tzinfo=UTC)
GIG_DATE = date(2030, 1, 25)
AFTER_THE_DEADLINE = DEADLINE + timedelta(hours=1)
ON_THE_GIG_DAY = datetime(2030, 1, 25, 12, tzinfo=UTC)
AFTER_THE_GIG = datetime(2030, 1, 26, 12, tzinfo=UTC)
# The end of the last day to reconfirm, the one of the gig.
RECONFIRM_BY = datetime(2030, 1, 26, tzinfo=UTC)


@dataclass(frozen=True)
class Saved:
    """What a scene saved, by what a route takes in its path or in its body."""

    link: str
    piece: int
    band: int
    wanted: int | None = None
    # A reply that was not chosen.
    reply: int | None = None
    deal: int | None = None


Connection = psycopg.Connection[tuple[object, ...]]


def _gig_sheet() -> GigSheetBuilder:
    return (
        GigSheetBuilder().on(GIG_DATE).with_contact("Organizer A").with_band("Band A")
    )


def _wanted() -> WantedBuilder:
    return WantedBuilder().of(_gig_sheet()).with_deadline(DEADLINE)


def _band(connection: Connection, gig_sheet: GigSheet) -> int:
    return PostgresGigSheetRepository(connection).bands_of(gig_sheet.id)[0].id


def without_wanted(_: Connection) -> Saved:
    sheet = _gig_sheet().with_piece("combo").save()
    return Saved(sheet.gig_sheet.link, sheet.pieces[0].id, sheet.bands[0].id)


def with_wanted(connection: Connection, *, replied: bool) -> Saved:
    asked = _wanted()
    if replied:
        asked = asked.replied_by(NOT_CHOSEN)
    saved = asked.save()
    return Saved(
        saved.gig_sheet.link,
        saved.wanted.piece_id,
        _band(connection, saved.gig_sheet),
        saved.wanted.id,
        saved.replies[0].id if replied else None,
    )


def with_deal(
    connection: Connection,
    shape: Callable[[DealBuilder], DealBuilder] = lambda deal: deal,
) -> Saved:
    """A wanted with two replies, and the deal of the one that was chosen."""
    chosen = DealBuilder().of(_wanted().replied_by(NOT_CHOSEN))
    saved = shape(chosen.with_supplier(CHOSEN)).save()
    replies = PostgresWantedRepository(connection).replies_of(saved.wanted.id)
    return Saved(
        saved.gig_sheet.link,
        saved.wanted.piece_id,
        _band(connection, saved.gig_sheet),
        saved.wanted.id,
        next(reply.id for reply in replies if reply.email == NOT_CHOSEN),
        saved.deal.id,
    )


def closed(deal: DealBuilder) -> DealBuilder:
    return deal.accepted_by_both()


def with_times(deal: DealBuilder) -> DealBuilder:
    return closed(deal).to_reconfirm_by(RECONFIRM_BY)


def reconfirmed(deal: DealBuilder) -> DealBuilder:
    return with_times(deal).reconfirmed_at(START)


def then(
    connection: Connection,
    saved: Saved,
    change: Callable[[PostgresDealRepository, PostgresWantedRepository, Saved], None],
) -> Saved:
    """What the builders do not reach, through the repositories as they do."""
    change(
        PostgresDealRepository(connection),
        PostgresWantedRepository(connection),
        saved,
    )
    return saved


def withdraw(
    deals: PostgresDealRepository, _: PostgresWantedRepository, saved: Saved
) -> None:
    assert saved.deal is not None
    deals.withdraw(saved.deal, START)


def decline(
    deals: PostgresDealRepository, _: PostgresWantedRepository, saved: Saved
) -> None:
    assert saved.deal is not None
    deals.decline(saved.deal, START)


def close(
    deals: PostgresDealRepository, wanted: PostgresWantedRepository, saved: Saved
) -> None:
    """Closing a wanted withdraws its choice."""
    assert saved.wanted is not None
    if saved.deal is not None:
        deals.withdraw(saved.deal, START)
    wanted.close(saved.wanted, START)


def cancel(
    deals: PostgresDealRepository, _: PostgresWantedRepository, saved: Saved
) -> None:
    assert saved.deal is not None
    deals.cancel(saved.deal, START)


def mark_outcome(
    deals: PostgresDealRepository, _: PostgresWantedRepository, saved: Saved
) -> None:
    assert saved.deal is not None
    deals.mark_outcome_as_organizer(
        saved.deal, Marking(Outcome.FULFILLED), AFTER_THE_GIG
    )
    deals.mark_outcome_as_supplier(
        saved.deal, Marking(Outcome.FULFILLED), AFTER_THE_GIG
    )


@dataclass(frozen=True)
class Scene:
    # What a failure calls it.
    name: str
    save: Callable[[Connection], Saved]
    # The state of each thing it has. One whose deal has gone past `closed`
    # is a scene of its deal only.
    piece: State | None = None
    wanted: State | None = None
    deal: State | None = None
    # What the author of its chosen reply is, if it has one.
    chosen: Who | None = None
    at: datetime = START

    def is_in(self, thing: Thing, state: State) -> bool:
        states: dict[Thing, State | None] = {
            "gig_sheet": self.piece,
            "piece": self.piece,
            "wanted": self.wanted,
            "deal": self.deal,
        }
        return states[thing] == state

    def has(self, who: Who) -> bool:
        return who not in (Who.REPLIER, Who.SUPPLIER) or who == self.chosen


SCENES = [
    Scene(
        "una pieza sin «se busca»",
        without_wanted,
        piece=State.NO_WANTED,
    ),
    Scene(
        "un «se busca» sin respuestas",
        lambda connection: with_wanted(connection, replied=False),
        piece=State.OPEN,
        wanted=State.OPEN,
    ),
    Scene(
        "un «se busca» con una respuesta",
        lambda connection: with_wanted(connection, replied=True),
        piece=State.REPLIED,
        wanted=State.REPLIED,
    ),
    Scene(
        "una respuesta elegida",
        lambda connection: with_deal(connection),
        piece=State.CHOSEN,
        wanted=State.CHOSEN,
        deal=State.CHOSEN,
        chosen=Who.REPLIER,
    ),
    Scene(
        "una elección retirada",
        lambda connection: then(connection, with_deal(connection), withdraw),
        piece=State.REPLIED,
        wanted=State.REPLIED,
        deal=State.CHOICE_WITHDRAWN,
        chosen=Who.REPLIER,
    ),
    Scene(
        "un elegido que dijo que no puede",
        lambda connection: then(connection, with_deal(connection), decline),
        piece=State.REPLIED,
        wanted=State.REPLIED,
        deal=State.DECLINED,
        chosen=Who.REPLIER,
    ),
    Scene(
        "un «se busca» vencido sin elegir",
        lambda connection: with_wanted(connection, replied=True),
        piece=State.EXPIRED,
        wanted=State.EXPIRED,
        at=AFTER_THE_DEADLINE,
    ),
    Scene(
        "un «se busca» vencido con una respuesta elegida",
        lambda connection: with_deal(connection),
        piece=State.EXPIRED,
        wanted=State.EXPIRED,
        deal=State.EXPIRED,
        chosen=Who.REPLIER,
        at=AFTER_THE_DEADLINE,
    ),
    Scene(
        "un «se busca» cerrado por quien organiza",
        lambda connection: then(connection, with_deal(connection), close),
        piece=State.CLOSED,
        wanted=State.CLOSED,
        deal=State.CHOICE_WITHDRAWN,
        chosen=Who.REPLIER,
    ),
    Scene(
        "un trato cerrado",
        lambda connection: with_deal(connection, closed),
        piece=State.CLOSED,
        wanted=State.CLOSED,
        deal=State.CLOSED,
        chosen=Who.SUPPLIER,
    ),
    Scene(
        "un trato con horarios sin reconfirmar",
        lambda connection: with_deal(connection, with_times),
        deal=State.TIMES_SET,
        chosen=Who.SUPPLIER,
    ),
    Scene(
        "un trato reconfirmado",
        lambda connection: with_deal(connection, reconfirmed),
        deal=State.RECONFIRMED,
        chosen=Who.SUPPLIER,
    ),
    Scene(
        "un trato el día del concierto",
        lambda connection: with_deal(connection, closed),
        deal=State.GIG_DAY,
        chosen=Who.SUPPLIER,
        at=ON_THE_GIG_DAY,
    ),
    Scene(
        "un trato el día después del concierto",
        lambda connection: with_deal(connection, closed),
        deal=State.AFTER_GIG,
        chosen=Who.SUPPLIER,
        at=AFTER_THE_GIG,
    ),
    Scene(
        "un trato con el resultado marcado",
        lambda connection: then(
            connection, with_deal(connection, closed), mark_outcome
        ),
        deal=State.OUTCOME_MARKED,
        chosen=Who.SUPPLIER,
        at=AFTER_THE_GIG,
    ),
    Scene(
        "un trato cancelado",
        lambda connection: then(connection, with_deal(connection, closed), cancel),
        deal=State.CANCELLED,
        chosen=Who.SUPPLIER,
    ),
]


def states_over_http(row: Row) -> list[State]:
    """The states a row is asked over HTTP in: the ones of its thing."""
    states = STATES[THING[Action(row["action"])]]
    return states if row["state"] == "any" else [State(row["state"])]


def scenes_of(row: Row, state: State) -> list[Scene]:
    """The scenes that have the who of the row and its thing in `state`."""
    who, thing = Who(row["who"]), THING[Action(row["action"])]
    return [scene for scene in SCENES if scene.is_in(thing, state) and scene.has(who)]


def test_only_who_cannot_be_is_left_unasked_over_http() -> None:
    wrong = [
        f"{row} en {state}"
        for row in MATRIX
        for state in states_over_http(row)
        if bool(scenes_of(row, state))
        != can_be(Who(row["who"]), THING[Action(row["action"])], state)
    ]

    assert wrong == [], (
        "Filas de specs/permissions.csv que se quedan sin preguntar por HTTP,"
        " o que se preguntan a quien no puede existir"
    )


Body = dict[str, object]


def no_body(_: Saved, __: datetime) -> Body | None:
    return None


def with_deadline(_: Saved, now: datetime) -> Body:
    return {"deadline": (now + timedelta(days=1)).isoformat()}


TIMES: Body = {"delivery_time": "17:00:00", "pickup_time": "00:30:00"}

# The route of each action, as the header lists them, and the least each one
# takes in its body to answer 2xx.
Route = tuple[str, str, Callable[[Saved, datetime], Body | None]]
ROUTES: dict[Action, list[Route]]
ROUTES = {
    Action.READ_GIG_SHEET: [("GET", "/gig-sheets/{link}", no_body)],
    Action.EDIT_GIG_SHEET: [
        ("PATCH", "/gig-sheets/{link}", lambda _, __: {"gig_date": str(GIG_DATE)})
    ],
    Action.EDIT_PIECE: [
        ("POST", "/gig-sheets/{link}/pieces", lambda _, __: {"name": "bass amp"}),
        (
            "PATCH",
            "/gig-sheets/{link}/pieces/{piece}",
            lambda _, __: {"name": "bass amp"},
        ),
    ],
    Action.SET_WHO_PROVIDES: [
        (
            "PUT",
            "/gig-sheets/{link}/pieces/{piece}/provider",
            lambda _, __: {"provided_by": "venue"},
        )
    ],
    Action.SAY_ACCEPTS_SHARED_OR_BRINGS_OWN: [
        (
            "PUT",
            "/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
            lambda _, __: {
                "decision": "accepts_shared",
                "declared_by": "Member A",
                "declared_role": "bass",
            },
        )
    ],
    Action.COPY_GIG_SHEET: [
        ("POST", "/gig-sheets/{link}/copies", lambda _, __: {"gig_date": "2030-03-01"})
    ],
    Action.PUBLISH_WANTED: [
        (
            "POST",
            "/gig-sheets/{link}/pieces/{piece}/wanted",
            lambda saved, now: {
                **with_deadline(saved, now),
                "plan_b": {"provided_by": "venue"},
            },
        )
    ],
    Action.EDIT_WANTED_PIECE: [
        ("PATCH", "/gig-sheets/{link}/wanted/{wanted}", lambda _, __: {"name": "amp"})
    ],
    Action.EDIT_WANTED_DEADLINE: [
        ("PUT", "/gig-sheets/{link}/wanted/{wanted}/deadline", with_deadline)
    ],
    Action.CLOSE_WANTED: [
        ("POST", "/gig-sheets/{link}/wanted/{wanted}/closure", no_body)
    ],
    Action.READ_REPLIES: [
        ("GET", "/gig-sheets/{link}/wanted/{wanted}/replies", no_body)
    ],
    Action.CHOOSE_REPLY: [
        (
            "PUT",
            "/gig-sheets/{link}/wanted/{wanted}/choice",
            lambda saved, _: {"reply": saved.reply or NO_REPLY},
        )
    ],
    Action.WITHDRAW_CHOICE: [
        ("DELETE", "/gig-sheets/{link}/wanted/{wanted}/choice", no_body)
    ],
    Action.READ_WANTED: [("GET", "/wanted/{wanted}", no_body)],
    Action.REPLY: [
        (
            "POST",
            "/wanted/{wanted}/replies",
            lambda _, __: {
                "email": NEW,
                "piece": "combo",
                "specs": "As asked",
                "price": "40.00",
            },
        )
    ],
    Action.READ_DEAL: [("GET", "/deals/{deal}", no_body)],
    Action.ACCEPT_DEAL: [
        (
            "POST",
            "/deals/{deal}/acceptance",
            lambda _, __: {"name": "Supplier A", "phone": "600 000 000"},
        )
    ],
    Action.DECLINE_DEAL: [("POST", "/deals/{deal}/decline", no_body)],
    Action.SET_FINAL_TIMES: [
        (
            "PUT",
            "/deals/{deal}/times",
            lambda _, __: {**TIMES, "reconfirm_until": str(GIG_DATE)},
        )
    ],
    Action.RECONFIRM: [("POST", "/deals/{deal}/reconfirmation", lambda _, __: TIMES)],
    Action.CANCEL_DEAL: [("POST", "/deals/{deal}/cancellation", no_body)],
    Action.MARK_OUTCOME: [
        ("POST", "/deals/{deal}/outcome", lambda _, __: {"outcome": "fulfilled"})
    ],
}

# Whose session each who asks with, and who has the link of the gig sheet.
SESSION = {
    Who.ORGANIZER: ORGANIZER,
    Who.SHEET_LINK: None,
    Who.REPLIER: CHOSEN,
    Who.SUPPLIER: CHOSEN,
    Who.ANYONE: SOMEBODY_ELSE,
}
WITH_THE_LINK = (Who.ORGANIZER, Who.SHEET_LINK)

REFUSED = (401, 403, 404)
# The id of no reply, for a wanted that has none.
NO_REPLY = 0


def kept(connection: Connection, outbox: Outbox) -> tuple[dict[str, list[str]], int]:
    """Every row of every table but the one of the sessions, and how many
    emails were sent."""
    tables = [
        str(name)
        for (name,) in connection.execute(
            "select tablename from pg_tables where schemaname = 'public'"
            " and tablename not in ('alembic_version', 'session')"
            " order by tablename"
        )
    ]
    saved = {
        table: [
            str(text)
            for (text,) in connection.execute(
                sql.SQL("select each::text from {} each order by 1").format(
                    sql.Identifier(table)
                )
            )
        ]
        for table in tables
    }
    addresses = (ORGANIZER, CHOSEN, NOT_CHOSEN, SOMEBODY_ELSE, NEW)
    return saved, sum(len(outbox.sent_to(address)) for address in addresses)


def ask(
    client: TestClient,
    row: Row,
    scene: Scene,
    route: Route,
    connection: Connection,
    outbox: Outbox,
) -> None:
    """Asks the route in the scene, as the who of the row, and fails unless it
    answers what the row says."""
    method, path, body = route
    saved = scene.save(connection)
    link = saved.link if Who(row["who"]) in WITH_THE_LINK else new_token()
    before = None if allows(row) else kept(connection, outbox)

    response = client.request(
        method,
        path.format(
            link=link,
            piece=saved.piece,
            band=saved.band,
            wanted=saved.wanted,
            deal=saved.deal,
        ),
        json=body(saved, scene.at),
    )

    unmet = f"{row.unmet()} Con {scene.name}, {method} {path}"
    if before is None:
        assert 200 <= response.status_code < 300, unmet
    else:
        assert response.status_code in REFUSED, unmet
        assert isinstance(response.json()["code"], str), unmet
        assert kept(connection, outbox) == before, unmet


@pytest.mark.parametrize("row", MATRIX, ids=str)
def test_row_over_http(
    row: Row, client: TestClient, clock: FixedClock, outbox: Outbox, database_url: str
) -> None:
    session = SESSION[Who(row["who"])]
    clock.set(START)
    if session is not None:
        sign_in(client, outbox, session)

    with psycopg.connect(database_url, autocommit=True) as connection:
        for state in states_over_http(row):
            for scene in scenes_of(row, state):
                for route in ROUTES[Action(row["action"])]:
                    clock.set(scene.at)
                    ask(client, row, scene, route, connection, outbox)
