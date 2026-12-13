from datetime import UTC, datetime

from fastapi.testclient import TestClient

from app.adapters.email import Outbox
from tests.builders import DealBuilder
from tests.session import sign_in


def test_reconfirms_the_deal(client: TestClient, outbox: Outbox) -> None:
    saved = (
        DealBuilder()
        .with_supplier("supplier@example.test")
        .accepted_by_both()
        .to_reconfirm_by(datetime(2030, 1, 28, tzinfo=UTC))
        .save()
    )
    sign_in(client, outbox, "supplier@example.test")

    reconfirmed = client.post(f"/deals/{saved.deal.id}/reconfirmation")

    assert reconfirmed.status_code == 200
    assert client.get(f"/deals/{saved.deal.id}").json()["state"] == "reconfirmed"
