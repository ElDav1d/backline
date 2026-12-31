"""PROTOTYPE (#563), not to be merged. What is kept of a password: its scrypt
hash with a salt of its own, never the password."""

import base64
import hashlib
import hmac
import secrets

# The cost of scrypt: 2^15 rounds, blocks of 8 and one thread, about 32 MB and
# a tenth of a second for each password.
ROUNDS = 2**15
BLOCK = 8
THREADS = 1
MEMORY = 64 * 1024 * 1024
LENGTH = 32


def _scrypt(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(
        password.encode(),
        salt=salt,
        n=ROUNDS,
        r=BLOCK,
        p=THREADS,
        maxmem=MEMORY,
        dklen=LENGTH,
    )


def _text(raw: bytes) -> str:
    return base64.b64encode(raw).decode()


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    return f"scrypt${_text(salt)}${_text(_scrypt(password, salt))}"


def password_matches(password: str, kept: str) -> bool:
    _, salt, expected = kept.split("$")
    found = _scrypt(password, base64.b64decode(salt))
    return hmac.compare_digest(found, base64.b64decode(expected))
