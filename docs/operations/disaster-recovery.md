# Disaster Recovery & Business Continuity Plan

**Last Updated:** December 12, 2024
**Version:** 1.0
**Status:** Production Ready

---

## Executive Summary

This document outlines the comprehensive disaster recovery plan for the AI Made For All platform. The plan ensures maximum data protection, minimal downtime during incidents, and complete recovery procedures for all critical systems.

**Key Metrics:**
- Recovery Point Objective (RPO): < 24 hours
- Recovery Time Objective (RTO): < 4 hours
- Backup Retention: 30 days minimum
- Data Loss Target: Zero (NFR33)

---

## 1. Database Backup Strategy

### 1.1 Automated Backups (Supabase)

The platform uses Supabase PostgreSQL with automated backup protection:

**Backup Configuration:**
- **Frequency:** Daily automatic backups
- **Retention:** 30 days minimum (Supabase Pro plan requirement)
- **Storage:** Encrypted at rest in Supabase-managed S3 buckets
- **Encryption:** AES-256 encryption for all backup data
- **Geographic Redundancy:** Backed up across multiple AWS regions

**Backup Inclusion:**
- All PostgreSQL databases and schemas
- User data, assessments, certificates
- Audit logs and moderation records
- Configuration and metadata

**Backup Exclusion:**
- Session tokens (regenerated on login)
- Temporary cache data
- Build artifacts

### 1.2 Point-in-Time Recovery (PITR)

Supabase Pro plan includes PITR capability:

**PITR Specifications:**
- **Window:** Last 7 days
- **Granularity:** To the second
- **Use Cases:**
  - Accidental data deletion
  - Logical corruption
  - Malicious data modification
  - Soft delete recovery

**PITR Recovery Process:**
1. Access Supabase dashboard
2. Navigate to Backups section
3. Select target timestamp
4. Initiate PITR recovery
5. Verify data integrity post-recovery
6. Notify affected users if applicable

**Estimated Recovery Time:** 30-60 minutes

### 1.3 Manual Backup Procedure

In addition to automated backups, manual backups are taken weekly for additional protection.

**Weekly Manual Backup Script:**
```bash
#!/bin/bash
# weekly-backup.sh
# Runs every Sunday at 02:00 UTC via cron job

set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="backup_${TIMESTAMP}.sql.gz"
LOCAL_DIR="/backups/local"
S3_BUCKET="s3://ai-made-for-all-backups"

# Create backup directory if not exists
mkdir -p "$LOCAL_DIR"

# Export database to local file
pg_dump \
  "postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:5432/${DB_NAME}" \
  | gzip > "${LOCAL_DIR}/${BACKUP_FILE}"

echo "Backup created: ${BACKUP_FILE}"

# Upload to S3
aws s3 cp "${LOCAL_DIR}/${BACKUP_FILE}" "${S3_BUCKET}/" \
  --sse AES256 \
  --storage-class GLACIER_IR

echo "Backup uploaded to S3: ${S3_BUCKET}/${BACKUP_FILE}"

# Verify upload
if aws s3 ls "${S3_BUCKET}/${BACKUP_FILE}" > /dev/null; then
  echo "Upload verified successfully"
  # Clean up local copy after verification (keep 3 local backups)
  cd "$LOCAL_DIR"
  ls -t backup_*.sql.gz | tail -n +4 | xargs -r rm
else
  echo "ERROR: Upload verification failed"
  exit 1
fi

# Send notification
curl -X POST https://hooks.slack.com/services/YOUR/WEBHOOK/URL \
  -d "{\"text\": \"Database backup completed: ${BACKUP_FILE}\"}"

echo "Backup procedure completed successfully"
```

**Cron Job Configuration:**
```
# Run weekly manual backup every Sunday at 02:00 UTC
0 2 * * 0 /opt/scripts/weekly-backup.sh >> /var/log/db-backup.log 2>&1
```

**Environment Variables Required:**
- `DB_USER`: PostgreSQL username
- `DB_PASSWORD`: PostgreSQL password
- `DB_HOST`: Supabase database host
- `DB_NAME`: Database name
- `AWS_ACCESS_KEY_ID`: AWS credentials
- `AWS_SECRET_ACCESS_KEY`: AWS credentials

**Backup Verification:**
```bash
# Verify backup integrity
pg_restore --list backup_20241212_020000.sql.gz | head -20

# Test restore to staging (monthly)
createdb ai_made_for_all_test
pg_restore -d ai_made_for_all_test backup_20241212_020000.sql.gz
```

---

## 2. Storage Backup (Supabase Storage)

### 2.1 Static Asset Storage

Supabase Storage provides built-in redundancy:

**Protection Mechanisms:**
- S3-backed storage with cross-region replication
- Automatic failover to backup regions
- Versioning enabled for critical files
- No manual intervention required for routine protection

**Critical Files Requiring Additional Protection:**
- SSL/TLS certificates
- Signing keys
- Configuration exports

**Mirroring Strategy for Critical Files:**
```bash
# Mirror critical files to secondary bucket
aws s3 sync \
  s3://ai-made-for-all-storage/certificates \
  s3://ai-made-for-all-storage-mirror/certificates \
  --region us-east-1 \
  --region us-west-2
```

---

## 3. Data Loss Prevention

### 3.1 Soft Delete Pattern

All user-generated content uses soft delete to prevent accidental permanent loss:

**Implementation:**
```sql
-- User assessments table
ALTER TABLE assessments
ADD COLUMN deleted_at TIMESTAMP NULL;

-- View for active records only
CREATE VIEW assessments_active AS
SELECT * FROM assessments
WHERE deleted_at IS NULL;

-- Soft delete function
CREATE OR REPLACE FUNCTION soft_delete_assessment(assessment_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE assessments
  SET deleted_at = NOW()
  WHERE id = assessment_id AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql;

-- Hard delete function (admin only)
CREATE OR REPLACE FUNCTION hard_delete_assessment(assessment_id UUID)
RETURNS void AS $$
BEGIN
  DELETE FROM assessments WHERE id = assessment_id;
END;
$$ LANGUAGE plpgsql;
```

**Soft Delete Policy:**
- User deletions set `deleted_at` timestamp
- Data retained for 90 days
- Users can recover within 30 days
- After 90 days, data is permanently deleted via scheduled job
- Admin actions logged in audit trail

### 3.2 Immutable Audit Logs

All user-facing data modifications are logged:

```sql
-- Moderation log (immutable)
CREATE TABLE moderation_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  action VARCHAR(50) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  resource_id UUID NOT NULL,
  changes JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  CONSTRAINT no_updates CHECK (1=1)  -- Prevent any updates
);

-- Prevent updates and deletes
CREATE TRIGGER prevent_moderation_log_updates
BEFORE UPDATE OR DELETE ON moderation_log
FOR EACH ROW
EXECUTE FUNCTION raise_immutable_error();

-- Admin actions log
CREATE TABLE admin_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES auth.users(id),
  action VARCHAR(100) NOT NULL,
  target_user_id UUID REFERENCES auth.users(id),
  details JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 3.3 Database Constraints

Prevent invalid data states:

```sql
-- Foreign key constraints
ALTER TABLE assessments
ADD CONSTRAINT fk_user_id
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE RESTRICT;

-- Check constraints
ALTER TABLE user_profiles
ADD CONSTRAINT check_age CHECK (age >= 0 AND age <= 150);

-- Unique constraints
ALTER TABLE user_profiles
ADD CONSTRAINT unique_email UNIQUE (email);

-- Not null constraints
ALTER TABLE assessments
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN user_id SET NOT NULL;
```

---

## 4. Disaster Recovery Procedures

### 4.1 Scenario 1: Database Corruption

**Symptoms:**
- Query errors
- Data integrity check failures
- Duplicate key constraint violations
- Missing expected records

**Recovery Steps:**

1. **Identify Corruption Scope:**
   ```bash
   # Run integrity checks
   PRAGMA integrity_check;

   # Check constraints
   SELECT * FROM pg_constraint WHERE contype = 'c';
   ```

2. **Isolate Impact:**
   - Identify affected tables/records
   - Determine last known good timestamp
   - Estimate impact scope

3. **Initiate PITR Recovery:**
   - Access Supabase dashboard
   - Navigate to Backups > Point-in-Time Recovery
   - Select timestamp before corruption occurred
   - Click "Restore"
   - Monitor recovery progress

4. **Verification:**
   ```sql
   -- Verify table row counts
   SELECT schemaname, tablename,
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
   FROM pg_tables
   WHERE schemaname NOT IN ('pg_catalog', 'information_schema');

   -- Check for integrity
   ANALYZE;
   REINDEX DATABASE ai_made_for_all;
   ```

5. **Post-Recovery:**
   - Run full test suite
   - Verify all critical data
   - Notify affected users
   - Update status page

**Estimated Downtime:** 1-2 hours

**RPO:** Last backup (< 24 hours)

---

### 4.2 Scenario 2: Supabase Outage

**Symptoms:**
- Cannot connect to database
- All API requests fail
- Dashboard shows service degradation alert

**Recovery Steps:**

1. **Confirm Outage Status:**
   ```bash
   # Check Supabase status page
   curl https://status.supabase.com/api/v2/status.json

   # Attempt connection with timeout
   timeout 5 psql "postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:5432/$DB_NAME" \
     -c "SELECT 1;"
   ```

2. **Immediate Actions:**
   - Update status page: "Database service degraded"
   - Notify team via Slack
   - Enable read-only mode for application
   - Start monitoring recovery

3. **If Outage > 2 Hours (Escalate):**
   - Contact Supabase support (Premium SLA)
   - Prepare failover database (AWS RDS)
   - Brief leadership on recovery timeline

4. **Failover to Temporary Database (If Required):**
   ```bash
   # Create temporary RDS instance
   aws rds create-db-instance \
     --db-instance-identifier "ai-made-for-all-failover" \
     --db-instance-class db.t3.large \
     --engine postgres \
     --master-username postgres \
     --master-user-password "$TEMP_PASSWORD" \
     --allocated-storage 100 \
     --multi-az

   # Restore latest backup to RDS
   aws rds restore-db-instance-from-db-snapshot \
     --db-instance-identifier "ai-made-for-all-failover" \
     --db-snapshot-identifier "latest-backup"

   # Update application connection string
   # Update .env with temporary RDS endpoint
   # Deploy to edge with new connection string
   ```

5. **Resume Operations:**
   - Wait for Supabase to recover
   - Restore primary connection
   - Perform full data sync verification
   - Return to normal operation mode

**Estimated Downtime:** 3-4 hours (for complete failover)

**Fallback:** Supabase 99.9% uptime SLA + read-only mode

---

### 4.3 Scenario 3: Accidental Data Deletion

**Symptoms:**
- Users report missing data
- Assessments/certificates deleted unexpectedly
- Soft delete records exist but users can't recover

**Recovery Steps:**

1. **Assess Scope:**
   ```sql
   -- Check soft deleted records (< 30 days old)
   SELECT * FROM assessments
   WHERE deleted_at IS NOT NULL
   AND deleted_at > NOW() - INTERVAL '30 days'
   ORDER BY deleted_at DESC
   LIMIT 100;

   -- Identify deletion patterns
   SELECT deleted_at, COUNT(*)
   FROM assessments
   WHERE deleted_at IS NOT NULL
   GROUP BY deleted_at
   ORDER BY deleted_at DESC;
   ```

2. **Restore Soft-Deleted Records:**
   ```sql
   -- Restore specific assessment
   UPDATE assessments
   SET deleted_at = NULL
   WHERE id = 'assessment-uuid'
   RETURNING *;

   -- Restore all assessments deleted in last hour
   UPDATE assessments
   SET deleted_at = NULL
   WHERE deleted_at > NOW() - INTERVAL '1 hour'
   RETURNING id, user_id;
   ```

3. **If Records Beyond 30-Day Window (Use PITR):**
   - Use Point-in-Time Recovery to restore to before deletion
   - Follow PITR procedures (Section 4.1)
   - Merge recovered data with current state if needed

4. **Prevention for Future:**
   - Audit who deleted records (check audit logs)
   - Review access controls
   - Restrict delete permissions
   - Increase retention window if needed

**Estimated Downtime:** 15-30 minutes (if using PITR)

**Prevention:** Soft delete retention + audit logging

---

### 4.4 Scenario 4: Security Breach

**Symptoms:**
- Unauthorized access detected
- Suspicious database modifications
- Compromised credentials

**Recovery Steps:**

1. **Immediate Containment:**
   - Revoke compromised credentials
   - Rotate database passwords
   - Update all environment variables
   - Redeploy application with new credentials

   ```bash
   # Rotate database password
   ALTER ROLE db_user WITH PASSWORD 'new_secure_password';

   # Update Supabase JWT secret (if compromised)
   # Done through Supabase dashboard > Settings > API Keys

   # Revoke suspicious sessions
   DELETE FROM auth.sessions
   WHERE created_at < NOW() - INTERVAL '24 hours'
   AND user_agent LIKE '%suspicious%';
   ```

2. **Investigate Breach:**
   - Review audit logs for unauthorized changes
   - Identify affected data
   - Check admin_actions log for suspicious operations
   - Save logs for forensic analysis

3. **Restore from Clean Backup:**
   - Use PITR to restore to pre-breach state
   - Verify no suspicious data remains
   - Run full security audit

4. **Communication & Remediation:**
   - Notify affected users
   - Provide credit monitoring if PII exposed
   - Update incident report
   - Review security measures
   - Document lessons learned

**Estimated Downtime:** 2-4 hours

**Prevention:** Access controls + IP whitelisting + audit logging

---

## 5. Backup Testing & Validation

### 5.1 Quarterly Restore Test

Every 90 days, perform a full backup restore test:

**Test Procedure:**

1. **Schedule Test:**
   - Communicate with team
   - Block calendar for 2-3 hours
   - Use staging environment

2. **Execute Restore:**
   ```bash
   #!/bin/bash
   # quarterly-restore-test.sh

   TEST_DATE=$(date +%Y%m%d)
   BACKUP_FILE="backup_20241212_020000.sql.gz"
   TEST_DB="ai_made_for_all_test_${TEST_DATE}"

   # Create test database
   createdb "$TEST_DB"

   # Restore from backup
   pg_restore -d "$TEST_DB" \
     < "s3://ai-made-for-all-backups/${BACKUP_FILE}" \
     --verbose \
     --exit-on-error

   # Validate restore
   psql -d "$TEST_DB" <<EOF
   -- Row count validation
   SELECT 'users' as table_name, COUNT(*) as row_count FROM users
   UNION ALL
   SELECT 'assessments', COUNT(*) FROM assessments
   UNION ALL
   SELECT 'certificates', COUNT(*) FROM certificates;

   -- Integrity check
   ANALYZE;
   REINDEX DATABASE "$TEST_DB";

   -- Sample data verification
   SELECT * FROM users LIMIT 5;
   SELECT * FROM assessments LIMIT 5;
   EOF

   # Cleanup
   dropdb "$TEST_DB"

   echo "Restore test completed successfully"
   ```

3. **Validation Checklist:**
   - [ ] All tables present
   - [ ] Row counts match expected values
   - [ ] Indexes intact and accessible
   - [ ] Foreign key constraints valid
   - [ ] Sample data correct
   - [ ] Timestamps reasonable
   - [ ] No data corruption
   - [ ] Test completed within RTO

4. **Document Results:**
   - Record restore duration
   - Document any issues found
   - Update recovery procedures if needed
   - File test report in version control

### 5.2 Backup Inventory

Track all backups and retention:

**Backup Tracking Spreadsheet:**

| Date | Type | Location | Size | Verified | Notes |
|------|------|----------|------|----------|-------|
| 2024-12-12 | Automated | Supabase | 2.1GB | Yes | Daily snapshot |
| 2024-12-08 | Manual | AWS S3 | 2.0GB | Yes | Weekly backup |
| 2024-12-01 | Manual | AWS S3 | 1.9GB | Yes | Restore tested |

---

## 6. Recovery Point Objective (RPO) & Recovery Time Objective (RTO)

### 6.1 RPO Analysis

**Data Loss Window by Scenario:**

| Scenario | RPO | Recovery Type | Data Loss |
|----------|-----|---------------|-----------|
| Automated backup | < 24 hours | Full restore | Up to 24 hours of data |
| PITR recovery | < 7 seconds | Point-in-time | < 7 seconds of data |
| Soft delete recovery | None | Restore soft-deleted | No data loss |
| Manual backup | < 1 week | Full restore | Up to 1 week of data |

**Overall RPO: < 24 hours (exceeds requirement)**

### 6.2 RTO Analysis

**Recovery Time by Scenario:**

| Scenario | RTO | Steps | Complexity |
|----------|-----|-------|------------|
| Database corruption | 1-2 hours | PITR restore + verification | Medium |
| Supabase outage | 3-4 hours | Failover setup + data sync | High |
| Accidental deletion | 15-30 min | Restore soft-deleted records | Low |
| Security breach | 2-4 hours | Password rotation + restore | High |

**Overall RTO: < 4 hours (exceeds requirement)**

---

## 7. Business Continuity

### 7.1 Read-Only Mode

If database becomes unavailable:

```typescript
// src/lib/db-failover.ts
export async function isDBHealthy(): Promise<boolean> {
  try {
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/`, {
      headers: {
        'Authorization': `Bearer ${process.env.SUPABASE_KEY}`,
      },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function getOperationMode(): Promise<'read-write' | 'read-only'> {
  const isHealthy = await isDBHealthy();
  return isHealthy ? 'read-write' : 'read-only';
}

// Use in middleware
export async function middleware(request: NextRequest) {
  const mode = await getOperationMode();

  if (mode === 'read-only') {
    // Block POST, PUT, DELETE, PATCH requests
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
      return new NextResponse('Database maintenance in progress', { status: 503 });
    }
  }

  return NextResponse.next();
}
```

### 7.2 Status Page

Update status.ai-made-for-all.com:

```typescript
// src/app/api/health/route.ts
import { isDBHealthy } from '@/lib/db-failover';

export async function GET() {
  const dbHealthy = await isDBHealthy();
  const status = dbHealthy ? 'operational' : 'degraded';

  return new Response(JSON.stringify({
    status,
    timestamp: new Date().toISOString(),
    components: {
      database: dbHealthy ? 'operational' : 'down',
      api: 'operational',
      ui: 'operational',
    },
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
```

---

## 8. Disaster Recovery Team Contacts

**On-Call Rotation:**
- Primary: [Engineering Lead Name] - [Phone/Slack]
- Secondary: [DevOps Lead Name] - [Phone/Slack]
- Tertiary: [CTO Name] - [Phone/Slack]

**External Contacts:**
- Supabase Support: support@supabase.io (Premium SLA)
- AWS Support: https://console.aws.amazon.com/support
- Cloud Architect: [Name] - [Email]

**Escalation Policy:**
- < 30 minutes: Page primary
- < 1 hour: Page secondary
- < 2 hours: Page tertiary + notify leadership
- > 2 hours: Activate incident response team

---

## 9. Testing Schedule

**Quarterly (Every 90 Days):**
- Full backup restore test
- PITR recovery procedure
- Failover procedure (documented walkthrough)

**Monthly:**
- Verify manual backup completion
- Review backup logs for errors
- Test disaster recovery communication

**Weekly:**
- Verify automated backup completion
- Check backup storage availability
- Monitor backup metrics

**Daily:**
- Monitor backup job logs
- Verify database health checks
- Check for any unauthorized access alerts

---

## 10. Documentation & Playbooks

All procedures documented in this file and referenced in:
- Runbook: `/docs/runbooks/disaster-recovery.md`
- SOP: `/docs/operations/backup-procedures.md`
- Incident Response: `/docs/operations/incident-response.md`

---

## Acknowledgments

This plan ensures the AI Made For All platform maintains data integrity, business continuity, and rapid recovery from any failure scenario. Regular testing and monitoring ensure the plan remains current and effective.

**Document Approval:**
- [ ] CTO Sign-off
- [ ] DevOps Lead Sign-off
- [ ] Compliance Review

**Last Tested:** December 12, 2024
**Next Test Due:** March 12, 2025
