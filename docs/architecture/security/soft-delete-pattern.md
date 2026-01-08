# Soft Delete Pattern

## Overview

The soft delete pattern is a critical database design requirement for AI Made For All. Instead of physically removing records from the database, we mark them as deleted by setting a timestamp. This approach ensures data integrity, compliance with educational regulations (COPPA/FERPA), and maintains a complete audit trail for moderation and analytics.

## Implementation Standard

All user-generated tables **MUST** include the following column:

```sql
deleted_at TIMESTAMPTZ DEFAULT NULL;
```

- **NULL**: The record is active and visible to normal users.
- **NOT NULL**: The record is "soft-deleted" (contains the timestamp of deletion).

## Why Soft Delete is Mandatory

| Reason | Description |
| :--- | :--- |
| **COPPA/FERPA Compliance** | We cannot permanently destroy minor user records or educational data that might be needed for compliance audits. |
| **Certificate Verification** | Certificates issued to students must remain verifiable even if the enrollment or course is "deleted" by the user. |
| **Moderation Audit** | Q&A moderation requires a complete history of posts, even those removed from public view, to track behavioral patterns. |
| **Analytics Integrity** | Historical progress and engagement data must remain intact for accurate trend analysis. |
| **Parent-Child Links** | Relationships between parents and children must remain auditable for legal and safety reasons. |

## Query Patterns

### Selecting Active Records
Always filter for active records in application logic and standard RLS policies.
```sql
SELECT * FROM table_name WHERE deleted_at IS NULL;
```

### Soft Delete Operation
Update the `deleted_at` column instead of using the `DELETE` command.
```sql
UPDATE table_name SET deleted_at = now() WHERE id = <id>;
```

### Restore Operation
To undo a deletion, set the column back to `NULL`.
```sql
UPDATE table_name SET deleted_at = NULL WHERE id = <id>;
```

## RLS Policy Pattern

Normal users should only see active records. Admins should be able to see all records, including deleted ones, for auditing and recovery.

```sql
-- Normal users (see active only)
CREATE POLICY select_active ON table_name
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Admin override (see deleted for audit)
CREATE POLICY select_admin ON table_name
FOR SELECT
USING (is_admin(auth.uid()));
```

## Table Classifications

### Tables Requiring Soft Delete
- `profiles`
- `enrollments`
- `certificates`
- `qa_questions`
- `qa_answers`
- `student_progress`
- `assessments`

### Tables EXEMPT from Soft Delete
- **Reference Data**: `roles`, `dreyfus_stage_requirements` (static or versioned)
- **Immutable Audit Logs**: `parental_consents`, `admin_actions`, `moderation_log`
- **Analytics Snapshots**: `user_analytics_snapshot`, `learning_sessions`

## Code Review Checklist

When reviewing a PR that adds or modifies database tables, ensure:
- [ ] User-generated tables include `deleted_at TIMESTAMPTZ DEFAULT NULL`.
- [ ] SELECT policies for normal users include `AND deleted_at IS NULL`.
- [ ] UPDATE/DELETE policies are correctly restricted.
- [ ] Indexes exist on `deleted_at` where performance is critical for filtered lookups.
- [ ] Migration comments explicitly reference the Soft Delete Pattern.
