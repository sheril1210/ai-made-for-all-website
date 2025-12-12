#!/bin/bash
# restore-from-backup.sh
# Restore database from backup
# Usage: ./restore-from-backup.sh <backup_file> [target_database]

set -e

# Configuration
BACKUP_FILE=${1:-}
TARGET_DB=${2:-"ai_made_for_all_restore_$(date +%s)"}
S3_BUCKET="${AWS_S3_BUCKET:-s3://ai-made-for-all-backups}"
LOCAL_DIR="${BACKUP_DIR:-/backups/local}"
LOG_FILE="${LOG_FILE:-/var/log/db-restore.log}"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"
}

error() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] ERROR: $*" | tee -a "$LOG_FILE"
  exit 1
}

# Validate arguments
if [ -z "$BACKUP_FILE" ]; then
  error "Usage: $0 <backup_file> [target_database]"
fi

log "Starting database restore from backup..."
log "Backup file: ${BACKUP_FILE}"
log "Target database: ${TARGET_DB}"

# Check if backup file exists locally
LOCAL_BACKUP="${LOCAL_DIR}/${BACKUP_FILE}"
if [ ! -f "$LOCAL_BACKUP" ]; then
  log "Local backup not found, attempting to download from S3..."

  if aws s3 cp "${S3_BUCKET}/${BACKUP_FILE}" "$LOCAL_DIR/" \
    2>>"$LOG_FILE"; then
    log "Downloaded backup from S3"
  else
    error "Could not find backup file locally or in S3"
  fi
fi

# Verify backup file integrity
log "Verifying backup file integrity..."
if file "$LOCAL_BACKUP" | grep -q "gzip"; then
  log "Backup file is valid gzip format"
else
  error "Backup file does not appear to be a valid gzip file"
fi

# Validate environment variables
if [ -z "$DB_USER" ] || [ -z "$DB_HOST" ]; then
  error "Missing required environment variables: DB_USER, DB_HOST"
fi

# Confirm restore operation
echo ""
echo "==================================="
echo "DATABASE RESTORE CONFIRMATION"
echo "==================================="
echo "Backup file: ${BACKUP_FILE}"
echo "Restore to: ${TARGET_DB}"
echo "Host: ${DB_HOST}"
echo ""
read -p "Are you sure you want to proceed? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
  log "Restore cancelled by user"
  exit 1
fi

# Create target database
log "Creating target database: ${TARGET_DB}"
if createdb -h "$DB_HOST" -U "$DB_USER" "$TARGET_DB" 2>>"$LOG_FILE"; then
  log "Target database created successfully"
else
  error "Failed to create target database"
fi

# Perform restore
log "Restoring from backup file..."
if pg_restore \
  -h "$DB_HOST" \
  -U "$DB_USER" \
  -d "$TARGET_DB" \
  --verbose \
  --exit-on-error \
  "$LOCAL_BACKUP" 2>>"$LOG_FILE"; then
  log "Restore completed successfully"
else
  error "Restore failed - database may be in incomplete state"
fi

# Validate restore
log "Validating restore..."
VALIDATION=$(psql -h "$DB_HOST" -U "$DB_USER" -d "$TARGET_DB" \
  -c "SELECT schemaname, tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog', 'information_schema') ORDER BY tablename;" \
  2>>"$LOG_FILE" | tail -n +4 | wc -l)

if [ "$VALIDATION" -gt 0 ]; then
  log "Restore validation passed - found ${VALIDATION} tables"
else
  error "Restore validation failed - no tables found in restored database"
fi

# Run REINDEX
log "Reindexing restored database..."
psql -h "$DB_HOST" -U "$DB_USER" -d "$TARGET_DB" \
  -c "REINDEX DATABASE \"${TARGET_DB}\";" \
  2>>"$LOG_FILE" || error "Reindex failed"

# Run ANALYZE
log "Analyzing restored database..."
psql -h "$DB_HOST" -U "$DB_USER" -d "$TARGET_DB" \
  -c "ANALYZE;" \
  2>>"$LOG_FILE" || error "Analyze failed"

log "Database restore completed successfully!"
log "Restored database: ${TARGET_DB}"
log ""
log "Next steps:"
log "1. Verify data integrity in ${TARGET_DB}"
log "2. Run application tests against restored database"
log "3. If verified, rename databases:"
log "   ALTER DATABASE ai_made_for_all RENAME TO ai_made_for_all_backup_$(date +%s);"
log "   ALTER DATABASE ${TARGET_DB} RENAME TO ai_made_for_all;"
log "4. Update application connection string and restart"
