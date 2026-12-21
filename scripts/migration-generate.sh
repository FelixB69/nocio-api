#!/bin/sh
# Usage: pnpm migration:generate AddSomething
set -e
if [ -z "$1" ]; then
  echo "Usage: pnpm migration:generate <Name>" >&2
  exit 1
fi
pnpm typeorm migration:generate "src/database/migrations/$1"
pnpm exec prettier --write src/database/migrations
