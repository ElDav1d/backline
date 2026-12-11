"""Reads the tables of the specifications, in `specs/` at the root of the
repository. A runner turns each row into a test named after its line."""

import csv
from dataclasses import dataclass
from pathlib import Path

SPECS = Path(__file__).resolve().parents[4] / "specs"


@dataclass(frozen=True)
class Row:
    table: str
    line: int
    cells: dict[str, str]

    def __getitem__(self, column: str) -> str:
        return self.cells[column]

    # The name of its test: `example.csv:3` is the third line of that table.
    def __str__(self) -> str:
        return f"{self.table}:{self.line}"

    def unmet(self) -> str:
        return f"No se cumple la fila de specs/{self}. Por qué: {self['why']}"


def rows(table: str) -> list[Row]:
    with (SPECS / table).open(newline="", encoding="utf-8") as file:
        reader = csv.DictReader(file)
        return [Row(table, reader.line_num, cells) for cells in reader]
