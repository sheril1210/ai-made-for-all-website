# Story 10.7: Touch Target Size & Mobile Accessibility

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user with motor disabilities or using a mobile device**,
I want **touch targets to be large enough to tap easily**,
So that **I can interact with the platform without frustration**.

**Acceptance Criteria:**

**Given** The platform has interactive elements (buttons, links, form inputs)
**When** I measure touch target sizes
**Then** All interactive elements meet minimum size (NFR44):
- Minimum: 44x44 pixels (Apple iOS guidelines, WCAG 2.1 AA)
- Recommended: 48x48 pixels (Android Material Design)

**Audit Procedure:**
- Measure all buttons, links, checkboxes, radio buttons, dropdowns
- Use browser DevTools to inspect element dimensions
- Ensure padding increases hit area if visual size is smaller

**Example: Button Sizing**
```css
/* Minimum touch target size */
button, .btn {
  min-height: 44px;
  min-width: 44px;
  padding: 12px 24px;
}

/* Small icon buttons */
button.icon-only {
  width: 48px;
  height: 48px;
  padding: 12px;
}
```

**Example: Checkbox and Radio Button**
```css
/* Increase hit area with padding */
input[type="checkbox"],
input[type="radio"] {
  width: 24px;
  height: 24px;
}

label {
  padding: 12px;
  cursor: pointer;
}
```

**When** Elements are too close together
**Then** Increase spacing between interactive elements:
- Minimum 8px gap between buttons in a row
- Minimum 12px vertical spacing between links in a list

**And** Mobile-specific considerations:
- Navigation menu items have adequate spacing (no cramped menus)
- Form inputs are tall enough for easy tapping (min 44px height)
- Dropdown menus have spacious options (min 44px per option)

**And** Testing procedure:
- Test on actual mobile devices (iOS, Android)
- Test with finger (not stylus) to simulate real usage
- Verify all interactive elements are easily tappable without mis-taps

## UI Wireframe

**Note:** This story implements technical accessibility enhancements that apply across all existing UI components rather than introducing new screens. See the frontend design system documentation for how these patterns are integrated into each component.

**Technical Implementation:**
- Minimum touch target size of 44x44 pixels (Apple iOS guidelines, WCAG 2.1 AA)
- Recommended size of 48x48 pixels (Android Material Design) for optimal usability
- Button sizing with min-height: 44px, min-width: 44px, and adequate padding (12px 24px)
- Icon-only buttons sized at 48x48 pixels with 12px internal padding
- Checkbox and radio button hit areas increased with padding (minimum 12px)
- Adequate spacing between interactive elements (minimum 8px horizontal, 12px vertical)
- Mobile-specific considerations: spacious navigation menus, tall form inputs (min 44px), dropdown options (min 44px per option)
- Audit procedure using browser DevTools to inspect element dimensions
- Testing on actual iOS and Android devices with finger interaction (not stylus)

---
