"""The names that the glossary forbids, checked by `tools.vocabulary`."""

from tools.vocabulary import GLOSSARY, offences, synonyms_of

SYNONYMS = synonyms_of(GLOSSARY.read_text())


def test_reads_the_forbidden_synonyms_from_the_glossary() -> None:
    forbidden = SYNONYMS["booking"]

    assert (forbidden.term, forbidden.name) == ("Trato", "deal")


def test_leaves_out_a_word_in_backticks_that_is_not_forbidden() -> None:
    assert "tour" not in SYNONYMS


def test_rejects_a_forbidden_synonym_in_a_declared_name() -> None:
    source = "class Booking:\n    pass\n\n\ndef cancel(items: list[str]) -> None:\n    pass\n"

    found = offences("app/domain/deal.py", source, SYNONYMS)

    assert found == [
        (
            "app/domain/deal.py:1: `Booking`: `booking` es un sinónimo prohibido de"
            " Trato, que en el código es `deal`. GLOSSARY.md, «En el código»."
        ),
        (
            "app/domain/deal.py:5: `items`: `item` es un sinónimo prohibido de"
            " Pieza, que en el código es `piece`. GLOSSARY.md, «En el código»."
        ),
    ]


def test_rejects_a_forbidden_synonym_in_a_file_name() -> None:
    found = offences("app/domain/concert.py", "", SYNONYMS)

    assert len(found) == 1
    assert "`concert`" in found[0]


def test_lets_a_name_imported_as_it_is_through() -> None:
    found = offences("app/domain/deal.py", "from fastapi import Response\n", SYNONYMS)

    assert found == []


def test_lets_a_technical_word_through_where_the_code_speaks_that_technology() -> None:
    source = "class HealthResponse:\n    pass\n"

    in_the_http_adapter = offences("app/adapters/http/health.py", source, SYNONYMS)
    in_the_domain = offences("app/domain/health.py", source, SYNONYMS)

    assert in_the_http_adapter == []
    assert len(in_the_domain) == 1
    assert "Solo vale con su sentido de HTTP" in in_the_domain[0]


def test_rejects_a_forbidden_synonym_captured_in_a_match_pattern() -> None:
    source = (
        "match deal:\n"
        '    case {"date": booking}:\n'
        "        pass\n"
        "    case Deal(date=concert):\n"
        "        pass\n"
        "    case [*bookings]:\n"
        "        pass\n"
        "    case {**concerts}:\n"
        "        pass\n"
    )

    found = offences("app/domain/deal.py", source, SYNONYMS)

    assert sorted(offence.split(": ")[1] for offence in found) == [
        "`booking`",
        "`bookings`",
        "`concert`",
        "`concerts`",
    ]


def test_rejects_the_interface_word_anywhere_in_the_server() -> None:
    source = "def saved(event: str) -> None:\n    pass\n"

    in_the_http_adapter = offences("app/adapters/http/gig.py", source, SYNONYMS)
    in_the_domain = offences("app/domain/gig.py", source, SYNONYMS)

    assert len(in_the_http_adapter) == 1
    assert len(in_the_domain) == 1
    assert "`event` es un sinónimo prohibido de Concierto" in in_the_domain[0]
