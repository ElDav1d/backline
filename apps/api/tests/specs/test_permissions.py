"""The runner of the permissions matrix, `specs/permissions.csv`. Who and what
are the ones its rows name: whoever appears in a row needs a row for every
action that appears in another.

This header fixes the door through which the runner will ask the code. Ticket
#55 builds it as written, without touching this file. Ticket #116 connects each
row to it.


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
    times_set         With final times, not reconfirmed, up to the day of
                      the gig included: also on that day, when a time changes
                      after the reconfirmation.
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
asks a route under `{link}` with a link that is none: it answers 404.
"""

from tests.specs.tables import Row, rows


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
