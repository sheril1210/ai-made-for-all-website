# Story 2.10: Admin User Management Interface with Soft Delete

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As an **administrator**,
I want **to manage user accounts and permissions using soft delete**,
So that **I can handle user support requests while maintaining data integrity and compliance**.

## Acceptance Criteria

**Given** I am logged in as an admin user
**When** I navigate to the admin panel (`/admin/users`)
**Then** A new `admin_actions` table is created (if not exists):
- `id`, `admin_id`, `target_user_id`, `action`, `reason`, `performed_at`
- Note: NO `deleted_at` - immutable audit log
**And** I can view list of all users (including deactivated) with:
- Full name, Email, Role(s), Account status, Created date, Last login, Deactivation date
**And** I can filter users by: Role, Status, Search by name/email
**And** I can perform actions on individual users:
- View full profile (read-only, can see deactivated users)
- Reset password (sends email)
- Deactivate account (soft delete)
- Reactivate account (restore)
- Manage roles (add/remove via `profile_roles`)
**And** When I reset a user's password:
- Password reset email sent
- Confirmation shown
- Action logged in `admin_actions`
**And** When I deactivate an account:
- I must provide reason (required)
- User's `profiles.deleted_at` set to `now()`
- All user sessions invalidated
- User cannot log in
- Action logged with reason
- User data preserved (certificates, Q&A, progress, links)
**And** When I reactivate an account:
- Optional reason provided
- User's `profiles.deleted_at` set to `NULL`
- User can log in again
- All data restored
- Action logged
**And** Admin cannot hard-delete accounts (COPPA/FERPA)
**And** RLS policies: Only admins can access `/admin/*`
**And** Admin interface is accessible

## Requirements Covered

- FR11: Administrators can manage user accounts
- FR89: Admins can manage user accounts and permissions
- FR90: Admins can handle user escalations
- AR35: Audit Logging Pattern

## Implementation Notes

- Create `/admin/users` page
- Create admin_actions table (immutable)
- Implement user list with filters
- Implement admin actions with logging
- Enforce admin-only access via RLS
