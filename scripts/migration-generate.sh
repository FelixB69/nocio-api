#!/bin/sh
set -e
if [ -z "$1" ]; then
  echo "Usage: pnpm migration:generate <Name>" >&2
  exit 1
fi
pnpm typeorm migration:generate "src/database/migrations/$1"

for file in src/database/migrations/*-"$1".ts; do
  sed 's/^import { MigrationInterface/import type { MigrationInterface/' "$file" > "$file.tmp"
  mv "$file.tmp" "$file"
done
pnpm exec prettier --write src/database/migrations
