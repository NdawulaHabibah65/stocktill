#!/bin/bash
# Restore a .sql backup into the Neon database named by DATABASE_URL.
set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "Usage: ./restore.sh <backup_file>"
  exit 1
fi
: "${DATABASE_URL:?Set DATABASE_URL to your Neon connection string}"

BACKUP_FILE="$1"

psql "$DATABASE_URL" < "$BACKUP_FILE"

echo "Restored from $BACKUP_FILE"
