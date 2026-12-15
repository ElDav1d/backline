"""Runs the mutants of the domain and fails if one survives that is not
accepted.

uv run python -m tools.mutants permissions
uv run python -m tools.mutants domain [--report <file>]

`permissions` runs those of the permissions module, which a pull request
that touches it must kill. `domain` runs those of the whole domain, every
night on main. A mutant that is not killed is alive, and is new unless
`accepted_mutants.toml` accepts it with its why. An accepted one that is no
longer alive fails too: it would hide a new one with the same mutation. Two
identical mutants are two: the list accepts as many as it has entries.

The mutants run one after another: every test of a mutant uses the same
database, and two at once would kill each other's mutants. They run with the
machine in UTC, as in the CI, so that a mutant does not live only on a
machine whose time zone matches the one of the tests.

`--report` writes the new and the stale ones to a JSON file, a list of
Markdown blocks, for the night to open a ticket with them.
"""

import json
import os
import shutil
import subprocess
import sys
import tomllib
from collections import Counter
from collections.abc import Iterable
from dataclasses import dataclass
from pathlib import Path

API = Path(__file__).resolve().parent.parent
ACCEPTED = API / "accepted_mutants.toml"
# Where mutmut writes the mutated copy: `mutants_dir` in pyproject.toml.
MUTANTS = API.parent.parent / ".mutants"

# The functions each scope mutates, as a prefix of their name.
SCOPES = {
    "permissions": "app.domain.permissions.",
    "domain": "app.domain.",
}
# What mutmut says of a mutant that a test, or the types, did kill.
KILLED = {"killed", "timeout", "caught by type check"}


@dataclass(frozen=True)
class Mutation:
    # The function it changes, as `app.domain.refusal.Refused.__init__`.
    function: str
    # The lines it changes, before and after, without their indentation.
    original: str
    mutant: str


def function_of(name: str) -> str:
    """The function of a mutant from its mutmut name:
    `app.domain.deal.x_deal_state__mutmut_4` is `app.domain.deal.deal_state`,
    and `app.domain.refusal.xǁRefusedǁ__init____mutmut_1` is
    `app.domain.refusal.Refused.__init__`."""
    module, _, mangled = name.rpartition("__mutmut_")[0].rpartition(".")
    if mangled.startswith("xǁ"):
        mangled = mangled.removeprefix("xǁ").replace("ǁ", ".")
    else:
        mangled = mangled.removeprefix("x_")
    return f"{module}.{mangled}"


def mutation_of(name: str, diff: str) -> Mutation:
    """What a mutant changes, from what `mutmut show` prints of it."""
    lines = diff.splitlines()
    changed = [line for line in lines if not line.startswith(("---", "+++"))]
    return Mutation(
        function=function_of(name),
        original="\n".join(
            line[1:].strip() for line in changed if line.startswith("-")
        ),
        mutant="\n".join(line[1:].strip() for line in changed if line.startswith("+")),
    )


def statuses(listing: str) -> dict[str, str]:
    """The status of each mutant, from `mutmut results --all true`."""
    found: dict[str, str] = {}
    for line in listing.splitlines():
        name, separator, status = line.strip().rpartition(": ")
        if separator:
            found[name] = status
    return found


def accepted(text: str) -> list[tuple[Mutation, str]]:
    """Each accepted mutant of `accepted_mutants.toml`, and why, one for each
    entry even if another is identical."""
    return [
        (Mutation(entry["function"], entry["original"], entry["mutant"]), entry["why"])
        for entry in tomllib.loads(text).get("mutant", [])
    ]


def judge(
    alive: Iterable[Mutation], accepted: Iterable[Mutation], scope: str
) -> tuple[list[Mutation], list[Mutation]]:
    """The alive ones that are not accepted, and the accepted ones of the
    scope that are no longer alive. Identical mutants count one by one."""
    living, taken = Counter(alive), Counter(accepted)
    new = sorted((living - taken).elements(), key=str)
    stale = sorted(
        (
            m
            for m in (taken - living).elements()
            if m.function.startswith(SCOPES[scope])
        ),
        key=str,
    )
    return new, stale


def block(mutation: Mutation) -> str:
    original = "\n".join(f"- {line}" for line in mutation.original.splitlines())
    mutant = "\n".join(f"+ {line}" for line in mutation.mutant.splitlines())
    return f"`{mutation.function}`\n\n```diff\n{original}\n{mutant}\n```"


def mutmut(*args: str) -> str:
    finished = subprocess.run(
        [sys.executable, "-m", "mutmut", *args],
        cwd=API,
        env={**os.environ, "TZ": "UTC"},
        capture_output=True,
        text=True,
        check=False,
    )
    if finished.returncode != 0:
        print(finished.stdout, finished.stderr, sep="\n")
        sys.exit(f"mutmut {args[0]} ha fallado.")
    return finished.stdout


def run(scope: str) -> list[Mutation]:
    """Runs the mutants of `scope` from scratch, and answers the alive ones."""
    shutil.rmtree(MUTANTS, ignore_errors=True)
    prefix = SCOPES[scope]
    mutmut("run", "--max-children", "1", f"{prefix}*")
    return [
        mutation_of(name, mutmut("show", name))
        for name, status in statuses(mutmut("results", "--all", "true")).items()
        if name.startswith(prefix) and status not in KILLED
    ]


def main(arguments: list[str]) -> int:
    scope, *rest = arguments
    report = Path(rest[1]) if rest[:1] == ["--report"] else None
    taken = [mutation for mutation, _ in accepted(ACCEPTED.read_text())]
    new, stale = judge(run(scope), taken, scope)
    for mutation in new:
        print(f"Sobrevive un mutante nuevo:\n\n{block(mutation)}\n")
    for mutation in stale:
        print(
            "Este mutante está aceptado y ya no sobrevive. Quítalo de"
            f" `accepted_mutants.toml`:\n\n{block(mutation)}\n"
        )
    if report is not None:
        report.write_text(
            json.dumps(
                [f"Sobrevive:\n\n{block(m)}" for m in new]
                + [f"Aceptado y ya no sobrevive:\n\n{block(m)}" for m in stale],
                ensure_ascii=False,
            )
        )
    if new or stale:
        return 1
    print(f"Ningún mutante nuevo en {SCOPES[scope].rstrip('.')}.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
