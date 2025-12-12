#!/bin/bash
# weekly-backup.sh
# Automated weekly database backup script with S3 upload
# Usage: ./weekly-backup.sh
# Cron: 0 2 * * 0 /opt/scripts/weekly-backup.sh >> /var/log/db-backup.log 2>&1

set -e

# Configuration
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="backup_${TIMESTAMP}.sql.gz"
LOCAL_DIR="${BACKUP_DIR:-/backups/local}"
S3_BUCKET="${AWS_S3_BUCKET:-s3://ai-made-for-all-backups}"
LOG_FILE="${LOG_FILE:-/var/log/db-backup.log}"
SLACK_WEBHOOK="${SLACK_WEBHOOK_URL:-}"

# Ensure directories exist
mkdir -p "$LOCAL_DIR"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG_FILE"
}

error() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] ERROR: $*" | tee -a "$LOG_FILE"
  exit 1
}

notify_slack() {
  local message=$1
  local color=${2:-"good"}

  if [ -z "$SLACK_WEBHOOK" ]; then
    return
  fi

  curl -X POST "$SLACK_WEBHOOK" \
    -H 'Content-Type: application/json' \
    -d "{
      \"attachments\": [{
        \"color\": \"${color}\",
        \"title\": \"Database Backup Notification\",
        \"text\": \"${message}\",
        \"ts\": $(date +%s)
      }]
    }" \
    2>/dev/null || log "Warning: Could not send Slack notification"
}

# Validate environment variables
if [ -z "$DB_USER" ] || [ -z "$DB_HOST" ] || [ -z "$DB_NAME" ]; then
  error "Missing required environment variables: DB_USER, DB_HOST, DB_NAME"
fi

log "Starting database backup..."
log "Backup file: ${BACKUP_FILE}"

# Create backup
if pg_dump \
  "postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:5432/${DB_NAME}" \
  2>>"$LOG_FILE" \
  | gzip > "${LOCAL_DIR}/${BACKUP_FILE}"; then
  log "Database backup created successfully"
else
  error "Failed to create database backup"
fi

# Get backup file size
BACKUP_SIZE=$(du -h "${LOCAL_DIR}/${BACKUP_FILE}" | cut -f1)
log "Backup size: ${BACKUP_SIZE}"

# Upload to S3
log "Uploading backup to S3: ${S3_BUCKET}/${BACKUP_FILE}"
if aws s3 cp "${LOCAL_DIR}/${BACKUP_FILE}" "${S3_BUCKET}/" \
  --sse AES256 \
  --storage-class STANDARD_IA \
  --metadata "backup-date=${TIMESTAMP},host=${HOSTNAME}" \
  2>>"$LOG_FILE"; then
  log "Backup uploaded to S3 successfully"
else
  error "Failed to upload backup to S3"
fi

# Verify upload
log "Verifying S3 upload..."
if aws s3 ls "${S3_BUCKET}/${BACKUP_FILE}" > /dev/null 2>&1; then
  log "Upload verification passed"

  # Clean up local backups (keep last 3)
  log "Cleaning up local backups (keeping last 3)..."
  cd "$LOCAL_DIR" || error "Cannot cd to $LOCAL_DIR"
  ls -t backup_*.sql.gz 2>/dev/null | tail -n +4 | xargs -r rm -v >> "$LOG_FILE" 2>&1 || true

  REMAINING=$(ls -1 backup_*.sql.gz 2>/dev/null | wc -l)
  log "Local backups remaining: ${REMAINING}"
else
  error "S3 upload verification failed"
fi

# Send success notification
notify_slack "Database backup completed successfully ✓\n\nFile: ${BACKUP_FILE}\nSize: ${BACKUP_SIZE}\nBucket: ${S3_BUCKET}" "good"

log "Backup procedure completed successfully"
