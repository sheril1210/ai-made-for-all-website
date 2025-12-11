# Story 10.9: Form Accessibility & Error Handling

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user relying on assistive technology**,
I want **forms to have clear labels, instructions, and error messages**,
So that **I can complete forms successfully without confusion**.

**Acceptance Criteria:**

**Given** The platform has forms (registration, login, profile settings, assessments)
**When** I view a form
**Then** Each input has:
- Associated `<label>` element with `for` attribute matching input `id`
- Or label wrapping the input
- Placeholder text is NOT used as a label (placeholders disappear on input)

**Example:**
```html
<label for="full-name">Full Name (required)</label>
<input type="text" id="full-name" name="full_name" required aria-required="true">
```

**When** A field is required
**Then** It is marked as required:
- `required` attribute on input
- `aria-required="true"` for screen readers
- Visual indicator (asterisk or "required" text in label)

**When** I submit a form with validation errors
**Then** Errors are clearly communicated:
- Error summary at top of form (list of errors)
- Each field with error has:
  - Error message below input
  - `aria-describedby` linking input to error message
  - `role="alert"` on error message (announces to screen reader)
  - Visual indicator (red border, red text)

**Example:**
```html
<label for="email">Email Address (required)</label>
<input
  type="email"
  id="email"
  name="email"
  required
  aria-required="true"
  aria-invalid="true"
  aria-describedby="email-error"
  class="border-red-500"
>
<span id="email-error" role="alert" class="text-red-600">
  Please enter a valid email address
</span>
```

**When** Error summary appears at top of form
**Then** Focus moves to error summary (announces errors immediately)
**And** Error summary contains:
- Heading: "There are 2 errors in this form"
- List of errors with links to fields:
  - "Email Address: Please enter a valid email address"
  - "Password: Password must be at least 8 characters"

**When** I click an error link in the summary
**Then** Focus moves to the corresponding input field

**And** Inline validation (real-time):
- For critical fields (email, password), validate on blur (not on every keystroke)
- Show success indicator (green checkmark) when valid
- Show error indicator (red X) when invalid

**And** Help text for complex fields:
- Use `aria-describedby` to link input to help text
- Example:
```html
<label for="password">Password</label>
<input type="password" id="password" aria-describedby="password-help">
<span id="password-help" class="text-sm text-gray-600">
  Must be at least 8 characters with 1 number
</span>
```

**And** Autosave indicators (assessments):
- "Saving..." and "Saved" messages have `aria-live="polite"`
- Announces to screen reader without interrupting

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────────────┐
│ Form Accessibility - Registration Example                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ╔══════════════════════════════════════════════════════════════╗  │
│  ║ Error Summary                                                 ║  │
│  ║                                                               ║  │
│  ║ ⚠ There are 3 errors in this form                            ║  │
│  ║                                                               ║  │
│  ║ Please correct the following:                                ║  │
│  ║ 1. Full Name: This field is required                         ║  │
│  ║ 2. Email Address: Please enter a valid email address         ║  │
│  ║ 3. Password: Password must be at least 8 characters          ║  │
│  ╚══════════════════════════════════════════════════════════════╝  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Full Name (required) *                                       │  │
│  │ ┌─────────────────────────────────────────────────────────┐  │  │
│  │ │                                                          │  │  │
│  │ └─────────────────────────────────────────────────────────┘  │  │
│  │ ⚠ This field is required                                    │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Email Address (required) *                                   │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ john.doe@example                                          │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  │ ⚠ Please enter a valid email address                        │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Password (required) *                                        │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ ••••••                                                    │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  │ ℹ Must be at least 8 characters with 1 number               │  │
│  │ ⚠ Password must be at least 8 characters                    │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Confirm Password (required) *                                │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ •••••••••                                                 │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  │ ✓ Passwords match                                            │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  [ Create Account ]                                                 │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

### Mobile Layout (375px)

```
+----------------------------------+
| Registration                     |
+----------------------------------+
| ⚠ 3 errors in this form          |
| 1. Name required                 |
| 2. Invalid email                 |
| 3. Password too short            |
+==================================+
| Full Name *                      |
| +------------------------------+ |
| |                              | |
| +------------------------------+ |
| ⚠ This field is required         |
|                                  |
| Email Address *                  |
| +------------------------------+ |
| | john.doe@example             | |
| +------------------------------+ |
| ⚠ Invalid email address          |
|                                  |
| Password *                       |
| +------------------------------+ |
| | ••••••                       | |
| +------------------------------+ |
| ℹ At least 8 characters          |
| ⚠ Password too short             |
|                                  |
| [Create Account]                 |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Form Container:** `<form>` with `<FormProvider>` from react-hook-form
- **Error Summary:** `<Alert variant="destructive">` at top with `role="alert"`
- **Form Fields:** `<FormField>` wrapper with `<FormItem>`, `<FormLabel>`, `<FormControl>`
- **Input Fields:** `<Input>` with error state styling
- **Error Messages:** `<FormMessage>` with `role="alert"`
- **Helper Text:** `<FormDescription>` with info icon
- **Success Indicator:** `<FormMessage className="text-green-600">` with checkmark
- **Submit Button:** `<Button type="submit">`

### State Variants

**Clean Form (No Errors):**
```
+------------------------------------------------------------------+
|  Registration                                                    |
+------------------------------------------------------------------+
|  Full Name (required) *                                          |
|  ┌────────────────────────────────────────────────────────────┐ |
|  │                                                             │ |
|  └────────────────────────────────────────────────────────────┘ |
|                                                                  |
|  Email Address (required) *                                      |
|  ┌────────────────────────────────────────────────────────────┐ |
|  │                                                             │ |
|  └────────────────────────────────────────────────────────────┘ |
|                                                                  |
|  [ Create Account ]                                              |
+------------------------------------------------------------------+
```

**Real-Time Validation Success:**
```
+------------------------------------------------------------------+
|  Password (required) *                                           |
|  ┌────────────────────────────────────────────────────────────┐ |
|  │ MySecureP@ss123                                            │ |
|  └────────────────────────────────────────────────────────────┘ |
|  ✓ Password meets requirements                                   |
|                                                                  |
|  Confirm Password (required) *                                   |
|  ┌────────────────────────────────────────────────────────────┐ |
|  │ MySecureP@ss123                                            │ |
|  └────────────────────────────────────────────────────────────┘ |
|  ✓ Passwords match                                               |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Any form screen (registration, login, profile edit, etc.)
  - Examples throughout platform

- **Exit Points:**
  - Successful submission → Success confirmation page
  - Cancel → Return to previous page

- **Related Screens:**
  - Story 2.2: Multi-Role Registration (uses this pattern)
  - Story 2.8: Profile Management (uses this pattern)
  - All forms throughout the platform

### Accessibility Notes

- Error summary appears at top with `role="alert"` for immediate screen reader announcement
- Each error linked to corresponding field for keyboard navigation
- Field labels properly associated with inputs using `for` attribute
- Required fields marked with asterisk and `aria-required="true"`
- Error messages have `role="alert"` and `aria-live="assertive"`
- Helper text uses `aria-describedby` to associate with input
- Success states announced with `aria-live="polite"`
- Focus automatically moves to error summary on submit with errors
- Inline validation provides real-time feedback without page reload
- Error messages clear and actionable (not just "invalid")
- Color not sole indicator (icons + text used)
- All form controls keyboard accessible
- Touch targets minimum 44x44px on mobile

---

┌─────────────────────────────────────────────────────────────────────┐
│ Inline Validation States                                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  State 1: Empty Required Field (on submit)                          │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Email Address (required) *                                   │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │                                                          │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  │ ⚠ This field is required                                    │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  State 2: Invalid Format (on blur)                                  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Email Address (required) *                                   │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ not-an-email                                              │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  │ ⚠ Please enter a valid email address                        │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  State 3: Valid Input                                               │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Email Address (required) *                                   │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ john.doe@example.com                                      │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  │ ✓ Valid email address                                        │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  State 4: Help Text (no validation yet)                             │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Password (required) *                                        │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │                                                          │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  │ ℹ Must be at least 8 characters with 1 number               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

Technical Implementation:
- Error summary has role="alert" and aria-live="assertive"
- Each input has aria-describedby linking to help/error text
- Invalid inputs have aria-invalid="true"
- Required inputs have aria-required="true" or required attribute
- Error messages have role="alert" for immediate announcement
- Focus moves to error summary on form submit with errors
- Green border/checkmark for valid, red border/warning for invalid

Legend:
- ⚠ Error indicator (red)
- ✓ Success indicator (green)
- ℹ Help text (blue)
- * Required field indicator
- Red border represents error state
- Green border represents valid state
```

---
