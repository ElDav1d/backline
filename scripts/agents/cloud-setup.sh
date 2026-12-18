#!/bin/bash
# Guion de preparación del entorno de backline en claude.ai/code (#156).
# Deja lo que pide el repositorio: Node 24, pnpm 11.29.0, uv 0.13, Docker en marcha
# y el Chromium de Playwright 1.65.2.
set -euo pipefail

# Node 24, como el node por defecto: /root/.local/bin va antes que /opt/node22/bin en el PATH
NODE_VERSION=$(curl -fsSL https://nodejs.org/dist/index.json | python3 -c 'import json,sys; print(next(r["version"] for r in json.load(sys.stdin) if r["version"].startswith("v24.")))')
mkdir -p /opt/node24 /root/.local/bin
curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-linux-x64.tar.xz" | tar -xJ -C /opt/node24 --strip-components=1
ln -sf /opt/node24/bin/node /root/.local/bin/node
ln -sf /opt/node24/bin/npm /root/.local/bin/npm
ln -sf /opt/node24/bin/npx /root/.local/bin/npx

# pnpm, la versión fijada en el package.json raíz
/opt/node24/bin/npm install -g pnpm@11.29.0
ln -sf /opt/node24/bin/pnpm /root/.local/bin/pnpm

# uv 0.13
pip install --quiet "uv>=0.13.13,<0.14"
# La imagen trae un uv más viejo en /root/.local/bin, que manda en el PATH: se sustituye por este
ln -sf /usr/local/bin/uv /root/.local/bin/uv

# Docker en marcha, para el PostgreSQL de pnpm check:api
if ! docker info >/dev/null 2>&1; then
  nohup dockerd >/var/log/dockerd.log 2>&1 &
  for _ in $(seq 1 30); do docker info >/dev/null 2>&1 && break; sleep 1; done
fi

# El Chromium que pide Playwright 1.65.2, para pnpm check:ui
/opt/node24/bin/npx -y playwright@1.65.2 install --with-deps chromium

node -v; pnpm -v; uv --version; docker info --format '{{.ServerVersion}}'
