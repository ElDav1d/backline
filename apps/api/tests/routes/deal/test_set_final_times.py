from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder, GigSheetBuilder, WantedBuilder
from tests.session import sign_in


def test_sets_until_when_the_supplier_may_reconfirm(
    client: TestClient, outbox: Outbox
) -> None:
    saved = (
        DealBuilder()
        .of(
            WantedBuilder().of(GigSheetBuilder().organized_by("organizer@example.test"))
        )
        .accepted_by_both()
        .save()
    )
    sign_in(client, outbox, "organizer@example.test")

    set_ = client.put(
        f"/deals/{saved.deal.id}/times", json={"reconfirm_by": "2030-01-28T10:00:00Z"}
    )

    assert set_.status_code == 200
    read = client.get(f"/deals/{saved.deal.id}").json()
    assert read["reconfirm_by"] == "2030-01-28T10:00:00Z"
    assert read["state"] == "times_set"
