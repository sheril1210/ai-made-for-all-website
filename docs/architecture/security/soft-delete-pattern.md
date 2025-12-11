# Soft Delete Pattern

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Security & Compliance Team

---

## Purpose

This document defines the **soft delete pattern** for the ai-made-for-all platform. Soft delete marks records as deleted (`deleted_at` timestamp) instead of permanently removing them from the database.

**Why Soft Delete is Mandatory:**
- **COPPA Compliance (FR92, FR93)**: Cannot destroy minor user records
- **FERPA Compliance (FR94)**: Educational records must be retained
- **Certificate Verification (FR68)**: Certificates must remain verifiable even if user deactivates account
- **Moderation Audit (FR102)**: Q&A moderation requires complete history
- **Analytics Integrity**: Historical data cannot disappear (breaks trend reports)
- **Parent-Child Relationships**: Must remain auditable even after account closure

---

## Soft Delete Standard

### Field Definition
All user-generated tables **MUST** include:

```sql
deleted_at TIMESTAMPTZ DEFAULT NULL
```

**Rules:**
- `NULL` = Active record
- `NOT NULL` = Deleted record (timestamp of deletion)
- **Never use boolean** (`is_deleted BOOLEAN`) - timestamps provide audit trail

---

### SQL Pattern

**Soft Delete a Record:**
```sql
UPDATE table_name
SET deleted_at = now()
WHERE id = <record_id>;
```

**Restore a Soft-Deleted Record:**
```sql
UPDATE table_name
SET deleted_at = NULL
WHERE id = <record_id>;
```

**Query Only Active Records:**
```sql
SELECT * FROM table_name
WHERE deleted_at IS NULL;
```

---

## Tables Requiring Soft Delete

### ✅ User-Generated Data Tables

These tables **MUST** have `deleted_at`:

| Table Name                     | Why Soft Delete Required                           |
|--------------------------------|---------------------------------------------------|
| `profiles`                     | COPPA/FERPA - user records must be retained       |
| `enrollments`                  | Educational records (FERPA)                       |
| `student_assessment_attempts`  | Academic performance records (FERPA)              |
| `student_answers`              | Assessment submissions (FERPA)                    |
| `certificates`                 | Must remain verifiable (FR68)                     |
| `dreyfus_progression`          | Skill tracking history                            |
| `module_progress`              | Learning activity records                         |
| `qa_questions`                 | Q&A moderation audit trail (FR102)                |
| `qa_replies`                   | Q&A moderation audit trail (FR102)                |
| `qa_flags`                     | Moderation records                                |
| `courses`                      | Course history (referenced by certificates)       |
| `modules`                      | Module history (referenced by progress)           |
| `assessments`                  | Assessment history (referenced by attempts)       |
| `questions`                    | Question history (referenced by answers)          |
| `teacher_classes`              | Class records (teacher accountability)            |
| `teacher_class_students`       | Student-class membership history                  |
| `teacher_shared_courses`       | Course sharing history                            |
| `lesson_plans`                 | Lesson plan archive                               |
| `lesson_plan_resources`        | Resource archive                                  |
| `notifications`                | Notification history (user can delete)            |
| `profile_roles`                | Role assignment history                           |
| `parent_child_links`           | Parent-child relationship audit trail             |

---

## Tables **EXEMPT** from Soft Delete

These tables are **immutable audit logs** or **reference data** (no updates, no deletes):

| Table Name                   | Why NO Soft Delete                                |
|------------------------------|--------------------------------------------------|
| `roles`                      | Reference data (static: student, teacher, etc.)   |
| `dreyfus_stage_requirements` | Reference data (static stage definitions)         |
| `parental_consents`          | **Immutable audit log** (COPPA compliance)        |
| `admin_actions`              | **Immutable audit log** (admin accountability)    |
| `moderation_log`             | **Immutable audit log** (moderation transparency) |
| `learning_sessions`          | **Analytics data** (time-on-task, never deleted)  |
| `user_analytics_snapshot`    | **Analytics snapshot** (immutable, append-only)   |
| `course_analytics_snapshot`  | **Analytics snapshot** (immutable, append-only)   |
| `platform_analytics_snapshot`| **Analytics snapshot** (immutable, append-only)   |
| `resource_downloads`         | **Analytics log** (download tracking)             |

**Why Immutable?**
- **Audit Compliance**: Cannot modify or delete evidence logs (FR102)
- **Analytics Integrity**: Historical snapshots must remain accurate
- **Legal Protection**: Parental consents cannot be altered after creation (COPPA)

---

## RLS Policies with Soft Delete Enforcement

All RLS policies **MUST** include `deleted_at IS NULL` to hide soft-deleted records from normal users.

### Standard Pattern

```sql
-- Example: Students can read their own active profiles
CREATE POLICY profiles_select_self ON profiles
FOR SELECT
USING (auth.uid() = id AND deleted_at IS NULL);
```

**Exception: Parent and Admin Compliance Access**
- Parents can see soft-deleted child records (see [RLS Compliance Model](./rls-compliance-model.md))
- Admins can see all soft-deleted records for auditing

```sql
-- Parent compliance access (includes soft-deleted)
CREATE POLICY profiles_select_parent ON profiles
FOR SELECT
USING (is_parent_of(auth.uid(), id));

-- Admin full access (includes soft-deleted)
CREATE POLICY profiles_select_admin ON profiles
FOR SELECT
USING (is_admin(auth.uid()));
```

---

## Cascade Behavior

### ⚠️ Important: Soft Delete Does NOT Cascade

When a parent record is soft-deleted, child records are **NOT automatically soft-deleted**.

**Example:**
```sql
-- Soft-delete a course
UPDATE courses SET deleted_at = now() WHERE id = 'course-123';

-- Modules, assessments, questions are NOT soft-deleted
-- They remain active unless explicitly soft-deleted
```

**Why?**
- **Granular Control**: Admins may archive a course without deleting student progress
- **Audit Trail**: Related records remain visible for compliance
- **Data Integrity**: Certificates reference modules; soft-deleting modules would break certificate verification

### Handling Cascade Manually

If you need to "archive" related records, use application logic:

```sql
-- Archive a course and all related content
UPDATE courses SET deleted_at = now() WHERE id = 'course-123';
UPDATE modules SET deleted_at = now() WHERE course_id = 'course-123';
UPDATE assessments SET deleted_at = now() WHERE module_id IN (SELECT id FROM modules WHERE course_id = 'course-123');
```

---

## Hard Delete (Foreign Key CASCADE)

Database foreign keys use `ON DELETE CASCADE` for **referential integrity**, but this only triggers on **hard delete** (which we never do for user data).

```sql
-- Example FK with CASCADE (only for hard delete)
ALTER TABLE enrollments
ADD CONSTRAINT fk_user
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
```

**When Hard Delete Happens:**
- **Never in production** for user-generated data
- Only in development/testing (clearing test data)
- Migrations that restructure tables (with backup)

**Effect:**
If a `profiles` row is **hard deleted**, all related `enrollments` are automatically hard deleted. This is why we use **soft delete** instead.

---

## Soft Delete in Application Code

### TypeScript Helper Function

```typescript
// lib/db/soft-delete.ts

export async function softDelete(
  supabase: SupabaseClient,
  table: string,
  id: string
): Promise<void> {
  const { error } = await supabase
    .from(table)
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    throw new Error(`Soft delete failed: ${error.message}`);
  }
}

export async function restore(
  supabase: SupabaseClient,
  table: string,
  id: string
): Promise<void> {
  const { error } = await supabase
    .from(table)
    .update({ deleted_at: null })
    .eq('id', id);

  if (error) {
    throw new Error(`Restore failed: ${error.message}`);
  }
}
```

**Usage:**
```typescript
// Soft delete a course
await softDelete(supabase, 'courses', courseId);

// Restore a course
await restore(supabase, 'courses', courseId);
```

---

### React Query Hook

```typescript
// hooks/useSoftDelete.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { softDelete } from '@/lib/db/soft-delete';

export function useSoftDelete(table: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => softDelete(supabaseClient, table, id),
    onSuccess: () => {
      // Invalidate queries to refetch without deleted record
      queryClient.invalidateQueries({ queryKey: [table] });
    },
  });
}

// Usage in component
const { mutate: deleteCourse } = useSoftDelete('courses');
deleteCourse(courseId);
```

---

## Querying Active Records

### Always Filter by `deleted_at IS NULL`

**Bad (returns soft-deleted records):**
```sql
SELECT * FROM courses WHERE id = 'course-123';
```

**Good (returns only active records):**
```sql
SELECT * FROM courses WHERE id = 'course-123' AND deleted_at IS NULL;
```

---

### Supabase Client Query

```typescript
// Fetch only active courses
const { data: courses } = await supabase
  .from('courses')
  .select('*')
  .is('deleted_at', null);
```

---

### Index for Performance

Add database index on `deleted_at` for efficient filtering:

```sql
CREATE INDEX idx_courses_deleted_at ON courses(deleted_at);
CREATE INDEX idx_enrollments_deleted_at ON enrollments(deleted_at);
-- Repeat for all tables with soft delete
```

**Why?**
- Queries with `WHERE deleted_at IS NULL` become fast lookups
- Reduces full table scans

---

## Admin "Undelete" Interface

Admins need a UI to restore soft-deleted records.

### Example: Restore Deleted Course

```typescript
// Admin restores a course
async function handleRestoreCourse(courseId: string) {
  const { error } = await supabase
    .from('courses')
    .update({ deleted_at: null })
    .eq('id', courseId);

  if (!error) {
    toast.success('Course restored successfully');
  }
}
```

**Admin UI:**
- `/admin/courses?filter=deleted` - Show soft-deleted courses
- "Restore" button next to each deleted course
- Confirmation modal: "Are you sure you want to restore this course?"

---

## Certificate Edge Case

**Problem:** A student earns a certificate, then soft-deletes their account. The certificate must remain **publicly verifiable** (FR68).

**Solution:**

1. **Certificates are never soft-deleted when user is soft-deleted.**
2. **Certificate verification API ignores user's `deleted_at` status.**

```sql
-- Certificate verification query
SELECT
  certificate_number,
  full_name,
  course_title,
  issued_date
FROM certificates
WHERE certificate_number = 'AIFA-2025-A3F2B7'
  AND deleted_at IS NULL  -- Certificate not deleted
  AND is_revoked = FALSE; -- Certificate not revoked

-- User's deleted_at status is IRRELEVANT for verification
```

**Why This Works:**
- Certificate is a **historical record** (immutable snapshot of achievement)
- Even if user deletes account, their accomplishment remains verifiable
- This is similar to academic transcripts (schools keep records even after student leaves)

---

## Developer Mistakes to Avoid

### ❌ Mistake 1: Forgetting `deleted_at IS NULL` in Queries

```sql
-- BAD: Returns soft-deleted records
SELECT * FROM courses WHERE status = 'published';
```

**Fix:**
```sql
-- GOOD: Only returns active published courses
SELECT * FROM courses WHERE status = 'published' AND deleted_at IS NULL;
```

---

### ❌ Mistake 2: Hard-Deleting User Data

```typescript
// BAD: Permanently deletes record
await supabase.from('profiles').delete().eq('id', userId);
```

**Fix:**
```typescript
// GOOD: Soft deletes record
await supabase
  .from('profiles')
  .update({ deleted_at: new Date().toISOString() })
  .eq('id', userId);
```

---

### ❌ Mistake 3: Using Boolean Instead of Timestamp

```sql
-- BAD: Boolean doesn't provide audit trail
ALTER TABLE courses ADD COLUMN is_deleted BOOLEAN DEFAULT FALSE;
```

**Fix:**
```sql
-- GOOD: Timestamp provides when record was deleted
ALTER TABLE courses ADD COLUMN deleted_at TIMESTAMPTZ DEFAULT NULL;
```

---

### ❌ Mistake 4: Cascading Soft Deletes Without Consideration

```sql
-- BAD: Auto-soft-deletes all enrollments when course is deleted
-- (Breaks student's learning history)
CREATE TRIGGER cascade_soft_delete ...
```

**Fix:**
- Don't cascade soft deletes automatically
- Use application logic to decide what should be archived
- Student records should remain even if course is archived

---

## Testing Checklist

When implementing soft delete, test the following:

- [ ] Soft-deleted records do not appear in normal queries (`deleted_at IS NULL`)
- [ ] Admins can view soft-deleted records (`/admin/courses?filter=deleted`)
- [ ] Admins can restore soft-deleted records (`UPDATE deleted_at = NULL`)
- [ ] Parents can see soft-deleted child records (compliance access)
- [ ] Certificates remain verifiable even if user account is soft-deleted
- [ ] Foreign key cascades do not trigger on soft delete (only on hard delete)
- [ ] Indexes on `deleted_at` improve query performance
- [ ] Analytics queries exclude soft-deleted records (unless historical analysis)

---

## Migration Template

Use this template when adding soft delete to an existing table:

```sql
-- Add deleted_at column
ALTER TABLE table_name
ADD COLUMN deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Add index for performance
CREATE INDEX idx_table_name_deleted_at ON table_name(deleted_at);

-- Update RLS policies to filter deleted_at IS NULL
DROP POLICY IF EXISTS table_name_select_policy ON table_name;
CREATE POLICY table_name_select_policy ON table_name
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Add admin override policy (see all records including deleted)
CREATE POLICY table_name_select_admin ON table_name
FOR SELECT
USING (is_admin(auth.uid()));
```

---

## Version History

| Version | Date       | Changes                               |
|---------|------------|---------------------------------------|
| 1.0     | 2025-01-11 | Initial soft delete pattern documentation |

---

## References

- [RLS Compliance Model](./rls-compliance-model.md) - Parent access to soft-deleted records
- [Field-Level Access Matrix](./field-level-access-matrix.md) - Who can update `deleted_at`
- FR92, FR93: COPPA compliance (cannot destroy minor records)
- FR94: FERPA compliance (educational records retention)
- FR68: Certificate verification (must remain valid)
- FR102: Moderation audit trail
