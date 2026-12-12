#!/usr/bin/env bash
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$RAIZ"

if [ -f "$RAIZ/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "$RAIZ/.env"
  set +a
fi

mkdir -p "$RAIZ/backups"
ARQUIVO="$RAIZ/backups/fitwork_$(date +%Y%m%d_%H%M%S).sql.gz"

echo "Gerando backup do banco '${DB_NAME:-fitworkdb}' em $ARQUIVO..."
docker compose exec -T postgres pg_dump -U "${DB_USER:-fitwork}" -d "${DB_NAME:-fitworkdb}" --clean --if-exists | gzip > "$ARQUIVO"

echo "Backup concluido: $ARQUIVO"
