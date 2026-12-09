import sys


def test_runs_on_the_pinned_python_line() -> None:
    assert sys.version_info[:2] == (3, 14)
