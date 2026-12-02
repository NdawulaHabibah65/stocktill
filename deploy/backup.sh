#!/bin/bash
# Logical backup of the Neon database. Requires pg_dump and DATABASE_URL (use the
# DIRECT, non-pooler connection string for dumps). Neon also offers point-in-time restore.
set -euo pipefail

: "${DATABASE_URL:?Set DATABASE_URL to your Neon connection string}"

BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
FILENAME="stocktill_${TIMESTAMP}.sql"

mkdir -p "$BACKUP_DIR"

pg_dump "$DATABASE_URL" --no-owner --no-privileges > "$BACKUP_DIR/$FILENAME"

echo "Backup saved to $BACKUP_DIR/$FILENAME"
