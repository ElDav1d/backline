"""How a test looks at the API at the moment an answer starts to leave, before
the request that sends it has finished."""

from collections.abc import Callable

from fastapi.testclient import TestClient
from starlette.types import Message, Receive, Scope, Send


def looking_when_it_answers(
    client: TestClient, look: Callable[[str], None]
) -> TestClient:
    """A client of the same API that, as each answer starts, calls `look` with
    the cookie the answer sets, as a browser would send it back."""
    api = client.app

    async def watched(scope: Scope, receive: Receive, send: Send) -> None:
        async def send_and_look(message: Message) -> None:
            if message["type"] == "http.response.start":
                for name, value in message["headers"]:
                    if name == b"set-cookie":
                        look(value.decode().split(";")[0])
            await send(message)

        await api(scope, receive, send_and_look)

    return TestClient(watched)
