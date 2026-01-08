# Story 2.12: Universal Soft Delete Pattern & Documentation [COMPLETED]

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **developer**,
I want **a documented soft delete pattern with best practices**,
So that **all future tables follow consistent soft delete practices for compliance and data integrity**.

## Acceptance Criteria

**Given** The foundational database schema exists with soft delete implementation
**When** I document the soft delete pattern
**Then** The soft delete pattern is documented with key requirements:

### Implementation Standard:
- All user-generated tables MUST include: `deleted_at TIMESTAMPTZ DEFAULT NULL`
- NULL = active, NOT NULL = deleted (timestamp of deletion)

### Query Pattern:
```sql
-- Always filter active records
SELECT * FROM table_name WHERE deleted_at IS NULL;

-- Soft delete operation
UPDATE table_name SET deleted_at = now() WHERE id = <id>;

-- Restore operation
UPDATE table_name SET deleted_at = NULL WHERE id = <id>;
```

### RLS Policy Pattern:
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

### Why Soft Delete is Mandatory:
- COPPA/FERPA Compliance: Cannot destroy minor user records or educational data
- Certificate Verification: Certificates must remain verifiable
- Moderation Audit: Q&A moderation requires complete history
- Analytics Integrity: Historical data cannot disappear
- Parent-Child Relationships: Links must remain auditable

### Tables Requiring Soft Delete:
- User-generated data: profiles, enrollments, certificates, qa_questions, etc.

### Tables EXEMPT from Soft Delete:
- Reference data: roles, dreyfus_stage_requirements
- Immutable audit logs: parental_consents, admin_actions, moderation_log
- Analytics snapshots: user_analytics_snapshot, learning_sessions

**And** RLS policies enforce soft delete invisibility for normal users
**And** Admins can view and restore soft-deleted records
**And** Migration comments reference the pattern
**And** Code review checklist includes soft delete verification

## Requirements Covered

- AR34: Soft Deletes Pattern for compliance audit trail
- FR92-94: COPPA/FERPA compliance requirements
- FR102: Log moderation actions for audit

## Implementation Notes

- Create documentation: `docs/architecture/security/soft-delete-pattern.md`
- Document standard patterns
- Create code review checklist
- Update migration templates
