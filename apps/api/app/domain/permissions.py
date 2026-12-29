"""Who may do what. It keeps the permissions matrix, `specs/permissions.csv`,
which David approved row by row: every row with `yes` is here, and nothing
else is allowed.

Every operation of the API asks this module, and no other piece of code
decides a permission.
"""

from collections.abc import Callable, Iterable
from enum import StrEnum

from app.domain.refusal import Refused


class Who(StrEnum):
    """Who asks, relative to the thing the action is on."""

    # Identified. The one who created the gig sheet.
    ORGANIZER = "organizer"
    # Asks through the link of the gig sheet, and is not its organizer.
    SHEET_LINK = "sheet_link"
    # Identified as the author of the chosen reply, while its deal is not
    # closed.
    REPLIER = "replier"
    # Identified as the other party of the deal, once it is closed.
    SUPPLIER = "supplier"
    # None of the above.
    ANYONE = "anyone"


class Action(StrEnum):
    READ_GIG_SHEET = "read_gig_sheet"
    EDIT_GIG_SHEET = "edit_gig_sheet"
    EDIT_PIECE = "edit_piece"
    SET_WHO_PROVIDES = "set_who_provides"
    SAY_ACCEPTS_SHARED_OR_BRINGS_OWN = "say_accepts_shared_or_brings_own"
    COPY_GIG_SHEET = "copy_gig_sheet"
    PUBLISH_WANTED = "publish_wanted"
    READ_WANTED = "read_wanted"
    EDIT_WANTED_PIECE = "edit_wanted_piece"
    EDIT_WANTED_DEADLINE = "edit_wanted_deadline"
    CLOSE_WANTED = "close_wanted"
    REPLY = "reply"
    READ_REPLIES = "read_replies"
    CHOOSE_REPLY = "choose_reply"
    WITHDRAW_CHOICE = "withdraw_choice"
    READ_DEAL = "read_deal"
    ACCEPT_DEAL = "accept_deal"
    DECLINE_DEAL = "decline_deal"
    SET_FINAL_TIMES = "set_final_times"
    RECONFIRM = "reconfirm"
    CANCEL_DEAL = "cancel_deal"
    MARK_OUTCOME = "mark_outcome"


class State(StrEnum):
    """The state of a wanted, for the actions on it and on its replies, or of
    a deal. `wanted_state` and `deal_state` work it out. Of a piece, for
    `set_who_provides` and `publish_wanted`, it is that of its latest wanted,
    or `no_wanted`."""

    # Only of a piece: it has no wanted.
    NO_WANTED = "no_wanted"
    # Of a wanted, and some of a deal too.
    OPEN = "open"
    REPLIED = "replied"
    CHOSEN = "chosen"
    EXPIRED = "expired"
    CLOSED = "closed"
    # Only of a deal.
    CHOICE_WITHDRAWN = "choice_withdrawn"
    DECLINED = "declined"
    TIMES_SET = "times_set"
    RECONFIRMED = "reconfirmed"
    GIG_DAY = "gig_day"
    AFTER_GIG = "after_gig"
    OUTCOME_MARKED = "outcome_marked"
    CANCELLED = "cancelled"


# The actions on each thing. Each answer of the API carries those of its thing
# that whoever asks may do.
GIG_SHEET_ACTIONS = (
    Action.READ_GIG_SHEET,
    Action.EDIT_GIG_SHEET,
    Action.EDIT_PIECE,
    Action.SAY_ACCEPTS_SHARED_OR_BRINGS_OWN,
    Action.COPY_GIG_SHEET,
)
# The ones on a piece, which go by the state of its wanted.
PIECE_ACTIONS = (
    Action.SET_WHO_PROVIDES,
    Action.PUBLISH_WANTED,
)
WANTED_ACTIONS = (
    Action.READ_WANTED,
    Action.EDIT_WANTED_PIECE,
    Action.EDIT_WANTED_DEADLINE,
    Action.CLOSE_WANTED,
    Action.REPLY,
    Action.READ_REPLIES,
    Action.CHOOSE_REPLY,
    Action.WITHDRAW_CHOICE,
)
DEAL_ACTIONS = (
    Action.READ_DEAL,
    Action.ACCEPT_DEAL,
    Action.DECLINE_DEAL,
    Action.SET_FINAL_TIMES,
    Action.RECONFIRM,
    Action.CANCEL_DEAL,
    Action.MARK_OUTCOME,
)

EVERY_STATE = frozenset(State)
# While a wanted admits replies.
ADMITS_REPLIES = frozenset({State.OPEN, State.REPLIED, State.CHOSEN})
# With replies, while it admits more: the chosen replier is the author of one.
ADMITS_MORE_REPLIES = frozenset({State.REPLIED, State.CHOSEN})
# A piece whose wanted does not admit replies, or that has none.
NOT_ASKING = frozenset({State.NO_WANTED, State.EXPIRED, State.CLOSED})
# Every state of a piece: that of its latest wanted, or none.
OF_A_PIECE = ADMITS_REPLIES | NOT_ASKING
# A closed deal, not cancelled, until the gig is over.
UNTIL_THE_GIG = frozenset(
    {State.CLOSED, State.TIMES_SET, State.RECONFIRMED, State.GIG_DAY}
)

# The rows of the matrix with `yes`: for each action, who may do it and in
# which states. A row with `any` is every state.
ALLOWED: dict[Action, dict[Who, frozenset[State]]] = {
    Action.READ_GIG_SHEET: {
        Who.ORGANIZER: EVERY_STATE,
        Who.SHEET_LINK: EVERY_STATE,
    },
    Action.EDIT_GIG_SHEET: {
        Who.ORGANIZER: EVERY_STATE,
    },
    Action.EDIT_PIECE: {
        Who.ORGANIZER: EVERY_STATE,
        Who.SHEET_LINK: EVERY_STATE,
    },
    Action.SET_WHO_PROVIDES: {
        Who.ORGANIZER: OF_A_PIECE,
        Who.SHEET_LINK: NOT_ASKING,
    },
    Action.SAY_ACCEPTS_SHARED_OR_BRINGS_OWN: {
        Who.ORGANIZER: EVERY_STATE,
        Who.SHEET_LINK: EVERY_STATE,
    },
    Action.COPY_GIG_SHEET: {
        Who.ORGANIZER: EVERY_STATE,
    },
    Action.PUBLISH_WANTED: {
        Who.ORGANIZER: NOT_ASKING,
    },
    Action.READ_WANTED: {
        Who.ORGANIZER: EVERY_STATE,
        Who.SHEET_LINK: ADMITS_REPLIES,
        Who.REPLIER: ADMITS_MORE_REPLIES,
        Who.ANYONE: ADMITS_REPLIES,
    },
    Action.EDIT_WANTED_PIECE: {
        Who.ORGANIZER: frozenset({State.OPEN}),
    },
    Action.EDIT_WANTED_DEADLINE: {
        Who.ORGANIZER: ADMITS_REPLIES,
    },
    Action.CLOSE_WANTED: {
        Who.ORGANIZER: ADMITS_REPLIES,
    },
    Action.REPLY: {
        Who.ORGANIZER: ADMITS_REPLIES,
        Who.SHEET_LINK: ADMITS_REPLIES,
        Who.REPLIER: ADMITS_MORE_REPLIES,
        Who.ANYONE: ADMITS_REPLIES,
    },
    Action.READ_REPLIES: {
        Who.ORGANIZER: EVERY_STATE,
        Who.SHEET_LINK: EVERY_STATE,
    },
    Action.CHOOSE_REPLY: {
        Who.ORGANIZER: ADMITS_MORE_REPLIES,
    },
    Action.WITHDRAW_CHOICE: {
        Who.ORGANIZER: frozenset({State.CHOSEN}),
    },
    Action.READ_DEAL: {
        Who.ORGANIZER: EVERY_STATE,
        Who.REPLIER: frozenset({State.CHOSEN}),
        Who.SUPPLIER: EVERY_STATE,
    },
    Action.ACCEPT_DEAL: {
        Who.ORGANIZER: frozenset({State.CHOSEN}),
        Who.REPLIER: frozenset({State.CHOSEN}),
    },
    Action.DECLINE_DEAL: {
        Who.REPLIER: frozenset({State.CHOSEN}),
    },
    Action.SET_FINAL_TIMES: {
        Who.ORGANIZER: UNTIL_THE_GIG,
    },
    Action.RECONFIRM: {
        Who.SUPPLIER: frozenset({State.TIMES_SET}),
    },
    Action.CANCEL_DEAL: {
        Who.ORGANIZER: UNTIL_THE_GIG,
        Who.SUPPLIER: UNTIL_THE_GIG,
    },
    Action.MARK_OUTCOME: {
        Who.ORGANIZER: frozenset({State.AFTER_GIG}),
        Who.SUPPLIER: frozenset({State.AFTER_GIG}),
    },
}


def is_allowed(who: Who, action: Action, state: State) -> bool:
    """Whether `who` may do `action` on a thing in `state`. Whatever the
    matrix does not allow is `False`."""
    return state in ALLOWED[action].get(who, frozenset())


def who_asks(
    *,
    email: str | None,
    organizer: str,
    through_link: bool = False,
    reply_author: str | None = None,
    deal_closed: bool = False,
) -> frozenset[Who]:
    """Everyone that whoever asks is, relative to a thing.

    `email` is the identity of whoever asks, if they are identified, and
    `organizer` the one of the gig sheet the thing belongs to. `through_link`
    says whether they ask through the link of that gig sheet. `reply_author`
    is the author of the reply of the deal the thing has, if it has one, and
    `deal_closed` whether that deal is closed.
    """
    found: set[Who] = set()
    if email is not None and email == organizer:
        found.add(Who.ORGANIZER)
    elif through_link:
        found.add(Who.SHEET_LINK)
    if email is not None and email == reply_author:
        found.add(Who.SUPPLIER if deal_closed else Who.REPLIER)
    return frozenset(found) or frozenset({Who.ANYONE})


def may(whos: Iterable[Who], action: Action, state_for: Callable[[Who], State]) -> bool:
    """Whether whoever asks may do `action`, being any of `whos`. The state of
    the thing can depend on who asks: a deal is `outcome_marked` only for the
    party that marked it."""
    return any(is_allowed(who, action, state_for(who)) for who in whos)


def may_whatever_the_state(whos: Iterable[Who], action: Action) -> bool:
    """For the actions on a gig sheet, which has no state: whoever asks may do
    the action only if some of `whos` may in every state."""
    return any(all(is_allowed(who, action, state) for state in State) for who in whos)


def allowed_actions(
    whos: Iterable[Who],
    actions: Iterable[Action],
    state_for: Callable[[Who], State],
) -> list[Action]:
    """Those of `actions` that whoever asks may do."""
    whos = list(whos)
    return [action for action in actions if may(whos, action, state_for)]


def allowed_on_gig_sheet(whos: Iterable[Who]) -> list[Action]:
    whos = list(whos)
    return [
        action for action in GIG_SHEET_ACTIONS if may_whatever_the_state(whos, action)
    ]


def check(
    whos: Iterable[Who], action: Action, state_for: Callable[[Who], State]
) -> None:
    """Refuses `action` unless whoever asks may do it."""
    if not may(whos, action, state_for):
        raise Refused("not_allowed")


def allowed_on_piece(whos: Iterable[Who], state: State) -> list[Action]:
    """The actions on a piece whose wanted is in `state` that whoever asks may
    do."""
    return allowed_actions(whos, PIECE_ACTIONS, lambda _: state)


def check_on_gig_sheet(whos: Iterable[Who], action: Action) -> None:
    """Refuses an action on a gig sheet unless whoever asks may do it."""
    if not may_whatever_the_state(whos, action):
        raise Refused("not_allowed")
