# Story 2.11: Role-Based Access Control & RLS Policies with Soft Delete

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **developer**,
I want **comprehensive RLS policies for all auth-related tables with soft delete enforcement**,
So that **users can only access active data they have permission to view and modify**.

## Acceptance Criteria

**Given** All auth-related tables exist
**When** RLS policies are implemented
**Then** The following policies are enforced with soft delete awareness:

### Profiles table (with parent compliance visibility):
- Users can SELECT their own profile: `auth.uid() = id AND deleted_at IS NULL`
- Users can UPDATE their own profile: `auth.uid() = id AND deleted_at IS NULL`
- Parents can SELECT linked children profiles: Via `is_parent_of(auth.uid(), id)`
- Parents use `profiles_for_parents` masked view (hides email, dob)
- Admins can SELECT all profiles (including deleted)
- Admins can UPDATE any profile (including soft delete/restore)

### Profile_roles table:
- Users can SELECT their own active roles: `user_id = auth.uid() AND deleted_at IS NULL`
- Admins can SELECT all roles (including deleted)
- Admins can INSERT/UPDATE/DELETE profile_roles

### Students table:
- Students can SELECT their own record: `id = auth.uid() AND deleted_at IS NULL`
- Parents can SELECT linked children's records
- Admins can SELECT all records (including deleted)

### Parent_child_links table:
- Parents can SELECT active links: `parent_id = auth.uid() AND deleted_at IS NULL`
- Children can SELECT active links
- Either party can soft-delete link
- Admins can SELECT all links

### Parental_consents, Admin_actions tables:
- Immutable (no UPDATE or DELETE)
- Admins can SELECT for audit

**And** Helper functions created: `is_admin()`, `can_access_profile()`, `get_user_roles()`
**And** RLS enabled on all tables
**And** Standard RLS pattern template documented
**And** Policies tested with different user contexts
**And** Comprehensive RLS documentation available

## Requirements Covered

- FR7: System can enforce role-based access control
- AR12: Authorization - Multi-Layer (RLS + Middleware + API Guards)
- NFR16: RBAC enforced at application and data layer

## Implementation Notes

- Create RLS policies for all auth tables
- Create helper functions
- Enable RLS on tables
- Document standard patterns
- Test policies with different users
