# Story 10.3: Screen Reader Support & ARIA Attributes

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user relying on a screen reader**,
I want **all content and UI components to be properly announced**,
So that **I can understand page structure and interact with the platform**.

**Acceptance Criteria:**

**Given** I am using a screen reader (NVDA, JAWS, VoiceOver)
**When** I navigate the platform
**Then** All content is properly announced with correct semantics:

**Semantic HTML Usage:**
- ✅ Headings (`<h1>` to `<h6>`) used for page structure (not just visual styling)
- ✅ One `<h1>` per page (page title)
- ✅ Heading hierarchy is logical (no skipped levels: h1 → h2, not h1 → h3)
- ✅ Lists (`<ul>`, `<ol>`) for navigation menus, bullet points
- ✅ Tables (`<table>`, `<thead>`, `<tbody>`, `<th>`, `<td>`) for tabular data (e.g., grading queue, analytics tables)
- ✅ Buttons (`<button>`) for actions, links (`<a>`) for navigation
- ✅ Form labels (`<label>`) associated with inputs via `for` attribute or wrapping

**ARIA Attributes for Custom Components:**

**Example 1: Custom Dropdown**
```html
<button aria-haspopup="true" aria-expanded="false" aria-controls="dropdown-menu">
  Select Course
</button>
<ul id="dropdown-menu" role="menu" hidden>
  <li role="menuitem">Course 1</li>
  <li role="menuitem">Course 2</li>
</ul>
```

**Example 2: Tab Interface (Modules)**
```html
<div role="tablist" aria-label="Course Modules">
  <button role="tab" aria-selected="true" aria-controls="module-1">Module 1</button>
  <button role="tab" aria-selected="false" aria-controls="module-2">Module 2</button>
</div>
<div id="module-1" role="tabpanel" aria-labelledby="tab-1">
  Module 1 content...
</div>
```

**Example 3: Modal Dialog**
```html
<div role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <h2 id="modal-title">Confirm Submission</h2>
  <p>Are you sure you want to submit your assessment?</p>
  <button>Confirm</button>
  <button>Cancel</button>
</div>
```

**Example 4: Progress Bar**
```html
<div role="progressbar" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100" aria-label="Course progress">
  65% Complete
</div>
```

**ARIA Live Regions for Dynamic Updates:**
- Toast notifications: `<div role="alert" aria-live="assertive">`
- Progress updates: `<div aria-live="polite">`
- Form validation errors: `<div role="alert" aria-live="assertive">`

**Image Alt Text:**
- All `<img>` elements have descriptive `alt` attributes
- Decorative images have `alt=""` (empty, not missing)
- Icons used for actions have `aria-label` (e.g., `<button aria-label="Close modal">❌</button>`)

**Links and Buttons:**
- Link text is descriptive (not "Click here" or "Read more")
- Example: "View Module 1: Introduction to AI" (not "View Module")
- Buttons describe action (e.g., "Submit Assessment", "Download Certificate")

**Form Accessibility:**
- All inputs have associated `<label>` elements
- Error messages linked to inputs via `aria-describedby`
- Required fields marked with `aria-required="true"` or `required` attribute
- Example:
```html
<label for="email">Email Address (required)</label>
<input type="email" id="email" name="email" required aria-describedby="email-error">
<span id="email-error" role="alert">Please enter a valid email address</span>
```

**When** Screen reader user navigates by headings (H key)
**Then** All headings are announced in correct order

**When** Screen reader user navigates by landmarks (D key)
**Then** Page regions are announced:
- `<header role="banner">` → "Banner"
- `<nav role="navigation" aria-label="Main navigation">` → "Main navigation"
- `<main role="main">` → "Main"
- `<footer role="contentinfo">` → "Content information"

**And** Testing procedure:
- Manually test all pages with NVDA (Windows) and VoiceOver (macOS)
- Verify all interactive elements have accessible names
- Verify dynamic content updates are announced
- Verify form errors are read aloud

## UI Wireframe

**Note:** This story implements technical accessibility enhancements that apply across all existing UI components rather than introducing new screens. See the frontend design system documentation for how these patterns are integrated into each component.

**Technical Implementation:**
- Semantic HTML structure using proper headings (h1-h6), lists (ul/ol), tables (table/thead/tbody), buttons, and links
- Logical heading hierarchy with one h1 per page and no skipped levels
- ARIA attributes for custom components: dropdowns (aria-haspopup, aria-expanded, aria-controls), tabs (role="tablist", aria-selected), modal dialogs (role="dialog", aria-modal), progress bars (role="progressbar", aria-valuenow)
- ARIA live regions for dynamic updates: toast notifications (role="alert", aria-live="assertive"), progress updates (aria-live="polite")
- Descriptive alt text for all images, empty alt="" for decorative images, aria-label for icon buttons
- Form accessibility with associated labels (for/id attributes), aria-describedby for error messages, aria-required for required fields
- Landmark regions (header/banner, nav, main, footer/contentinfo) for screen reader navigation
- Testing with NVDA, JAWS, and VoiceOver to verify proper announcement of all content and interactive elements

---
