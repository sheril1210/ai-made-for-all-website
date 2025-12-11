# RLS Compliance Model: Parent-Child Visibility

**Version:** 1.0
**Last Updated:** 2025-01-11
**Owner:** Security & Compliance Team

---

## Purpose

This document defines the **Row-Level Security (RLS)** model for COPPA/FERPA-compliant parent access to child data, including **soft-deleted records**. It ensures that:

1. **Normal users** only see active records (`deleted_at IS NULL`)
2. **Parents** can access compliance-required child data even after soft delete (with field masking)
3. **Admins** have full visibility for auditing and compliance

**Why This Matters:**
- **COPPA Compliance (FR92, FR93)**: Parents must be able to review their child's data, even after account deactivation
- **FERPA Compliance (FR94)**: Educational records must remain accessible for audit purposes
- **FR96 (Parent Access Restrictions)**: Parents see identity + activity, NOT private content (emails, Q&A answers, assessment questions)

---

## Two-Mode RLS Architecture

### Mode A: Normal Visibility
**Who:** Students, Teachers, Professionals
**Rule:** Only see records where `deleted_at IS NULL`

```sql
-- Standard RLS policy
CREATE POLICY table_normal_select ON table_name
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);
```

---

### Mode B: Compliance-Invariant Visibility
**Who:** Parents (for linked children), Admins
**Rule:** See all records (including soft-deleted) with **field masking**

```sql
-- Parent can see child records even if deleted
CREATE POLICY table_parent_compliance_select ON table_name
FOR SELECT
USING (is_parent_of(auth.uid(), user_id));
```

**Field Masking:** Parents query **masked views**, not raw tables (see Masked Views section below).

---

## Helper Function: `is_parent_of()`

Check if a parent is linked to a child via `parent_child_links`.

```sql
CREATE OR REPLACE FUNCTION is_parent_of(parent_id UUID, child_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM parent_child_links
    WHERE parent_id = $1
      AND child_id = $2
      AND deleted_at IS NULL
  );
$$ LANGUAGE SQL IMMUTABLE SECURITY DEFINER;
```

**Usage in RLS Policies:**
```sql
CREATE POLICY profiles_parent_select ON profiles
FOR SELECT
USING (is_parent_of(auth.uid(), id));
```

---

## RLS Policies by Table

### 1. `profiles`

**Mode A (Normal Users):**
```sql
CREATE POLICY profiles_select_self ON profiles
FOR SELECT
USING (auth.uid() = id AND deleted_at IS NULL);
```

**Mode B (Parent Compliance):**
```sql
CREATE POLICY profiles_select_parent ON profiles
FOR SELECT
USING (is_parent_of(auth.uid(), id));
```

**Mode B (Admin Override):**
```sql
CREATE POLICY profiles_select_admin ON profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);
```

**Field Masking for Parents:**
Parents use the `profiles_for_parents` view (see Masked Views section).

---

### 2. `parental_consents`

**Immutable Table (No Soft Delete):**
```sql
CREATE POLICY parental_consents_select_parent ON parental_consents
FOR SELECT
USING (
  auth.uid() = parent_id OR
  auth.uid() = child_id OR
  EXISTS (SELECT 1 FROM profile_roles pr JOIN roles r ON r.id = pr.role_id WHERE pr.user_id = auth.uid() AND r.name = 'admin')
);
```

**Notes:**
- No `deleted_at` check (consent records are never deleted per COPPA/FERPA)
- Parents can see their own consent records
- Children can see consent records related to them (transparency)
- Admins can audit all consents

---

### 3. `enrollments`

**Mode A (Normal Users):**
```sql
CREATE POLICY enrollments_select_self ON enrollments
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);
```

**Mode B (Parent Compliance):**
```sql
CREATE POLICY enrollments_select_parent ON enrollments
FOR SELECT
USING (is_parent_of(auth.uid(), user_id));
```

**Mode B (Teacher Access):**
```sql
CREATE POLICY enrollments_select_teacher ON enrollments
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM teacher_class_students tcs
    JOIN teacher_classes tc ON tc.id = tcs.class_id
    WHERE tc.teacher_id = auth.uid()
      AND tcs.student_id = user_id
      AND tcs.deleted_at IS NULL
      AND tc.deleted_at IS NULL
  ) AND deleted_at IS NULL
);
```

**Notes:**
- Teachers only see active enrollments (Mode A applies)
- Parents see all enrollments (including soft-deleted) for compliance

---

### 4. `student_assessment_attempts`

**Mode A (Normal Users):**
```sql
CREATE POLICY saa_select_self ON student_assessment_attempts
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);
```

**Mode B (Parent Compliance - Masked):**
```sql
CREATE POLICY saa_select_parent ON student_assessment_attempts
FOR SELECT
USING (is_parent_of(auth.uid(), user_id));
```

**Field Masking for Parents:**
Parents use the `saa_for_parents` view (see Masked Views section).

**Mode B (Teacher Grading):**
```sql
CREATE POLICY saa_select_teacher ON student_assessment_attempts
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM assessments a
    JOIN modules m ON m.id = a.module_id
    JOIN courses c ON c.id = m.course_id
    JOIN teacher_shared_courses tsc ON tsc.course_id = c.id
    JOIN teacher_classes tc ON tc.id = tsc.class_id
    WHERE tc.teacher_id = auth.uid()
      AND a.id = assessment_id
      AND tc.deleted_at IS NULL
  ) AND deleted_at IS NULL
);
```

---

### 5. `certificates`

**Mode A (Public Verification):**
```sql
CREATE POLICY certificates_select_public ON certificates
FOR SELECT
USING (deleted_at IS NULL AND is_revoked = FALSE);
```

**Mode B (Parent Compliance):**
```sql
CREATE POLICY certificates_select_parent ON certificates
FOR SELECT
USING (is_parent_of(auth.uid(), user_id));
```

**Mode B (Admin):**
```sql
CREATE POLICY certificates_select_admin ON certificates
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid() AND r.name = 'admin'
  )
);
```

**Notes:**
- Public verification checks `deleted_at IS NULL` AND `is_revoked = FALSE`
- Parents can see child certificates even if soft-deleted (for records)
- Admins see all certificates (including revoked)

---

### 6. `qa_questions` and `qa_replies`

**Mode A (Normal Users):**
```sql
CREATE POLICY qa_questions_select_approved ON qa_questions
FOR SELECT
USING (status = 'approved' AND deleted_at IS NULL);

CREATE POLICY qa_questions_select_self_pending ON qa_questions
FOR SELECT
USING (auth.uid() = user_id AND deleted_at IS NULL);
```

**Mode B (Parent Compliance - Masked):**
```sql
CREATE POLICY qa_questions_select_parent ON qa_questions
FOR SELECT
USING (is_parent_of(auth.uid(), user_id));
```

**Field Masking for Parents:**
Parents use the `qa_questions_for_parents` view (content is masked, only activity count visible per FR61/FR96).

**Mode B (Teacher Moderation):**
```sql
CREATE POLICY qa_questions_select_teacher ON qa_questions
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM courses c
    JOIN teacher_shared_courses tsc ON tsc.course_id = c.id
    JOIN teacher_classes tc ON tc.id = tsc.class_id
    WHERE tc.teacher_id = auth.uid()
      AND c.id = course_id
      AND tc.deleted_at IS NULL
  )
);
```

---

## Masked Views for Parent Access

Parents should **never query raw tables directly**. Instead, they use **masked views** that expose only compliance-required fields.

### 1. `profiles_for_parents`

**Purpose:** Show child identity without private data (email, demographics).

```sql
CREATE VIEW profiles_for_parents AS
SELECT
  id,
  full_name,
  avatar_url,
  CASE WHEN deleted_at IS NOT NULL THEN TRUE ELSE FALSE END AS was_deleted,
  created_at
FROM profiles;

-- RLS on view
ALTER VIEW profiles_for_parents SET (security_invoker = true);
```

**Usage:**
```sql
-- Parent queries masked view, not raw profiles table
SELECT * FROM profiles_for_parents WHERE id = child_id;
```

**What Parents See:**
- ✅ `full_name`: "Alex Johnson"
- ✅ `avatar_url`: Profile picture
- ✅ `was_deleted`: TRUE/FALSE (account status)
- ❌ `email`: Hidden (privacy)
- ❌ `date_of_birth`: Hidden (privacy)
- ❌ `deleted_at`: Hidden (internal field)

---

### 2. `saa_for_parents`

**Purpose:** Show assessment activity without exposing answers or raw scores.

```sql
CREATE VIEW saa_for_parents AS
SELECT
  id,
  user_id,
  assessment_id,
  attempt_number,
  passed,
  CASE
    WHEN score >= 80 THEN 'High'
    WHEN score >= 60 THEN 'Medium'
    ELSE 'Low'
  END AS score_bucket,
  submitted_at
FROM student_assessment_attempts
WHERE deleted_at IS NULL;

-- RLS on view
ALTER VIEW saa_for_parents SET (security_invoker = true);
```

**Usage:**
```sql
-- Parent queries masked view
SELECT * FROM saa_for_parents WHERE user_id = child_id;
```

**What Parents See:**
- ✅ `attempt_number`: 1, 2, 3 (retry count)
- ✅ `passed`: TRUE/FALSE
- ✅ `score_bucket`: "High" / "Medium" / "Low" (not exact score)
- ✅ `submitted_at`: Timestamp
- ❌ `score`: Hidden (exact percentage)
- ❌ Raw answers: Hidden (see `student_answers` table - no parent access)

---

### 3. `qa_questions_for_parents`

**Purpose:** Show Q&A activity count without exposing content (FR61, FR96).

```sql
CREATE VIEW qa_questions_for_parents AS
SELECT
  id,
  user_id,
  course_id,
  'Masked for privacy'::text AS title,
  created_at,
  reply_count,
  is_answered
FROM qa_questions
WHERE deleted_at IS NULL;

-- RLS on view
ALTER VIEW qa_questions_for_parents SET (security_invoker = true);
```

**Usage:**
```sql
-- Parent queries masked view
SELECT COUNT(*) AS total_questions FROM qa_questions_for_parents WHERE user_id = child_id;
```

**What Parents See:**
- ✅ **Activity summary**: "Your child asked 4 questions this week"
- ✅ `reply_count`: Number of replies received
- ✅ `is_answered`: Whether question was resolved
- ❌ `title`: Hidden (content privacy, FR96)
- ❌ `body`: Hidden (content privacy, FR96)

---

### 4. `enrollments_for_parents`

**Purpose:** Show course progress without granular timestamps (reduce surveillance feeling).

```sql
CREATE VIEW enrollments_for_parents AS
SELECT
  id,
  user_id,
  course_id,
  progress_percentage,
  status,
  CASE WHEN completed_at IS NOT NULL THEN TRUE ELSE FALSE END AS is_completed
FROM enrollments;

-- RLS on view
ALTER VIEW enrollments_for_parents SET (security_invoker = true);
```

**What Parents See:**
- ✅ `progress_percentage`: 65%
- ✅ `status`: "in_progress" / "completed"
- ✅ `is_completed`: TRUE/FALSE
- ❌ `enrolled_at`: Hidden (exact timestamp)
- ❌ `completed_at`: Hidden (exact timestamp)

---

## Admin Override Policies

Admins have **full visibility** for compliance auditing, including soft-deleted records and all fields.

```sql
-- Admin can see all records (no deleted_at filter)
CREATE POLICY table_select_admin ON table_name
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM profile_roles pr
    JOIN roles r ON r.id = pr.role_id
    WHERE pr.user_id = auth.uid()
      AND r.name = 'admin'
      AND pr.deleted_at IS NULL
  )
);
```

**Admin Capabilities:**
- View all soft-deleted records
- View all private fields (emails, IPs, user agents)
- Restore soft-deleted records (`UPDATE deleted_at = NULL`)
- Revoke certificates (`UPDATE is_revoked = TRUE`)

---

## Example Queries

### Parent: View Child Profile
```sql
-- Parent queries masked view
SELECT full_name, avatar_url, was_deleted
FROM profiles_for_parents
WHERE id = 'child-uuid';
```

**Result:**
```
full_name        | avatar_url           | was_deleted
-----------------|----------------------|-------------
Alex Johnson     | /avatars/alex.jpg    | false
```

---

### Parent: View Child Assessment Summary
```sql
-- Parent queries masked view
SELECT
  assessment_id,
  attempt_number,
  passed,
  score_bucket,
  submitted_at
FROM saa_for_parents
WHERE user_id = 'child-uuid'
ORDER BY submitted_at DESC;
```

**Result:**
```
assessment_id | attempt_number | passed | score_bucket | submitted_at
--------------|----------------|--------|--------------|-------------
abc-123       | 1              | true   | High         | 2025-01-10
def-456       | 2              | true   | Medium       | 2025-01-09
ghi-789       | 1              | false  | Low          | 2025-01-08
```

---

### Parent: View Child Q&A Activity (Count Only)
```sql
-- Parent queries masked view
SELECT COUNT(*) AS total_questions
FROM qa_questions_for_parents
WHERE user_id = 'child-uuid';
```

**Result:**
```
total_questions
----------------
4
```

---

### Admin: View Soft-Deleted User
```sql
-- Admin queries raw table (RLS allows deleted_at IS NOT NULL)
SELECT id, full_name, email, deleted_at
FROM profiles
WHERE id = 'user-uuid';
```

**Result:**
```
id        | full_name    | email                | deleted_at
----------|--------------|----------------------|-------------------
user-uuid | Alex Johnson | alex@example.com     | 2025-01-10 14:32:00
```

---

## Testing Checklist

When implementing RLS policies, test the following scenarios:

### ✅ Mode A (Normal Users)
- [ ] Student can see their own active records
- [ ] Student cannot see other students' records
- [ ] Student cannot see soft-deleted records

### ✅ Mode B (Parent Compliance)
- [ ] Parent can see child's active records
- [ ] Parent can see child's soft-deleted records
- [ ] Parent sees masked fields only (via views)
- [ ] Parent cannot see other children's records

### ✅ Mode B (Teacher Access)
- [ ] Teacher can see assigned students' records
- [ ] Teacher cannot see unassigned students' records
- [ ] Teacher sees only active records (no soft-deleted)

### ✅ Mode B (Admin Override)
- [ ] Admin can see all users' records
- [ ] Admin can see soft-deleted records
- [ ] Admin can see all private fields (email, IP, etc.)

### ✅ Field Masking
- [ ] Parent cannot see child's email
- [ ] Parent cannot see child's Q&A content
- [ ] Parent cannot see child's assessment answers
- [ ] Parent sees score buckets, not exact scores

---

## Common Mistakes to Avoid

### ❌ Mistake 1: Forgetting Masked Views for Parents
```sql
-- BAD: Parent queries raw table (exposes private fields)
SELECT * FROM profiles WHERE id = child_id;
```

**Fix:**
```sql
-- GOOD: Parent queries masked view
SELECT * FROM profiles_for_parents WHERE id = child_id;
```

---

### ❌ Mistake 2: Not Handling Soft-Deleted Records in Parent Queries
```sql
-- BAD: Parent can't see compliance data after soft delete
CREATE POLICY profiles_select_parent ON profiles
FOR SELECT
USING (is_parent_of(auth.uid(), id) AND deleted_at IS NULL);
```

**Fix:**
```sql
-- GOOD: Parent sees soft-deleted records (compliance-invariant)
CREATE POLICY profiles_select_parent ON profiles
FOR SELECT
USING (is_parent_of(auth.uid(), id));
```

---

### ❌ Mistake 3: Allowing Parents to See Raw Answers
```sql
-- BAD: Parent has access to student_answers table
CREATE POLICY student_answers_select_parent ON student_answers
FOR SELECT
USING (is_parent_of(auth.uid(), (SELECT user_id FROM student_assessment_attempts WHERE id = attempt_id)));
```

**Fix:**
```sql
-- GOOD: No RLS policy for parents on student_answers
-- Parents use saa_for_parents view (masked scores only)
```

---

## Version History

| Version | Date       | Changes                                      |
|---------|------------|----------------------------------------------|
| 1.0     | 2025-01-11 | Initial RLS compliance model with masked views |

---

## References

- [Field-Level Access Matrix](./field-level-access-matrix.md) - Column-level permissions
- [Soft Delete Pattern](./soft-delete-pattern.md) - When to apply soft delete
- FR61: Parent Q&A activity summary (not content)
- FR91-96: Age verification, COPPA, FERPA, parent access restrictions
