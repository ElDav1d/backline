import pytest

from app.domain.city import city_key


@pytest.mark.parametrize(
    ("written", "key"),
    [
        ("Valencia", "valencia"),
        ("VALENCIA", "valencia"),
        ("València", "valencia"),
        # The accent as a character of its own, as some keyboards write it.
        ("Vale\u0300ncia", "valencia"),
        ("  Valencia ", "valencia"),
        ("Logroño", "logrono"),
        ("Alcalá la Real", "alcala-la-real"),
        ("Vitoria-Gasteiz", "vitoria-gasteiz"),
        ("Vitoria Gasteiz", "vitoria-gasteiz"),
        ("Vitoria  /  Gasteiz", "vitoria-gasteiz"),
        ("vitoria_gasteiz", "vitoria-gasteiz"),
        ("«L'Hospitalet»", "l-hospitalet"),
        ("Sector 3", "sector-3"),
        # Other names of the same city are other boards.
        ("Vitoria", "vitoria"),
        ("Alacant", "alacant"),
    ],
)
def test_a_city_has_one_key_however_it_is_written(written: str, key: str) -> None:
    assert city_key(written) == key


@pytest.mark.parametrize("written", ["", " ", "---", "¿?", "_"])
def test_without_a_letter_or_a_digit_there_is_no_key(written: str) -> None:
    assert city_key(written) is None
