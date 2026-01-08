# RLS Policy Patterns

This document outlines the standard patterns and best practices for implementing Row Level Security (RLS) policies in this project.

## Standard Template

All RLS policies should follow this standard template to ensure consistency, security, and soft delete awareness.

### 1. Enable RLS
Always enable RLS on the table before defining policies.
```sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

### 2. Soft Delete Enforcement
Every `SELECT` and `UPDATE` policy for non-admin users **MUST** include `AND deleted_at IS NULL`.
```sql
-- Correct
CREATE POLICY "Users can read own data"
  ON table_name FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Incorrect (missing soft delete check)
CREATE POLICY "Users can read own data"
  ON table_name FOR SELECT
  USING (auth.uid() = user_id);
```

### 3. Role-Based Access
Use helper functions to check for roles instead of querying `profile_roles` directly in every policy.
- `is_admin()`: Checks if current user is an admin or professional.
- `has_role(p_user_id, p_role_name)`: Checks if a specific user has a specific role.

### 4. Parent-Child Visibility
Use the `is_parent_of(p_parent_id, p_child_id)` helper function to enforce parental access.
```sql
CREATE POLICY "Parents can read linked child data"
  ON table_name FOR SELECT
  USING (is_parent_of(auth.uid(), child_id) AND deleted_at IS NULL);
```

### 5. Masked Views for PII
When exposing sensitive child data to parents, use a masked view (e.g., `profiles_for_parents`) to hide Personal Identifiable Information (PII) like email addresses, keeping only necessary fields visible.

## Role Hierarchy

| Role | Access Level |
| :--- | :--- |
| **Admin** | Full access to all records, including soft-deleted ones. |
| **Professional** | Similar to Admin (via `is_admin()`). |
| **User (Own)** | Access to own active records. |
| **Parent (Child)** | Access to linked children's active records (often via masked views). |
| **Service Role** | Full bypass for server-side system operations. |

## Verification
Policies can be verified by impersonating users in SQL:
```sql
BEGIN;
  SET ROLE authenticated;
  SET auth.uid = 'target-user-id';
  SELECT * FROM profiles;
ROLLBACK;
```
