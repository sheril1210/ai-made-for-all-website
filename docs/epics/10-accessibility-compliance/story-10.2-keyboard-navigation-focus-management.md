# Story 10.2: Keyboard Navigation & Focus Management

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user relying on keyboard navigation**,
I want **all interactive elements to be accessible via keyboard and have visible focus indicators**,
So that **I can navigate the platform without a mouse**.

**Acceptance Criteria:**

**Given** I am navigating the platform using only a keyboard
**When** I press Tab key
**Then** Focus moves sequentially through all interactive elements:
- Links
- Buttons
- Form inputs
- Dropdowns
- Checkboxes/radio buttons
- Custom components (video player controls, progress bars if interactive)

**And** Focus order is logical:
- Top to bottom, left to right (for LTR languages)
- Follows visual layout
- Modal dialogs trap focus (focus stays within modal until closed)

**When** An element receives focus
**Then** A visible focus indicator appears:
- Outline or border (minimum 2px solid)
- High contrast color (e.g., blue #0066CC on light background)
- Follows UXR22 color palette (warm blues)

**And** Custom focus styles are defined globally:
```css
/* Tailwind CSS or global CSS */
*:focus-visible {
  outline: 2px solid #0066CC;
  outline-offset: 2px;
}

/* Override browser default outline */
button:focus-visible,
a:focus-visible,
input:focus-visible,
textarea:focus-visible {
  outline: 2px solid #0066CC;
  outline-offset: 2px;
}
```

**When** I press Enter or Space on a button or link
**Then** The associated action triggers (click event)

**When** I press Escape on a modal dialog
**Then** The modal closes and focus returns to the trigger element

**When** I navigate dropdown menus
**Then** Arrow keys navigate menu items
**And** Enter or Space selects an item
**And** Escape closes the dropdown

**When** I navigate through tabs (e.g., course module tabs)
**Then** Arrow keys navigate between tabs
**And** Tab key moves focus out of the tab group

**And** Skip links are provided:
- "Skip to main content" link at top of page (hidden until focused)
- Allows bypassing navigation menus

**And** Focus management on dynamic content:
- When page loads, focus is on first interactive element or main heading
- When modal opens, focus moves to modal title or first input
- When toast notification appears, focus does NOT move (non-intrusive)
- When SPA route changes, focus moves to page heading (announce page change)

**And** Testing procedure:
- Manually test all pages using only keyboard (no mouse)
- Verify all interactive elements are reachable
- Verify focus indicator is visible
- Verify no keyboard traps exist

## UI Wireframe

**Note:** This story implements technical accessibility enhancements that apply across all existing UI components rather than introducing new screens. See the frontend design system documentation for how these patterns are integrated into each component.

**Technical Implementation:**
- Sequential tab navigation through all interactive elements (links, buttons, form inputs, dropdowns, checkboxes, custom components)
- Logical focus order following visual layout (top to bottom, left to right for LTR languages)
- Visible focus indicators on all elements (2px solid outline with high contrast color #0066CC, outline-offset: 2px)
- Global CSS focus styles using `:focus-visible` pseudo-class
- Keyboard interaction patterns: Enter/Space for buttons, Arrow keys for dropdowns/tabs, Escape for modals
- Modal focus trapping (focus stays within modal until closed)
- Skip links for bypassing navigation ("Skip to main content")
- Focus management for dynamic content (page loads, modal opens, SPA route changes)
- Testing with keyboard-only navigation to ensure all elements are reachable without keyboard traps

---
