# Story 10.6: Color Contrast Compliance & High Contrast Mode

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user with low vision or color blindness**,
I want **sufficient color contrast and a high-contrast mode**,
So that **I can read text and distinguish UI elements easily**.

**Acceptance Criteria:**

**Given** The platform uses colors for text, buttons, and UI elements
**When** I review all color combinations
**Then** All text meets WCAG AA contrast ratios (NFR43):
- Normal text (< 18pt): ≥ 4.5:1 contrast ratio
- Large text (≥ 18pt or bold ≥ 14pt): ≥ 3:1 contrast ratio
- UI components (buttons, form borders): ≥ 3:1 contrast ratio

**Color Palette Audit (UXR22):**
- Primary Blue: `#0066CC` on white → 7.5:1 ✅
- Success Green: `#008A00` on white → 4.5:1 ✅
- Warning Orange: `#CC5500` on white → 5.2:1 ✅
- Error Red: `#CC0000` on white → 6.1:1 ✅
- Body Text: `#1A1A1A` on white → 16.5:1 ✅

**When** Color contrast is insufficient
**Then** Colors are adjusted to meet minimum ratios
**And** Use WebAIM Contrast Checker or similar tool to validate

**When** I enable "High Contrast Mode" in settings
**Then** The following changes apply:
- Text color: Pure black (#000000)
- Background color: Pure white (#FFFFFF)
- Button borders: Thicker (3px solid black)
- Focus indicators: Thicker (3px solid blue)
- No transparency or gradients (solid colors only)
- Icons and graphics have high contrast outlines

**And** High contrast mode toggle:
- Available in `/settings/accessibility`
- ✅ Enable High Contrast Mode
- Applies immediately
- Saved in user settings

**And** Color blindness considerations:
- Avoid using color alone to convey information
- Example: Assessment results use icons + color:
  - ✓ Correct (green checkmark)
  - ✗ Incorrect (red X)
  - ⊙ Partial (orange circle)
- Status indicators have text labels:
  - "Active" (not just green dot)
  - "Failed" (not just red dot)

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────────────┐
│ Accessibility Settings - Color & Contrast                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Display Mode                                                        │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ High Contrast Mode                                           │  │
│  │                                                               │  │
│  │  [ ✓ ] Enable High Contrast Mode                            │  │
│  │                                                               │  │
│  │  When enabled:                                               │  │
│  │  • Pure black text on white background                       │  │
│  │  • Thicker borders on all elements                           │  │
│  │  • Enhanced focus indicators                                 │  │
│  │  • No gradients or transparency                              │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Color Theme Selector                                         │  │
│  │                                                               │  │
│  │  ( • ) Standard Mode                                         │  │
│  │  ┌────────────────────────────────────────────────────┐     │  │
│  │  │ ███ Primary Blue      ███ Success Green            │     │  │
│  │  │ ███ Warning Orange    ███ Error Red                │     │  │
│  │  │                                                     │     │  │
│  │  │ Sample Button:  [ Submit ]  (Secondary)            │     │  │
│  │  └────────────────────────────────────────────────────┘     │  │
│  │                                                               │  │
│  │  (   ) High Contrast Mode                                    │  │
│  │  ┌────────────────────────────────────────────────────┐     │  │
│  │  │ ███ Black Text       ███ White Background          │     │  │
│  │  │                                                     │     │  │
│  │  │ Sample Button: ┌─────────────┐ (Thicker borders)   │     │  │
│  │  │                │   Submit    │                      │     │  │
│  │  │                └─────────────┘                      │     │  │
│  │  └────────────────────────────────────────────────────┘     │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Color Contrast Ratios (WCAG AA Compliance)                   │  │
│  │                                                               │  │
│  │  ✓ Primary Blue:    7.5:1  (Meets AA)                       │  │
│  │  ✓ Success Green:   4.5:1  (Meets AA)                       │  │
│  │  ✓ Warning Orange:  5.2:1  (Meets AA)                       │  │
│  │  ✓ Error Red:       6.1:1  (Meets AA)                       │  │
│  │  ✓ Body Text:      16.5:1  (Meets AAA)                      │  │
│  │                                                               │  │
│  │  [ View Full Color Palette ] [ Test Custom Colors ]         │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Color Blindness Support                                      │  │
│  │                                                               │  │
│  │  Status Indicators:                                          │  │
│  │  ✓ Active    (icon + color)                                 │  │
│  │  ⊙ Pending   (icon + color)                                 │  │
│  │  ✗ Failed    (icon + color)                                 │  │
│  │                                                               │  │
│  │  Information is never conveyed by color alone                │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  [ Save Settings ]  [ Reset to Default ]                           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

Legend:
- [ ✓ ] Checkbox (checked)
- ( • ) Radio button (selected)
- (   ) Radio button (unselected)
- ███ Color swatch representation
```

### Mobile Layout (375px)

```
+----------------------------------+
| ← Settings                       |
| Color & Contrast                 |
+----------------------------------+
|                                  |
| THEME SELECTION                  |
|                                  |
| ( • ) Standard Theme             |
| (   ) High Contrast Mode         |
|                                  |
+==================================+
| CONTRAST RATIOS                  |
|                                  |
| ✓ Primary: 7.5:1 (AA)            |
| ✓ Success: 4.5:1 (AA)            |
| ✓ Warning: 5.2:1 (AA)            |
| ✓ Text: 16.5:1 (AAA)             |
|                                  |
+==================================+
| COLOR BLINDNESS                  |
|                                  |
| Status indicators use icons      |
| ✓ Active                         |
| ⊙ Pending                        |
| ✗ Failed                         |
|                                  |
+==================================+
|                                  |
| [Reset]      [Save Settings]     |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-4">`
- **Theme Selector:** `<RadioGroup>` with theme previews
- **Preview Cards:** `<Card>` showing theme colors and samples
- **Contrast Table:** `<Table>` with WCAG compliance indicators
- **Status Indicators:** Icons from lucide-react with descriptive text
- **Save Button:** `<Button variant="default">`

### State Variants

**High Contrast Enabled:**
```
+------------------------------------------------------------------+
|  ✓ High Contrast Mode Active                                     |
|                                                                  |
|  Enhanced visibility with increased contrast ratios.             |
|  All text meets WCAG AAA standards.                              |
+------------------------------------------------------------------+
```

**Testing Mode:**
```
+------------------------------------------------------------------+
|  Test Custom Colors                                              |
|                                                                  |
|  Background: [#FFFFFF]  Foreground: [#000000]                    |
|                                                                  |
|  Contrast Ratio: 21:1 (AAA ✓)                                    |
|                                                                  |
|  [Apply Test Colors]                                             |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Settings → "Display & Accessibility"
  - Accessibility settings → "Color & Contrast"
  - Quick settings menu → "High Contrast Toggle"

- **Exit Points:**
  - Save Settings → Apply theme globally
  - Reset → Restore default theme
  - Test Custom Colors → Color testing tool

- **Related Screens:**
  - Story 10.5: Dyslexia-Friendly Formatting
  - Story 10.11: Accessibility Statement

### Accessibility Notes

- High contrast mode uses semantic color tokens
- All interactive elements exceed WCAG AAA contrast (7:1)
- Status indicators never rely solely on color
- Theme changes announced to screen readers
- Contrast ratios calculated and displayed in real-time
- Color blind users supported with icon + text patterns
- Focus indicators highly visible in both themes
- Settings persist across sessions and devices

---
