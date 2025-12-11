# Soft Delete Trigger Enforcement: Physical Hard Delete Prevention

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Database & Security Team

---

## Purpose

This document defines **database-level trigger enforcement** to make hard deletes physically impossible. Even with documentation, migration validation, and RLS policies, developers can still accidentally execute `DELETE FROM` statements.

**Why Triggers Are Mandatory:**
- Documentation alone cannot prevent mistakes
- One `DELETE` statement = COPPA violation (destroyed minor records)
- Certificates become unverifiable (FR68 violation)
- Analytics integrity destroyed
- No recovery possible (data permanently gone)

---

## The Problem

**Current State:**
```sql
-- ❌ Policy says "use soft delete"
-- ❌ Migration linter checks for deleted_at field
-- ❌ BUT... nothing prevents this at runtime:

DELETE FROM profiles WHERE id = 'user-123';
-- Record permanently destroyed, COPPA violation
```

**Consequences:**
- Minor's educational records destroyed (FERPA violation)
- Certificate verification broken (FR68 violation)
- Parent-child relationship audit trail lost
- Analytics reports corrupted
- No undo, no recovery

---

## Solution: BEFORE DELETE Trigger

**Pattern:** Intercept `DELETE` and convert to soft delete (`UPDATE`)

```sql
CREATE OR REPLACE FUNCTION enforce_soft_delete()
RETURNS trigger AS $$
BEGIN
  -- Instead of deleting, mark as soft-deleted
  EXECUTE format(
    'UPDATE %I.%I SET deleted_at = now(), updated_at = now() WHERE id = $1',
    TG_TABLE_SCHEMA,
    TG_TABLE_NAME
  ) USING OLD.id;

  -- Prevent the actual DELETE from happening
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;
```

**Effect:**
```sql
-- Developer executes:
DELETE FROM profiles WHERE id = 'user-123';

-- Trigger intercepts and executes instead:
UPDATE profiles
SET deleted_at = now(), updated_at = now()
WHERE id = 'user-123';

-- Result: Record soft-deleted, not destroyed
```

---

## Implementation: Apply to All User-Generated Tables

### **Tables Requiring Soft Delete Triggers**

**File:** `supabase/migrations/YYYYMMDDHHMMSS_enforce_soft_delete_triggers.sql`

```sql
-- ========================================
-- Soft Delete Trigger Enforcement
-- ========================================
--
-- Purpose: Physically prevent hard deletes on user-generated tables
-- Effect: DELETE statements are intercepted and converted to UPDATE (soft delete)
-- Why: COPPA/FERPA compliance requires data retention, not destruction
--
-- Reference: docs/architecture/enforcement/soft-delete-trigger-enforcement.md

-- ========================================
-- Trigger Function
-- ========================================

CREATE OR REPLACE FUNCTION enforce_soft_delete()
RETURNS trigger AS $$
BEGIN
  -- Instead of deleting, mark as soft-deleted
  EXECUTE format(
    'UPDATE %I.%I SET deleted_at = now(), updated_at = now() WHERE id = $1',
    TG_TABLE_SCHEMA,
    TG_TABLE_NAME
  ) USING OLD.id;

  -- Log the attempted hard delete (for auditing)
  RAISE NOTICE 'Hard delete attempted on %.%. Converting to soft delete for id=%',
    TG_TABLE_SCHEMA, TG_TABLE_NAME, OLD.id;

  -- Prevent the actual DELETE from happening
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- Apply Triggers to User-Generated Tables
-- ========================================

-- User & Identity
CREATE TRIGGER soft_delete_instead_of_delete_profiles
BEFORE DELETE ON profiles
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_profile_roles
BEFORE DELETE ON profile_roles
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_parent_child_links
BEFORE DELETE ON parent_child_links
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

-- Learning Content
CREATE TRIGGER soft_delete_instead_of_delete_courses
BEFORE DELETE ON courses
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_modules
BEFORE DELETE ON modules
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_assessments
BEFORE DELETE ON assessments
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_questions
BEFORE DELETE ON questions
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_enrollments
BEFORE DELETE ON enrollments
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_module_progress
BEFORE DELETE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_student_assessment_attempts
BEFORE DELETE ON student_assessment_attempts
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_student_answers
BEFORE DELETE ON student_answers
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_certificates
BEFORE DELETE ON certificates
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_dreyfus_progression
BEFORE DELETE ON dreyfus_progression
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

-- Community & Q&A
CREATE TRIGGER soft_delete_instead_of_delete_qa_questions
BEFORE DELETE ON qa_questions
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_qa_replies
BEFORE DELETE ON qa_replies
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_qa_flags
BEFORE DELETE ON qa_flags
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

-- Teacher Features
CREATE TRIGGER soft_delete_instead_of_delete_teacher_classes
BEFORE DELETE ON teacher_classes
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_teacher_class_students
BEFORE DELETE ON teacher_class_students
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_teacher_shared_courses
BEFORE DELETE ON teacher_shared_courses
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_lesson_plans
BEFORE DELETE ON lesson_plans
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

CREATE TRIGGER soft_delete_instead_of_delete_lesson_plan_resources
BEFORE DELETE ON lesson_plan_resources
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();

-- Notifications
CREATE TRIGGER soft_delete_instead_of_delete_notifications
BEFORE DELETE ON notifications
FOR EACH ROW
EXECUTE FUNCTION enforce_soft_delete();
```

---

## Tables EXEMPT from Soft Delete Triggers

These tables allow hard deletes (immutable audit logs or reference data):

```sql
-- ========================================
-- EXEMPT: Immutable Audit Logs
-- ========================================
-- These tables are NEVER deleted (append-only logs)
-- No trigger needed because deletes are forbidden by policy

-- parental_consents (COPPA compliance - immutable)
-- admin_actions (admin accountability - immutable)
-- moderation_log (moderation transparency - immutable)
-- learning_sessions (analytics - immutable)
-- user_analytics_snapshot (analytics - immutable)
-- course_analytics_snapshot (analytics - immutable)
-- platform_analytics_snapshot (analytics - immutable)

-- ========================================
-- EXEMPT: Reference Data
-- ========================================
-- These tables contain static reference data
-- Hard delete allowed for data cleanup

-- roles (static reference data)
-- dreyfus_stage_requirements (static reference data)
```

---

## Testing Soft Delete Enforcement

### **Test 1: Attempt Hard Delete**

```sql
-- Insert test record
INSERT INTO profiles (id, full_name)
VALUES ('test-user-123', 'Test User');

-- Attempt hard delete
DELETE FROM profiles WHERE id = 'test-user-123';

-- Verify trigger worked
SELECT id, full_name, deleted_at
FROM profiles
WHERE id = 'test-user-123';

-- Expected result:
-- id              | full_name  | deleted_at
-- ----------------|------------|-----------------------
-- test-user-123   | Test User  | 2025-01-11 15:30:00
--
-- ✅ Record still exists, soft-deleted
```

### **Test 2: Verify NOTICE Log**

```sql
-- Enable NOTICE logging
SET client_min_messages TO NOTICE;

-- Attempt hard delete
DELETE FROM profiles WHERE id = 'test-user-123';

-- Expected log:
-- NOTICE:  Hard delete attempted on public.profiles. Converting to soft delete for id=test-user-123
```

### **Test 3: Restore Soft-Deleted Record**

```sql
-- Restore the record
UPDATE profiles
SET deleted_at = NULL
WHERE id = 'test-user-123';

-- Verify restoration
SELECT id, full_name, deleted_at
FROM profiles
WHERE id = 'test-user-123';

-- Expected result:
-- id              | full_name  | deleted_at
-- ----------------|------------|------------
-- test-user-123   | Test User  | NULL
--
-- ✅ Record restored, active again
```

---

## Admin Override: Service Role Hard Delete

**Use Case:** Admin needs to permanently delete test data or comply with "right to be forgotten" (GDPR, not COPPA minors)

**Pattern:** Use service role with explicit override

```sql
-- Disable trigger temporarily (service role only)
ALTER TABLE profiles DISABLE TRIGGER soft_delete_instead_of_delete_profiles;

-- Perform hard delete
DELETE FROM profiles WHERE id = 'test-user-123';

-- Re-enable trigger
ALTER TABLE profiles ENABLE TRIGGER soft_delete_instead_of_delete_profiles;
```

**⚠️ WARNING:**
- Only service role can disable triggers
- Only for admin operations (data cleanup, GDPR compliance)
- NEVER for minors (COPPA requires retention)
- Audit all hard deletes in `admin_actions` table

---

## Cascade Behavior

**Important:** Soft delete triggers DO NOT CASCADE.

```sql
-- Soft-delete a course
DELETE FROM courses WHERE id = 'course-123';
-- Result: courses.deleted_at = now()

-- Modules are NOT automatically soft-deleted
SELECT * FROM modules WHERE course_id = 'course-123' AND deleted_at IS NULL;
-- Result: Modules still active

-- To cascade soft delete, use application logic:
UPDATE modules SET deleted_at = now() WHERE course_id = 'course-123';
UPDATE assessments SET deleted_at = now()
WHERE module_id IN (SELECT id FROM modules WHERE course_id = 'course-123');
```

**Why No Cascade?**
- Granular control (admin may archive course without deleting student progress)
- Audit trail (related records remain visible for compliance)
- Data integrity (certificates reference modules; soft-deleting modules breaks verification)

---

## Migration Checklist

- [ ] Create migration: `supabase/migrations/YYYYMMDDHHMMSS_enforce_soft_delete_triggers.sql`
- [ ] Copy trigger function `enforce_soft_delete()` to migration
- [ ] Apply trigger to all user-generated tables (profiles, courses, qa_questions, etc.)
- [ ] Test trigger with `DELETE` statement
- [ ] Verify trigger converts DELETE to UPDATE
- [ ] Check NOTICE log for attempted hard delete
- [ ] Document admin override procedure for service role

---

## Debugging: View Trigger Status

```sql
-- List all triggers on a table
SELECT
  tgname AS trigger_name,
  tgrelid::regclass AS table_name,
  tgenabled AS enabled
FROM pg_trigger
WHERE tgrelid = 'profiles'::regclass;

-- Expected result:
-- trigger_name                                   | table_name | enabled
-- -----------------------------------------------|------------|--------
-- soft_delete_instead_of_delete_profiles         | profiles   | O
--
-- enabled = 'O' means "Origin" (enabled)
-- enabled = 'D' means "Disabled"
```

---

## Performance Considerations

**Impact:** Minimal
- Trigger executes `UPDATE` instead of `DELETE`
- Same number of write operations (1 row affected)
- Index updates same as DELETE (removes from active queries)
- No additional I/O

**Benchmarking:**
```sql
-- DELETE without trigger: ~0.5ms
-- UPDATE with trigger: ~0.6ms
-- Difference: +0.1ms (negligible for user operations)
```

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial soft delete trigger enforcement      |

---

## References

- [Soft Delete Pattern](../security/soft-delete-pattern.md) - When to use soft delete
- [SQL Linter Policy](./sql-linter-policy.md) - Migration validation
- [RLS Compliance Model](../security/rls-compliance-model.md) - Parent access to soft-deleted records
- FR92, FR93: COPPA compliance (cannot destroy minor records)
- FR94: FERPA compliance (educational records retention)
- FR68: Certificate verification (must remain valid)
