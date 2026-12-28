import pytest

from app.domain.phone import check_phone
from app.domain.refusal import Refused


@pytest.mark.parametrize(
    "phone",
    [
        "611111111",
        "611 111 111",
        "611-111-111",
        "+34 611 111 111",
        "0034 611 111 111",
        "+34611111111",
        # The phone of the example gigs, which rings no one.
        "000 000 000",
    ],
)
def test_a_spanish_number_is_taken(phone: str) -> None:
    check_phone(phone)


@pytest.mark.parametrize(
    "phone",
    [
        "hola",
        "611 111 11",
        "611 111 1111",
        "611 111 11a",
        "+33 611 111 111",
        "0033 611 111 111",
        "34 611 111 111",
        # 9 digits counting a prefix, and too few after it.
        "0034 61111",
        "0033 12345",
        "+34",
    ],
)
def test_what_is_not_a_spanish_number_is_refused(phone: str) -> None:
    with pytest.raises(Refused) as refused:
        check_phone(phone)

    assert refused.value.code == "phone_not_valid"
