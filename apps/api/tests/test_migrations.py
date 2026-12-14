"""The rehearsal of the migrations, by `tools.migrations`."""

from tools.migrations import difference


def dump(*lines: str) -> list[str]:
    return [f"{line}\n" for line in lines]


def test_compares_the_schema_without_the_order_of_the_columns() -> None:
    before = dump("CREATE TABLE public.a (", "    b text,", "    c text", ");")
    after = dump("CREATE TABLE public.a (", "    c text,", "    b text", ");")

    assert difference(before, after) == ""


def test_tells_a_column_that_changed() -> None:
    before = dump("CREATE TABLE public.a (", "    b text,", "    c text", ");")
    after = dump("CREATE TABLE public.a (", "    b text,", "    c bigint", ");")

    assert "+    c bigint" in difference(before, after)
