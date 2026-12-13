# The API as Render runs it. Only the code that serves requests goes in: the
# migrations are applied by the CI before each deploy.
FROM python:3.14-slim

COPY --from=ghcr.io/astral-sh/uv:0.13.13 /uv /bin/uv

WORKDIR /api
ENV UV_LOCKED=1 UV_NO_DEV=1 UV_PYTHON_DOWNLOADS=never UV_COMPILE_BYTECODE=1

COPY pyproject.toml uv.lock .python-version ./
RUN uv sync

COPY app ./app

# The deployment is only reached over https: the session cookie says so.
ENV SECURE_COOKIES=true

# Render says which port to listen on.
CMD ["sh", "-c", "exec .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
