"""Rejects a comment that turns a rule off without saying why.

uv run python -m tools.lint_comments

A `# noqa` or a `# type: ignore` names the rule it turns off, which ruff checks,
and says why in a comment of its own behind it:

    import fastapi  # noqa: F401  # the probe needs it loaded
"""

import io
import re
import sys
import tokenize
from pathlib import Path

API = Path(__file__).resolve().parent.parent

# The runner of the specifications is written by David, not by an agent.
SKIPPED = ("tests/specs/",)

DIRECTIVE = re.compile(r"#\s*(noqa|type:\s*ignore)\b(?P<after>.*)", re.IGNORECASE)
WHY = re.compile(r"#\s*\S")


def offences(path: str, source: str) -> list[str]:
    """What is wrong in the file at `path`, relative to the API's folder."""
    found: list[str] = []
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if token.type != tokenize.COMMENT:
            continue
        directive = DIRECTIVE.search(token.string)
        if directive and not WHY.search(directive["after"]):
            found.append(
                f"{path}:{token.start[0]}: `# {directive[1]}` sin motivo: escribe"
                " por qué en un comentario detrás, como"
                " `# noqa: F401  # <por qué>`. docs/agents/server.md, «Saltarse una regla»."
            )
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
