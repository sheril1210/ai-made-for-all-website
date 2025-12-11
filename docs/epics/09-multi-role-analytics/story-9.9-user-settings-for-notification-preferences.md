# Story 9.9: User Settings for Notification Preferences

**Epic:** Epic 9 - Multi-Role Analytics & Reporting

As a **user**,
I want **to control which notifications I receive**,
So that **I am not overwhelmed by alerts and only receive relevant updates**.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to `/settings/notifications`
**Then** I see notification preference toggles:

**In-App Notifications:**
- ✅ Assessment results
- ✅ Certificate earned
- ✅ Stage advancement
- ✅ Course reminders (optional)
- For Parents:
  - ✅ Child activity updates
  - ✅ Child achievements
- For Teachers:
  - ✅ Grading queue alerts
  - ✅ Student questions
  - ✅ At-risk student alerts

**Email Notifications:**
- ✅ Enable email notifications (master toggle)
- ✅ Assessment results
- ✅ Certificate earned
- ✅ Stage advancement
- ✅ Weekly progress summary (digest email)

**When** I toggle a preference off
**Then** `user_settings` table is updated
**And** Future notifications of that type are not created
**And** Success message appears: "Notification preferences saved"

**And** Default settings for new users:
- All in-app notifications: Enabled
- Email notifications: Disabled (user must opt in)

## UI Wireframe

### Desktop Layout

```
+------------------------------------------------------------------+
|  Settings > Notifications                                        |
+------------------------------------------------------------------+
|                                                                  |
|  NOTIFICATION PREFERENCES                                        |
|                                                                  |
|  Control which notifications you receive.                        |
|                                                                  |
+==================================================================+
|                                                                  |
|  IN-APP NOTIFICATIONS                                            |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Assessment Results                                  [ON]  ✓ | |
|  | Get notified when your assessment is graded                 | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Certificate Earned                                  [ON]  ✓ | |
|  | Celebrate when you earn a new certificate                   | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Stage Advancement                                   [ON]  ✓ | |
|  | Know when you advance to the next Dreyfus stage             | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Course Reminders (Optional)                         [OFF]   | |
|  | Reminders to continue learning                              | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  PARENT-SPECIFIC (if parent role)                                |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Child Activity Updates                              [ON]  ✓ | |
|  | Updates when your child completes activities                | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Child Achievements                                  [ON]  ✓ | |
|  | Celebrate your child's milestones                           | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  TEACHER-SPECIFIC (if teacher role)                              |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Grading Queue Alerts                                [ON]  ✓ | |
|  | Know when assessments need grading                          | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Student Questions                                   [ON]  ✓ | |
|  | Notified when students post Q&A questions                   | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | At-Risk Student Alerts                              [ON]  ✓ | |
|  | Early warning for students falling behind                   | |
|  +--------------------------------------------------------------+ |
|                                                                  |
+==================================================================+
|                                                                  |
|  EMAIL NOTIFICATIONS                                             |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Enable Email Notifications (Master Toggle)         [OFF]   | |
|  | Receive notifications via email                             | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  When enabled, you'll receive:                                   |
|  • Assessment results                                            |
|  • Certificate earned                                            |
|  • Stage advancement                                             |
|  • Weekly progress summary (digest email)                        |
|                                                                  |
+==================================================================+
|                                                                  |
|                                           [Cancel]  [Save Changes]|
|                                                                  |
+------------------------------------------------------------------+
```

**Key UI Elements:**
- Settings page header with breadcrumb navigation
- Section headers (In-App, Email) with descriptive text
- Toggle switches for each notification type
- Descriptive labels and helper text for each option
- Role-specific sections (Parent/Teacher) shown conditionally
- Email master toggle with explanation of included notifications
- Save Changes and Cancel buttons at bottom
- Success toast on save: "Notification preferences saved"

### Mobile Layout (375px)

```
+----------------------------------+
| ← Settings                       |
| Notifications                    |
+----------------------------------+
|                                  |
| Control which notifications you  |
| receive.                         |
|                                  |
+==================================+
| IN-APP NOTIFICATIONS             |
|                                  |
| Assessment Results      [ON] ✓   |
| Get notified when graded         |
|                                  |
| Certificate Earned      [ON] ✓   |
| Celebrate new certificates       |
|                                  |
| Stage Advancement       [ON] ✓   |
| Know when you advance            |
|                                  |
| Course Reminders        [OFF]    |
| (Optional)                       |
|                                  |
+==================================+
| EMAIL NOTIFICATIONS              |
|                                  |
| Enable Email            [OFF]    |
| Notifications                    |
|                                  |
| When enabled:                    |
| • Assessment results             |
| • Certificates                   |
| • Stage advancement              |
| • Weekly summary                 |
|                                  |
+==================================+
|                                  |
| [Cancel]     [Save Changes]      |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-6">`
- **Page Header:** `<h1>` with breadcrumb navigation
- **Section Headers:** `<h2 className="text-xl font-semibold">`
- **Notification Row:** `<div className="flex justify-between items-center p-4 border rounded">`
- **Toggle Switch:** `<Switch>` component from shadcn/ui
- **Label:** `<Label>` with associated `<p className="text-sm text-muted-foreground">` for description
- **Email Section:** `<Card>` with master toggle
- **Bullet List:** `<ul className="list-disc pl-6">` for email notification types
- **Action Buttons:** `<Button variant="outline">` (Cancel) and `<Button variant="default">` (Save)
- **Success Toast:** `<Toast>` component with success message

### State Variants

**Saving State:**
```
+------------------------------------------------------------------+
|  Settings > Notifications                                        |
+------------------------------------------------------------------+
|  Saving preferences...                                           |
|                                                                  |
|  [All toggles disabled during save]                              |
|                                                                  |
|                              [Cancel]  [⏳ Saving...]            |
+------------------------------------------------------------------+
```

**Save Success:**
```
+------------------------------------------------------------------+
| ✓ Notification preferences saved                          [Dismiss]
+------------------------------------------------------------------+
```

**Email Enabled State:**
```
+==================================================================+
|                                                                  |
|  EMAIL NOTIFICATIONS                                             |
|                                                                  |
|  +--------------------------------------------------------------+ |
|  | Enable Email Notifications (Master Toggle)         [ON]  ✓ | |
|  | Receive notifications via email                             | |
|  +--------------------------------------------------------------+ |
|                                                                  |
|  Email Address: john.doe@example.com                             |
|                                                                  |
|  You'll receive:                                                 |
|  ✓ Assessment results                                            |
|  ✓ Certificate earned                                            |
|  ✓ Stage advancement                                             |
|  ✓ Weekly progress summary (every Monday at 9am)                 |
|                                                                  |
|  Frequency: [Weekly Digest v]                                    |
|                                                                  |
+==================================================================+
```

### Navigation Flow

- **Entry Points:**
  - User profile dropdown → "Settings"
  - Settings page → "Notifications" tab
  - In-app notification → "Manage notification preferences" link
  - Onboarding → "Set up notifications" step

- **Exit Points:**
  - Save Changes → Saves preferences and shows success toast
  - Cancel → Returns to previous page without saving
  - Breadcrumb "Settings" → Main settings page

- **Related Screens:**
  - User profile/settings hub
  - Notification center (to view notifications)
  - Dashboard (where notifications appear)

### Accessibility Notes

- Page uses semantic HTML with proper heading hierarchy
- Toggle switches have associated labels with `for` attribute
- Each toggle has `aria-label` describing its purpose
- Helper text uses `aria-describedby` to associate with toggles
- Role-specific sections use `aria-live` for dynamic content
- Master email toggle announces dependent changes
- Save button disabled during save with `aria-busy="true"`
- Success toast has `role="alert"` for immediate announcement
- Keyboard navigation: Tab through toggles, Space to toggle, Enter to save
- Focus visible on all interactive elements
- Screen readers announce toggle state changes

---
