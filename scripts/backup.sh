#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")/.."
export COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"

dir="${BACKUP_DIR:-$HOME/nocio-backups}"
remote="${BACKUP_REMOTE:-$(sed -n 's/^BACKUP_REMOTE=//p' .env 2>/dev/null || true)}"
file="$dir/nocio-$(date -u +%Y%m%dT%H%M%SZ).dump"

mkdir -p "$dir"
trap 'rm -f "$file.tmp"' EXIT

docker compose exec -T db pg_dump -U nocio -d nocio -Fc > "$file.tmp"
docker compose exec -T db pg_restore --list < "$file.tmp" > /dev/null
mv "$file.tmp" "$file"
echo "$(date -u +%FT%TZ) saved $file"

if [ -n "$remote" ]; then
  rclone copy "$file" "$remote"
  echo "$(date -u +%FT%TZ) copied to $remote"
  rclone delete --min-age 30d --include 'nocio-*.dump' "$remote"
fi

# Last on purpose: a failed backup or copy never deletes the older ones.
find "$dir" -name 'nocio-*.dump' -mtime +14 -delete
