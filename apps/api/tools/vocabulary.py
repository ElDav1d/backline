"""Rejects a name in the code that the glossary forbids.

uv run python -m tools.vocabulary

Every term of the glossary has one name in the code, in the section «En el
código» of GLOSSARY.md. Its note lists the synonyms that may not be used. This
checks every name the server declares, and the name of every file and folder.
"""

import ast
import re
import sys
from dataclasses import dataclass
from pathlib import Path

API = Path(__file__).resolve().parent.parent
GLOSSARY = API.parent.parent / "GLOSSARY.md"

# The runner of the specifications is written by David, not by an agent.
SKIPPED = ("tests/specs/",)


@dataclass(frozen=True)
class Synonym:
    # The glossary's term and its one name in the code.
    term: str
    name: str


@dataclass(frozen=True)
class Sense:
    # Where a forbidden word keeps its technical sense, and which one it is.
    where: tuple[str, ...]
    sense: str


HTTP = Sense(
    ("app/adapters/http/", "tests/"), "HTTP, en el adaptador HTTP y en las pruebas"
)
TECHNICAL = {
    "request": HTTP,
    "response": HTTP,
    "contract": Sense(("tools/",), "contrato de la API, en `tools/`"),
}


def synonyms_of(glossary: str) -> dict[str, Synonym]:
    """The words in backticks of every sentence of a note that starts with
    «No» or «Tampoco»."""
    synonyms: dict[str, Synonym] = {}
    section = glossary.split("## En el código\n", 1)[-1].split("\n## ", 1)[0]
    for line in section.splitlines():
        cells = [cell.strip() for cell in line.split("|")]
        if len(cells) < 5:
            continue
        term, code, note = cells[1], cells[2], cells[3]
        name = re.fullmatch(r"`([^`]+)`", code)
        if not name:
            continue
        for sentence in re.split(r"\.\s+", note):
            if re.match(r"(No|Tampoco)\s", sentence):
                for word in re.findall(r"`([^`]+)`", sentence):
                    synonyms[word] = Synonym(term, name.group(1))
    return synonyms


def words_of(name: str) -> list[str]:
    """`gig_sheet`, `GigSheet` and `gig-sheet` are all `gig` and `sheet`."""
    return [
        word.lower()
        for part in re.split(r"[^A-Za-z0-9]+", name)
        for word in re.findall(r"[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+", part)
    ]


def declared_names(tree: ast.AST) -> list[tuple[str, int]]:
    """Every name the code declares, with its line. A name imported as it is
    was declared somewhere else."""
    names: list[tuple[str, int]] = []
    for node in ast.walk(tree):
        match node:
            case ast.ClassDef() | ast.FunctionDef() | ast.AsyncFunctionDef():
                names.append((node.name, node.lineno))
            case ast.arg():
                names.append((node.arg, node.lineno))
            case ast.Name(ctx=ast.Store()):
                names.append((node.id, node.lineno))
            case ast.Attribute(ctx=ast.Store()):
                names.append((node.attr, node.lineno))
            case ast.ExceptHandler(name=str() as name):
                names.append((name, node.lineno))
            case ast.alias(asname=str() as name):
                names.append((name, node.lineno))
            case ast.TypeVar() | ast.ParamSpec() | ast.TypeVarTuple():
                names.append((node.name, node.lineno))
            # The names a `case` captures: `{"a": name}`, `Class(a=name)`,
            # `[*name]` and `{**name}`.
            case ast.MatchAs(name=str() as name) | ast.MatchStar(name=str() as name):
                names.append((name, node.lineno))
            case ast.MatchMapping(rest=str() as name):
                names.append((name, node.lineno))
    return names


def offences(path: str, source: str, synonyms: dict[str, Synonym]) -> list[str]:
    """What is wrong in the file at `path`, relative to the API's folder."""

    def check(name: str, line: int) -> list[str]:
        found: list[str] = []
        for word in words_of(name):
            singulars = (word, word.removesuffix("s"), word.removesuffix("es"))
            forbidden = next((w for w in singulars if w in synonyms), None)
            if forbidden is None:
                continue
            technical = TECHNICAL.get(forbidden)
            if technical and path.startswith(technical.where):
                continue
            synonym = synonyms[forbidden]
            sense = (
                f" Solo vale con su sentido de {technical.sense}." if technical else ""
            )
            found.append(
                f"{path}:{line}: `{name}`: `{forbidden}` es un sinónimo prohibido"
                f" de {synonym.term}, que en el código es `{synonym.name}`."
                f"{sense} GLOSSARY.md, «En el código»."
            )
        return found

    found = [
        offence
        for segment in path.removesuffix(".py").split("/")
        for offence in check(segment, 1)
    ]
    for name, line in declared_names(ast.parse(source)):
        found.extend(check(name, line))
    return found


def main() -> None:
    synonyms = synonyms_of(GLOSSARY.read_text())
    found: list[str] = []
    for folder in ("app", "migrations", "tests", "tools"):
        for file in sorted((API / folder).rglob("*.py")):
            path = file.relative_to(API).as_posix()
            if not path.startswith(SKIPPED):
                found.extend(offences(path, file.read_text(), synonyms))
    if found:
        sys.exit("\n".join(found))


if __name__ == "__main__":
    main()
