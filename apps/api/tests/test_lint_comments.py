"""The comments that turn a rule off, checked by ruff and `tools.lint_comments`."""

import subprocess
import sys
from pathlib import Path

from tools.lint_comments import offences

API = Path(__file__).resolve().parent.parent


def test_rejects_a_comment_that_turns_a_rule_off_without_saying_why() -> None:
    source = "import os  # noqa: F401\nvalue: int = 'a'  # type: ignore[assignment]\n"

    found = offences("app/domain/rule.py", source)

    assert [offence.split(": ")[0] for offence in found] == [
        "app/domain/rule.py:1",
        "app/domain/rule.py:2",
    ]


def test_lets_a_comment_that_says_why_through() -> None:
    source = (
        "import os  # noqa: F401  # the probe needs it loaded\n"
        "value: int = 'a'  # type: ignore[assignment]  # the library's type is wrong\n"
    )

    assert offences("app/domain/rule.py", source) == []


def test_leaves_a_directive_written_inside_a_string_alone() -> None:
    assert offences("tests/test_rule.py", 'source = "import os  # noqa"\n') == []


def test_rejects_a_comment_that_does_not_name_the_rule(tmp_path: Path) -> None:
    probe = tmp_path / "probe.py"
    probe.write_text(
        "import os  # noqa  # the probe\nvalue: int = 'a'  # type: ignore  # the probe\n"
    )

    checked = subprocess.run(
        [
            Path(sys.executable).parent / "ruff",
            "check",
            "--no-cache",
            "--config",
            API / "ruff.toml",
            probe,
        ],
        capture_output=True,
        text=True,
        check=False,
    )

    assert checked.returncode == 1, checked.stdout + checked.stderr
    assert "PGH004" in checked.stdout
    assert "PGH003" in checked.stdout
