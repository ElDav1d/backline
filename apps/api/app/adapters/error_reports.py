"""The uncaught errors of the deployed API go to Sentry, without personal data.

What leaves is built from a list of what may leave, not by removing what may
not: a message of an exception can carry a name, and no filter tells a name
apart. So a report says which error, where in the code, in which operation and
in which version, and nothing else.
"""

from collections.abc import Mapping
from typing import Any

import sentry_sdk
from sentry_sdk.integrations.atexit import AtexitIntegration
from sentry_sdk.integrations.excepthook import ExcepthookIntegration
from sentry_sdk.integrations.threading import ThreadingIntegration
from sentry_sdk.transport import Transport
from sentry_sdk.types import Event, Hint

# What a report keeps of each part of what Sentry's SDK builds.
_REPORT = (
    "event_id",
    "timestamp",
    "platform",
    "level",
    "release",
    "environment",
    "sdk",
)
_MECHANISM = ("type", "handled")
_FRAME = ("filename", "abs_path", "module", "function", "lineno", "in_app")


def _only(data: Mapping[str, Any], keys: tuple[str, ...]) -> dict[str, Any]:
    return {key: data[key] for key in keys if key in data}


def _error(error: Mapping[str, Any]) -> dict[str, Any]:
    """An exception of the report: its type and where it went through, never
    its message nor the values of the variables."""
    kept = _only(error, ("type", "module"))
    if "mechanism" in error:
        kept["mechanism"] = _only(error["mechanism"], _MECHANISM)
    if "stacktrace" in error:
        frames = error["stacktrace"].get("frames", [])
        kept["stacktrace"] = {"frames": [_only(frame, _FRAME) for frame in frames]}
    return kept


def without_personal_data(built: Event, _: Hint) -> Event:
    kept: dict[str, Any] = _only(built, _REPORT)
    errors = built.get("exception", {}).get("values", [])
    kept["exception"] = {"values": [_error(error) for error in errors]}
    # The operation as the contract writes it, `/gig-sheets/{link}`: the
    # address that was asked carries the link of the gig sheet.
    operation = built.get("contexts", {}).get("operation")
    if operation:
        kept["request"] = _only(operation, ("method", "url"))
        kept["transaction"] = operation.get("url")
    return kept  # type: ignore[return-value]  # an Event is a dict at run time


def start(environment: Mapping[str, str], transport: Transport | None = None) -> None:
    """Without `SENTRY_DSN` there is no client, and nothing is ever sent."""
    dsn = environment.get("SENTRY_DSN")
    if not dsn:
        return
    sentry_sdk.init(
        dsn=dsn,
        # Render says which commit it deployed.
        release=environment.get("RENDER_GIT_COMMIT"),
        environment="production",
        before_send=without_personal_data,
        # Errors only: no integration reads the requests, the logs or the
        # queries, and there is no sample rate, so there are no traces.
        default_integrations=False,
        auto_enabling_integrations=False,
        integrations=[
            AtexitIntegration(),
            ExcepthookIntegration(),
            ThreadingIntegration(),
        ],
        auto_session_tracking=False,
        send_client_reports=False,
        # What the SDK would collect on its own, off too.
        data_collection={
            "user_info": False,
            "http_bodies": [],
            "stack_frame_variables": False,
            "frame_context_lines": 0,
        },
        max_breadcrumbs=0,
        transport=transport,
    )


def report(error: BaseException, *, method: str, operation: str | None) -> None:
    with sentry_sdk.new_scope() as scope:
        scope.set_context("operation", {"method": method, "url": operation})
        scope.capture_exception(error)
