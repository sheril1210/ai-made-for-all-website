# Story 2.8: User Profile Management with Soft Delete

**Epic:** Epic 2 - Multi-Role Authentication System

**User Story:**

As a **authenticated user**,
I want **to view and update my profile information, and optionally deactivate my account**,
So that **I can keep my account information current or deactivate if needed while preserving data for compliance**.

## Acceptance Criteria

**Given** I am logged in
**When** I navigate to my profile page (`/profile`)
**Then** I can view my current profile information:
- Full name, Email (read-only), Avatar, Role(s), Created date, Account status
**And** If I am a student:
- I can see my date of birth (read-only)
- I can see my age group (read-only, calculated)
**And** I can edit: Full name, Avatar (upload, max 2MB, JPG/PNG)
**And** When I upload an avatar:
- Image uploaded to Supabase Storage (`avatars/` bucket)
- `avatar_url` updated in `profiles` record
- Avatar displayed in profile and navigation
**And** When I submit profile updates:
- `profiles` table updated with new values
- `updated_at` timestamp automatically set
- I see: "Profile updated successfully"
**And** I can deactivate my account:
- I click "Deactivate Account" button
- I see confirmation dialog explaining data preservation
- I confirm deactivation
- My `profiles.deleted_at` is set to `now()` (soft delete)
- All sessions invalidated
- I am logged out
- I cannot log in (middleware checks `deleted_at IS NULL`)
**And** RLS policies enforce: I can only view/update my own profile
**And** Form validation and accessibility (UXR12)

## Requirements Covered

- FR10: System can manage user account information
- AR34: Soft Deletes Pattern for compliance
- NFR62: Parents can review and modify child's data

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]  AI Made For All          [Avatar] John Doe    [≡]  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────┐       │
│  │                  My Profile                      │       │
│  └──────────────────────────────────────────────────┘       │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                                                        │ │
│  │  ┌──────────┐                                         │ │
│  │  │          │  Profile Photo                          │ │
│  │  │  Avatar  │                                         │ │
│  │  │  Image   │  ┌─────────────────────┐               │ │
│  │  │          │  │  Change Photo       │               │ │
│  │  └──────────┘  └─────────────────────┘               │ │
│  │                                                        │ │
│  │  [i] Max 2MB, JPG or PNG format                       │ │
│  │                                                        │ │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│  │                                                        │ │
│  │  Personal Information                                 │ │
│  │                                                        │ │
│  │  Full Name *                                          │ │
│  │  ┌────────────────────────────────────┐              │ │
│  │  │ John Doe                           │              │ │
│  │  └────────────────────────────────────┘              │ │
│  │                                                        │ │
│  │  Email Address                                        │ │
│  │  ┌────────────────────────────────────┐              │ │
│  │  │ john.doe@example.com (read-only)   │              │ │
│  │  └────────────────────────────────────┘              │ │
│  │                                                        │ │
│  │  Role                                                 │ │
│  │  ┌────────────────────────────────────┐              │ │
│  │  │ Student (read-only)                │              │ │
│  │  └────────────────────────────────────┘              │ │
│  │                                                        │ │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│  │                                                        │ │
│  │  Student Information                                  │ │
│  │                                                        │ │
│  │  Date of Birth                                        │ │
│  │  ┌────────────────────────────────────┐              │ │
│  │  │ 05/15/2010 (read-only)             │              │ │
│  │  └────────────────────────────────────┘              │ │
│  │                                                        │ │
│  │  Age Group                                            │ │
│  │  ┌────────────────────────────────────┐              │ │
│  │  │ 14-17 years (read-only)            │              │ │
│  │  └────────────────────────────────────┘              │ │
│  │                                                        │ │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│  │                                                        │ │
│  │  Account Information                                  │ │
│  │                                                        │ │
│  │  Member Since: March 15, 2024                         │ │
│  │  Account Status: Active                               │ │
│  │                                                        │ │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ │
│  │                                                        │ │
│  │  [validation error message area]                      │ │
│  │                                                        │ │
│  │  ┌─────────────────────┐   ┌──────────────────┐      │ │
│  │  │  Save Changes       │   │  Cancel          │      │ │
│  │  └─────────────────────┘   └──────────────────┘      │ │
│  │                                                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                                                        │ │
│  │  Danger Zone                                          │ │
│  │                                                        │ │
│  │  Deactivate Account                                   │ │
│  │                                                        │ │
│  │  Deactivating your account will preserve your data   │ │
│  │  but prevent you from accessing the platform.        │ │
│  │  You can contact support to reactivate.              │ │
│  │                                                        │ │
│  │  ┌─────────────────────────────────┐                 │ │
│  │  │  Deactivate Account             │                 │ │
│  │  └─────────────────────────────────┘                 │ │
│  │                                                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│    Confirm Deactivation                     │
├─────────────────────────────────────────────┤
│                                             │
│  [!] Deactivate Your Account?              │
│                                             │
│  Are you sure you want to deactivate your  │
│  account?                                   │
│                                             │
│  What happens when you deactivate:         │
│  • You'll be logged out immediately        │
│  • You cannot log back in                  │
│  • Your data is preserved for compliance   │
│  • Contact support to reactivate           │
│                                             │
│  ┌─────────────────────┐  ┌──────────┐    │
│  │  Yes, Deactivate    │  │  Cancel  │    │
│  └─────────────────────┘  └──────────┘    │
│                                             │
└─────────────────────────────────────────────┘
```

**Key UI Elements:**
- Top navigation bar with logo, avatar, and user name
- Main profile card with organized sections using dividers
- Avatar upload area with preview and file requirements
- Editable fields: Full name, Avatar
- Read-only fields clearly indicated: Email, Role, Date of Birth, Age Group
- Student-specific information section (conditionally shown)
- Account information display with member since date and status
- Two-button action area: Primary "Save Changes" and secondary "Cancel"
- Separated "Danger Zone" section at bottom for destructive actions
- Deactivation button with warning styling (red/destructive theme)
- Confirmation modal with clear explanation of consequences
- Bulleted list showing what happens upon deactivation
- Two-button confirmation: destructive action and cancel
- Form validation error display area
- Clean, spacious layout with clear visual hierarchy
- Consistent spacing and typography throughout

## Implementation Notes

- Create `/profile` page
- Implement profile view and edit
- Configure Supabase Storage for avatars
- Implement soft delete with confirmation
- Enforce RLS policies
