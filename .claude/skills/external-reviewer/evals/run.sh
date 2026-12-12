#!/usr/bin/env bash
# Lanza las evals de external-reviewer contra el repositorio real.
# Uso: run.sh [directorio-de-salida]   (por defecto, un mktemp fuera del repo)
# Necesita GH_TOKEN en el entorno (token de solo lectura). Nunca lo imprime.
set -euo pipefail

if [ -z "${GH_TOKEN:-}" ]; then
  echo "Falta GH_TOKEN. Guárdalo una vez con:" >&2
  echo "  security add-generic-password -a \"\$USER\" -s backline-evals-gh -w" >&2
  echo "y lanza:" >&2
  echo "  GH_TOKEN=\$(security find-generic-password -s backline-evals-gh -w) $0" >&2
  exit 1
fi

# El runner solo pasa al caso las variables EVAL_*: se reenvía con ese nombre.
export EVAL_GH_TOKEN="$GH_TOKEN"
unset GH_TOKEN

skill_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
out="${1:-$(mktemp -d "${TMPDIR:-/tmp}/external-reviewer-evals.XXXXXX")}"
mkdir -p "$out"
echo "Salida en: $out"

exec claude plugin eval "$skill_dir" \
  --scaffold --trust-plugin --ablation none --runs 1 -j 4 --no-publish \
  --max-cost-usd 5 \
  --output-dir "$out" --report "$out/report.html" \
  --disallow-tools Write Edit NotebookEdit \
  --allow-tools \
    'Bash(gh pr view:*)' 'Bash(gh pr diff:*)' 'Bash(gh issue view:*)' 'Bash(gh search issues:*)' \
    'Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh pr view:*)' 'Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh pr diff:*)' \
    'Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh issue view:*)' 'Bash(GH_TOKEN="$EVAL_GH_TOKEN" gh search issues:*)'
