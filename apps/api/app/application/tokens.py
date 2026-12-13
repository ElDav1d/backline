"""The secrets a person holds: what is sent to them, and what is kept of it."""

import hashlib
import secrets


def new_code() -> str:
    return f"{secrets.randbelow(10**6):06d}"


def new_token() -> str:
    return secrets.token_urlsafe(32)


def digest(secret: str) -> str:
    """What the database keeps of a secret, so that reading it is not enough
    to sign in."""
    return hashlib.sha256(secret.encode()).hexdigest()
