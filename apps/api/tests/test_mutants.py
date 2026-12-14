"""The mutants that survive, judged by `tools.mutants`."""

from tools.mutants import (
    ACCEPTED,
    Mutation,
    accepted,
    function_of,
    judge,
    mutation_of,
    statuses,
)

DIFF = """--- app/domain/deal.py
+++ app/domain/deal.py
@@ -16,7 +16,7 @@
     if not deal.closed:
-        return State.EXPIRED if now >= deadline else State.CHOSEN
+        return State.EXPIRED if now > deadline else State.CHOSEN
     if deal.cancelled_at is not None:"""

EXPIRED = Mutation(
    function="app.domain.deal.deal_state",
    original="return State.EXPIRED if now >= deadline else State.CHOSEN",
    mutant="return State.EXPIRED if now > deadline else State.CHOSEN",
)
MARKED = Mutation(
    function="app.domain.permissions.may",
    original="return any(is_allowed(who, action, state_for(who)) for who in whos)",
    mutant="return any(is_allowed(who, action, state_for(None)) for who in whos)",
)


def test_names_the_function_a_mutant_changes() -> None:
    assert function_of("app.domain.deal.x_deal_state__mutmut_4") == (
        "app.domain.deal.deal_state"
    )


def test_names_the_method_a_mutant_changes() -> None:
    assert function_of("app.domain.refusal.xǁRefusedǁ__init____mutmut_1") == (
        "app.domain.refusal.Refused.__init__"
    )


def test_keeps_of_a_mutant_only_the_lines_it_changes() -> None:
    assert mutation_of("app.domain.deal.x_deal_state__mutmut_4", DIFF) == EXPIRED


def test_reads_the_status_of_each_mutant() -> None:
    listing = (
        "    app.domain.deal.x_deal_state__mutmut_4: killed\n"
        "    app.domain.permissions.x_may__mutmut_8: survived\n"
        "    app.domain.wanted.x_wanted_state__mutmut_1: no tests\n"
    )

    assert statuses(listing) == {
        "app.domain.deal.x_deal_state__mutmut_4": "killed",
        "app.domain.permissions.x_may__mutmut_8": "survived",
        "app.domain.wanted.x_wanted_state__mutmut_1": "no tests",
    }


def test_a_mutant_that_lives_and_is_not_accepted_is_new() -> None:
    new, stale = judge({EXPIRED, MARKED}, {MARKED}, "domain")

    assert (new, stale) == ([EXPIRED], [])


def test_an_accepted_mutant_that_no_longer_lives_is_stale() -> None:
    new, stale = judge(set(), {MARKED}, "permissions")

    assert (new, stale) == ([], [MARKED])


def test_an_accepted_mutant_of_another_scope_is_not_stale() -> None:
    new, stale = judge(set(), {EXPIRED}, "permissions")

    assert (new, stale) == ([], [])


def test_every_accepted_mutant_says_why() -> None:
    whys = accepted(ACCEPTED.read_text()).values()

    assert all(why.strip() for why in whys)
