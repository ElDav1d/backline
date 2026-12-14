"""Rejects asking the system for the time outside the clock's adapter, and
`now()` in a query or a migration.

uv run python -m tools.system_time

The clock is a port: the time comes from it, and enters every query as a
parameter. docs/agents/testing/server/patterns/dates.md.
"""

import ast
import re
import sys
from pathlib import Path

API = Path(__file__).resolve().parent.parent

# The runner of the specifications is written by David, not by an agent.
SKIPPED = ("tests/specs/",)
CLOCK = "app/adapters/clock.py"
# Where the SQL is: the queries of the app and the migrations.
SQL = ("app/", "migrations/")
GUIDE = "docs/agents/testing/server/patterns/dates.md"

# `datetime.now()`, `date.today()`, `time.time()` and their kin.
ASKS = {
    "datetime": {"now", "utcnow", "today"},
    "date": {"today"},
    "time": {"time", "time_ns"},
}
# `now()` and the other ways PostgreSQL has of saying it.
SQL_NOW = re.compile(
    r"\b(?:now|clock_timestamp|statement_timestamp|transaction_timestamp"
    r"|timeofday)\s*\(|\b(?:current_timestamp|current_date|current_time"
    r"|localtimestamp|localtime)\b",
    re.IGNORECASE,
)


def receiver(node: ast.expr) -> str | None:
    """`datetime` in `datetime.now` and in `datetime.datetime.now`."""
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        return node.attr
    return None


def asks_the_system(path: str, tree: ast.AST) -> list[str]:
    found: list[tuple[int, str]] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Attribute):
            asks = ASKS.get(receiver(node.value) or "", set())
            if node.attr in asks:
                found.append((node.lineno, f"{receiver(node.value)}.{node.attr}"))
        elif isinstance(node, ast.ImportFrom) and node.module in ASKS:
            found += [
                (node.lineno, f"{node.module}.{alias.name}")
                for alias in node.names
                if alias.name in ASKS[node.module]
            ]
    return [
        f"{path}:{line}: `{asked}` pide la hora al sistema. La hora la da el"
        f" reloj, que es un puerto: solo {CLOCK} se la pide al sistema. {GUIDE}."
        for line, asked in sorted(set(found))
    ]


def docstrings(tree: ast.AST) -> set[int]:
    """The nodes that are a docstring, by their id."""
    holders = (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)
    return {
        id(node.body[0].value)
        for node in ast.walk(tree)
        if isinstance(node, holders)
        and node.body
        and isinstance(node.body[0], ast.Expr)
        and isinstance(node.body[0].value, ast.Constant)
    }


def now_in_sql(path: str, tree: ast.AST) -> list[str]:
    skipped = docstrings(tree)
    return [
        f"{path}:{node.lineno}: `{match.group(0)}` en el SQL. La hora entra en"
        f" cada consulta como parámetro, y ningún valor por defecto la pide."
        f" {GUIDE}."
        for node in ast.walk(tree)
        if isinstance(node, ast.Constant)
        and isinstance(node.value, str)
        and id(node) not in skipped
        for match in SQL_NOW.finditer(node.value)
    ]


def offences(path: str, source: str) -> list[str]:
    """What is wrong in the file at `path`, relative to the API's folder."""
    tree = ast.parse(source)
    found = [] if path == CLOCK else asks_the_system(path, tree)
    if path.startswith(SQL):
        found += now_in_sql(path, tree)
    return found


def main() -> None:
    found: list[str] = []
    for folder in ("app", "migrations", "tests", "tools"):
        for file in sorted((API / folder).rglob("*.py")):
            path = file.relative_to(API).as_posix()
            if not path.startswith(SKIPPED):
                found.extend(offences(path, file.read_text()))
    if found:
        sys.exit("\n".join(found))


if __name__ == "__main__":
    main()
