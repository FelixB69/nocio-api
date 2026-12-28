#!/bin/sh
set -eu
[ -f "${1:-}" ] || { echo "Usage: $0 <file.dump>" >&2; exit 1; }
file="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
cd "$(dirname "$0")/.."
export COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"

printf 'Replace the live database with %s? Type "restore": ' "$(basename "$file")"
read -r answer
[ "$answer" = restore ] || { echo 'Cancelled.'; exit 1; }

sql() { docker compose exec -T db psql -U nocio -d postgres -v ON_ERROR_STOP=1 -qc "$1"; }
previous="nocio_before_$(date -u +%Y%m%d%H%M%S)"

sql 'DROP DATABASE IF EXISTS nocio_restore'
sql 'CREATE DATABASE nocio_restore'
docker compose exec -T db pg_restore -U nocio -d nocio_restore --exit-on-error < "$file"

docker compose stop api
sql "ALTER DATABASE nocio RENAME TO $previous"
sql 'ALTER DATABASE nocio_restore RENAME TO nocio'
docker compose up -d api
echo "Restored. The previous database is kept as $previous."
