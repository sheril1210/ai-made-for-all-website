# Story 1.5: Set Up Database Schema Foundation with RBAC Tables, RLS Policies & Soft Delete

**Epic:** Epic 1 - Project Initialization & Foundation

**User Story:**

As a **developer**,
I want **the foundational database schema with proper RBAC structure, RLS policies, and soft delete pattern**,
So that **I can build multi-role authentication features with clean, scalable access control and compliance-ready data retention**.

## Acceptance Criteria

**Given** Supabase is connected
**When** I create initial database migrations
**Then** The following foundational database structure exists:

### Table 1: `profiles`
- `id` (UUID, primary key, references `auth.users(id)` ON DELETE CASCADE)
- `full_name` (text, nullable)
- `avatar_url` (text, nullable)
- `created_at` (timestamp with time zone, default now())
- `updated_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete field**

### Table 2: `roles`
- `id` (UUID, primary key, default gen_random_uuid())
- `name` (text, unique, not null) - values: 'student', 'teacher', 'parent', 'professional'
- `created_at` (timestamp with time zone, default now())

### Table 3: `profile_roles` (join table for many-to-many relationship)
- `id` (UUID, primary key, default gen_random_uuid())
- `user_id` (UUID, foreign key → `profiles(id)` ON DELETE CASCADE)
- `role_id` (UUID, foreign key → `roles(id)` ON DELETE CASCADE)
- `created_at` (timestamp with time zone, default now())
- `deleted_at` (timestamp with time zone, default NULL) ← **Soft delete field**
- Unique constraint on (`user_id`, `role_id`) - prevents duplicate role assignments

**And** Row Level Security (RLS) is enabled on all three tables

**And** Basic RLS policies exist with soft delete enforcement:

### Profiles table:
- `Users can read their own profile`: `SELECT` where `auth.uid() = id AND deleted_at IS NULL`
- `Users can update their own profile`: `UPDATE` where `auth.uid() = id AND deleted_at IS NULL`
- `Service role can manage all profiles`: Full access for service role

### Profile_roles table:
- `Users can read their own active roles`: `SELECT` where `auth.uid() = user_id AND deleted_at IS NULL`
- `Service role can manage all profile_roles`: Full access for service role

### Roles table:
- `Anyone can read roles`: `SELECT` for all authenticated users (read-only reference data)
- `Service role can manage roles`: Full access for service role

**And** The migration seeds default roles:
```sql
INSERT INTO roles (name) VALUES
  ('student'),
  ('teacher'),
  ('parent'),
  ('professional');
```

**And** Soft delete pattern is documented in migration comments:
```sql
-- SOFT DELETE PATTERN
-- All user-generated tables use deleted_at TIMESTAMPTZ NULL
-- NULL = active, NOT NULL = deleted
--
-- Why soft delete is mandatory:
-- - COPPA compliance (cannot destroy minor user records)
-- - FERPA compliance (educational records must be retained)
-- - Certificate verification (certificates must remain verifiable)
-- - Moderation audit (Q&A requires history)
-- - Analytics integrity (historic data cannot disappear)
-- - Parent-child relationships (must remain auditable)
--
-- Soft delete a record:
--   UPDATE profiles SET deleted_at = now() WHERE id = <id>;
--
-- Restore a soft-deleted record:
--   UPDATE profiles SET deleted_at = NULL WHERE id = <id>;
--
-- Query only active records:
--   SELECT * FROM profiles WHERE deleted_at IS NULL;
--
-- RLS policies MUST include: AND deleted_at IS NULL
```

**And** Field-level access control is defined for all tables

**And** Migration files are in `supabase/migrations/` with timestamps
**And** Migrations can be applied with `npx supabase db push`
**And** Migration documentation includes:
  - RLS pattern explanation for future tables
  - RBAC approach (profiles + roles + profile_roles)
  - Soft delete pattern for compliance
  - Field-level access control model
  - Example of how to assign a role to a user
  - Note that this structure supports multiple roles per user (future-proof)

**And** **Enforcement layers are configured** to prevent schema drift and data loss:

### Layer 1: CI/CD Validation (Schema Integrity)
- ✅ GitHub Actions checks all new tables for:
  - `deleted_at TIMESTAMPTZ` field (Rule A)
  - `ENABLE ROW LEVEL SECURITY` (Rule B)
  - RLS policy definitions (Rule C)
  - `created_at` / `updated_at` audit timestamps (Rule D)
- ✅ Local validation script: `bash scripts/validate-migrations.sh`
- ✅ Migrations without compliance patterns **cannot be merged**

### Layer 5: Database Triggers (Physical Hard Delete Prevention)
- ✅ PostgreSQL BEFORE DELETE triggers intercept hard deletes
- ✅ `DELETE FROM profiles` automatically converts to `UPDATE profiles SET deleted_at = now()`
- ✅ Hard deletes become **physically impossible** at database level
- ✅ Applies to all user-generated tables (profiles, courses, qa_questions, etc.)

## Requirements Covered

- AR9: Data Modeling - Supabase Native Schema Design with RLS
- AR10: Migration Strategy - Supabase Migrations
- AR12: Authorization - Multi-Layer (RLS Policies + Middleware + API Route Guards)
- AR34: Soft Deletes Pattern - Soft deletes for compliance audit trail
- AR35: Audit Logging Pattern - Audit log table for compliance tracking
- NFR16: Role-based access control (RBAC) enforcement
- NFR59-NFR66: COPPA/FERPA compliance requirements

## Implementation Notes

- Create migration file in `supabase/migrations/`
- Use timestamp prefix: `YYYYMMDDHHMMSS_create_rbac_foundation.sql`
- Apply migration with `npx supabase db push`
- Test RLS policies with different user contexts
- Document soft delete pattern for team reference
