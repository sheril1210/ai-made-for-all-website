# Field-Level Access Matrix

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Security & Architecture Team

---

## Purpose

This document defines **column-level permissions** for every table in the ai-made-for-all platform. It ensures that users can only read, insert, or update the specific fields they are authorized to access, preventing privilege escalation and accidental data exposure.

**Why This Matters:**
- Students cannot update their own `dreyfus_stage` or `role`
- Teachers cannot modify parental consents or student personal data
- Parents cannot alter child academic performance or assessment results
- Only the `service` role (background jobs, system operations) can modify critical system fields

---

## How to Read This Matrix

For each table and column, permissions are defined as arrays of roles:

```json
{
  "column_name": {
    "select": ["role1", "role2"],  // Who can read this column
    "insert": ["role1"],            // Who can write this column on INSERT
    "update": ["role1"]             // Who can modify this column on UPDATE
  }
}
```

**Special Role Keywords:**
- `"all"`: Any authenticated user
- `"self"`: The user owns this row (e.g., `user_id = auth.uid()`)
- `"parent"`: Parent of the student (via `parent_child_links`)
- `"teacher"`: Teacher assigned to this student's class
- `"admin"`: User with admin role
- `"service"`: Service role (background jobs, system functions)
- `"none"`: No one (column is forbidden for this operation)

---

## Global Rules

1. **Default Deny**: If a column is not listed for an operation, access is **denied**.
2. **Service Role Override**: The `service` role can always access any column (used for background jobs, triggers, migrations).
3. **Immutable Fields**: Columns with `"update": ["none"]` cannot be modified after creation (e.g., `id`, `created_at`, `user_id`).
4. **Soft Delete Visibility**: `deleted_at` is only visible to `admin` and `service` roles. Standard users never see soft-deleted records.

---

## Field-Level Access Matrix

### 1. `profiles`

User profile information with role-based access control.

```json
{
  "profiles": {
    "columns": {
      "id": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "full_name": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["self"]
      },
      "avatar_url": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["self"]
      },
      "email": {
        "select": ["self", "admin"],
        "insert": ["service"],
        "update": ["self"]
      },
      "date_of_birth": {
        "select": ["self", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "age_group": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "created_at": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "updated_at": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "deleted_at": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["service"]
      }
    }
  }
}
```

**Notes:**
- `email` and `date_of_birth` are **private** (only `self` and `admin` can read)
- Parents can see `full_name` and `avatar_url` of their children
- `age_group` is calculated and managed by the system (not user-editable)

---

### 2. `parental_consents`

Immutable audit log for COPPA compliance. Once created, cannot be modified.

```json
{
  "parental_consents": {
    "columns": {
      "id": {
        "select": ["self", "parent", "admin"],
        "insert": ["self", "parent"],
        "update": ["none"]
      },
      "child_id": {
        "select": ["parent", "admin"],
        "insert": ["parent"],
        "update": ["none"]
      },
      "parent_id": {
        "select": ["parent", "admin"],
        "insert": ["parent"],
        "update": ["none"]
      },
      "consent_type": {
        "select": ["parent", "admin"],
        "insert": ["parent"],
        "update": ["none"]
      },
      "method": {
        "select": ["parent", "admin"],
        "insert": ["parent"],
        "update": ["none"]
      },
      "verified_at": {
        "select": ["parent", "admin"],
        "insert": ["parent"],
        "update": ["none"]
      },
      "ip_address": {
        "select": ["admin"],
        "insert": ["parent"],
        "update": ["none"]
      },
      "user_agent": {
        "select": ["admin"],
        "insert": ["parent"],
        "update": ["none"]
      },
      "created_at": {
        "select": ["parent", "admin"],
        "insert": ["service"],
        "update": ["none"]
      }
    }
  }
}
```

**Notes:**
- **Immutable**: No `UPDATE` allowed on any column
- `ip_address` and `user_agent` are audit-only (admin visibility)
- No `deleted_at` field (consent records are never deleted per COPPA/FERPA)

---

### 3. `enrollments`

Course enrollment records with system-managed progress tracking.

```json
{
  "enrollments": {
    "columns": {
      "id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "user_id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "course_id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "status": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "progress_percentage": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "enrolled_at": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["none"]
      },
      "completed_at": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "deleted_at": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["service"]
      }
    }
  }
}
```

**Notes:**
- Students can **enroll** (INSERT), but cannot modify `status` or `progress_percentage`
- Progress is calculated by the system based on module completion
- Teachers can view enrollments for their classes (via RLS policy)

---

### 4. `student_assessment_attempts`

Assessment submissions with teacher-graded results.

```json
{
  "student_assessment_attempts": {
    "columns": {
      "id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "user_id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "assessment_id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "attempt_number": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["self"],
        "update": ["service"]
      },
      "status": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "score": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "passed": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "started_at": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["none"]
      },
      "submitted_at": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["none"]
      },
      "deleted_at": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["service"]
      }
    }
  }
}
```

**Notes:**
- `score` and `passed` are set by the grading system (auto-grading or teacher)
- Parents see score and pass/fail status, but NOT raw answers (see masked views)

---

### 5. `student_answers`

Individual answers within assessment attempts.

```json
{
  "student_answers": {
    "columns": {
      "id": {
        "select": ["self", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "attempt_id": {
        "select": ["self", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "question_id": {
        "select": ["self", "teacher", "admin"],
        "insert": ["self"],
        "update": ["none"]
      },
      "answer_text": {
        "select": ["self", "teacher", "admin"],
        "insert": ["self"],
        "update": ["self"]
      },
      "answer_file_url": {
        "select": ["self", "teacher", "admin"],
        "insert": ["self"],
        "update": ["self"]
      },
      "is_correct": {
        "select": ["self", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "points_awarded": {
        "select": ["self", "teacher", "admin"],
        "insert": ["service"],
        "update": ["teacher", "service"]
      },
      "feedback": {
        "select": ["self", "teacher", "admin"],
        "insert": ["teacher"],
        "update": ["teacher"]
      },
      "graded_by": {
        "select": ["self", "teacher", "admin"],
        "insert": ["teacher"],
        "update": ["none"]
      },
      "graded_at": {
        "select": ["self", "teacher", "admin"],
        "insert": ["teacher"],
        "update": ["none"]
      },
      "deleted_at": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["service"]
      }
    }
  }
}
```

**Notes:**
- Students can update `answer_text` and `answer_file_url` while assessment is `in_progress`
- Teachers can update `points_awarded` and `feedback` during grading
- **Parents cannot see answers** (not in select list for parent role)

---

### 6. `certificates`

Course completion certificates with public verification.

```json
{
  "certificates": {
    "columns": {
      "id": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "certificate_number": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "user_id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["none"]
      },
      "course_id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["none"]
      },
      "full_name": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "course_title": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "dreyfus_stage": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "completion_date": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "issued_date": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "pdf_url": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "verification_url": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["none"]
      },
      "is_revoked": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["admin", "service"]
      },
      "deleted_at": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["service"]
      }
    }
  }
}
```

**Notes:**
- Certificates are **publicly verifiable** (most fields have `"select": ["all"]`)
- Only `admin` and `service` can revoke certificates (`is_revoked`)
- Certificate generation is fully automated (no manual INSERT)

---

### 7. `dreyfus_progression`

User skill stage tracking (system-managed).

```json
{
  "dreyfus_progression": {
    "columns": {
      "id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["none"]
      },
      "user_id": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["none"]
      },
      "current_stage": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "beginner_courses_completed": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "intermediate_courses_completed": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "total_assessments_passed": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "total_learning_hours": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "last_progression_date": {
        "select": ["self", "parent", "teacher", "admin"],
        "insert": ["service"],
        "update": ["service"]
      },
      "deleted_at": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["service"]
      }
    }
  }
}
```

**Notes:**
- **Fully system-managed**: Students cannot modify any progression data
- Progression is calculated via `calculate_dreyfus_stage()` function
- Parents and teachers can view progression for monitoring

---

### 8. `qa_questions` and `qa_replies`

Course Q&A content with moderation and parent masking.

```json
{
  "qa_questions": {
    "columns": {
      "id": {
        "select": ["all"],
        "insert": ["self"],
        "update": ["none"]
      },
      "course_id": {
        "select": ["all"],
        "insert": ["self"],
        "update": ["none"]
      },
      "user_id": {
        "select": ["admin", "teacher", "self"],
        "insert": ["self"],
        "update": ["none"]
      },
      "title": {
        "select": ["all"],
        "insert": ["self"],
        "update": ["self"]
      },
      "body": {
        "select": ["all"],
        "insert": ["self"],
        "update": ["self"]
      },
      "status": {
        "select": ["self", "teacher", "admin"],
        "insert": ["service"],
        "update": ["teacher", "admin", "service"]
      },
      "upvotes": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["service"]
      },
      "is_answered": {
        "select": ["all"],
        "insert": ["service"],
        "update": ["service"]
      },
      "deleted_at": {
        "select": ["admin", "service"],
        "insert": ["service"],
        "update": ["service"]
      }
    }
  }
}
```

**Notes:**
- **Parent Masking**: Parents see activity count, NOT question/reply content (FR61, FR96)
- Use masked view `qa_questions_for_parents` (see RLS Compliance Model doc)
- Students can edit their own questions if `status = 'pending_moderation'`

---

## Enforcement in RLS Policies

Field-level access is enforced at **two layers**:

### 1. RLS Policy Layer (Coarse-Grained)
```sql
-- Example: Students can only select their own rows
CREATE POLICY profiles_select_self ON profiles
FOR SELECT
USING (auth.uid() = id AND deleted_at IS NULL);
```

### 2. Column Restriction Layer (Fine-Grained)
```sql
-- Example: Students cannot see `email` of other users
-- This is enforced by application queries using explicit SELECT columns
SELECT id, full_name, avatar_url FROM profiles WHERE id = auth.uid();
```

**Best Practice:** Application code should **never use `SELECT *`**. Always specify columns explicitly based on the requesting role.

---

## Adding New Tables: Checklist

When creating a new table, follow these steps:

1. **Define field-level access** for every column in this document
2. **Add RLS policies** based on role definitions (see `rls-compliance-model.md`)
3. **Add soft delete** field if table contains user-generated data (see `soft-delete-pattern.md`)
4. **Test with each role**:
   - Student: Can they read/write only their own data?
   - Teacher: Can they access only their assigned students?
   - Parent: Can they see only their linked children (with masking)?
   - Admin: Can they access all data?
   - Service: Can background jobs modify system fields?

---

## Common Developer Mistakes to Avoid

### ❌ Mistake 1: Using `SELECT *` in queries
```sql
-- BAD: Exposes all columns (including restricted ones)
SELECT * FROM profiles WHERE id = user_id;
```

**Fix:** Always specify columns explicitly:
```sql
-- GOOD: Only selects allowed columns
SELECT id, full_name, avatar_url FROM profiles WHERE id = user_id;
```

---

### ❌ Mistake 2: Forgetting to check role before UPDATE
```sql
-- BAD: Allows students to update their Dreyfus stage
UPDATE dreyfus_progression SET current_stage = 'expert' WHERE user_id = auth.uid();
```

**Fix:** RLS policy prevents this, but application code should never attempt it:
```sql
-- GOOD: Only service role updates system-managed fields
-- (Use background job or Edge Function with service role)
```

---

### ❌ Mistake 3: Exposing `deleted_at` to non-admin users
```sql
-- BAD: Shows soft-deleted records
SELECT * FROM enrollments WHERE user_id = auth.uid();
```

**Fix:** Always include `deleted_at IS NULL` in queries (or rely on RLS):
```sql
-- GOOD: Only shows active records
SELECT * FROM enrollments WHERE user_id = auth.uid() AND deleted_at IS NULL;
```

---

## Version History

| Version | Date       | Changes                          |
|---------|------------|----------------------------------|
| 1.0     | 2025-01-11 | Initial field-level access matrix |

---

## References

- [RLS Compliance Model](./rls-compliance-model.md) - Parent-child visibility and masked views
- [Soft Delete Pattern](./soft-delete-pattern.md) - When to use soft delete vs. immutable records
- [Realtime Analytics Architecture](../analytics/realtime-architecture.md) - Performance considerations for analytics queries
