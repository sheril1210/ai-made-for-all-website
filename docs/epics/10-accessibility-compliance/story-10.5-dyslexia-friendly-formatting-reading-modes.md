# Story 10.5: Dyslexia-Friendly Formatting & Reading Modes

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user with dyslexia or visual processing difficulties**,
I want **formatting options that make text easier to read**,
So that **I can learn comfortably without straining**.

**Acceptance Criteria:**

**Given** I am viewing any page with text content
**When** I enable "Dyslexia-Friendly Mode" in my profile settings
**Then** The following formatting changes are applied:

**Typography Changes (UXR23):**
- Font family changes from Inter to **Atkinson Hyperlegible**
  - Atkinson Hyperlegible is designed for low vision and dyslexia
  - Distinctive character shapes reduce confusion (e.g., "b" vs "d", "I" vs "l")
- Font included via Google Fonts or self-hosted

**Spacing Adjustments (NFR42):**
- Letter spacing increased: `letter-spacing: 0.05em;`
- Word spacing increased: `word-spacing: 0.1em;`
- Line height increased: `line-height: 1.8;` (default is 1.5)

**Paragraph Formatting:**
- Shorter line length: Max 70 characters per line (easier tracking)
- Left-aligned text (no justified text - creates uneven spacing)
- Increased paragraph spacing: `margin-bottom: 1.5rem;`

**Color Options:**
- Option to reduce color saturation (less visual strain)
- Option to change background color:
  - Default: White background (#FFFFFF)
  - Cream: Off-white (#FFFEF0) - reduces glare
  - Light Blue: Soft blue (#E6F2FF) - calming
- Text color auto-adjusts to maintain WCAG AA contrast ratio

**When** I navigate to `/settings/accessibility`
**Then** I see "Reading Mode Preferences" section with:
- ✅ Enable Dyslexia-Friendly Font (Atkinson Hyperlegible)
- ✅ Increase Letter Spacing
- ✅ Increase Line Height
- ✅ Reduce Line Length
- ✅ Background Color: [White / Cream / Light Blue]

**When** I toggle any setting
**Then** Changes apply immediately (no page reload)
**And** Preferences saved in `user_settings` table
**And** Settings persist across sessions and devices (fetched on login)

**And** CSS implementation:
```css
/* Global utility class applied when dyslexia mode is enabled */
.dyslexia-mode {
  font-family: 'Atkinson Hyperlegible', sans-serif;
  letter-spacing: 0.05em;
  word-spacing: 0.1em;
  line-height: 1.8;
}

.dyslexia-mode p {
  max-width: 70ch;
}
```

**And** Default state:
- Dyslexia-friendly mode is OFF by default (users opt in)
- Standard Inter font and default spacing apply

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────────────┐
│ Accessibility Settings - Reading Mode                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Reading Mode Preferences                                           │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Typography                                                    │  │
│  │                                                               │  │
│  │  [ ✓ ] Enable Dyslexia-Friendly Font                        │  │
│  │        (Atkinson Hyperlegible)                               │  │
│  │                                                               │  │
│  │  Preview: The quick brown fox jumps over the lazy dog        │  │
│  │           AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTt            │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Spacing                                                       │  │
│  │                                                               │  │
│  │  Letter Spacing                                              │  │
│  │  ├─────○─────────┤  Normal          Wide                     │  │
│  │                                                               │  │
│  │  Line Height                                                 │  │
│  │  ├─────○─────────┤  Compact         Expanded                 │  │
│  │                                                               │  │
│  │  [ ✓ ] Reduce Line Length (70 characters max)               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Background Color                                             │  │
│  │                                                               │  │
│  │  ( • ) White      Clean, standard background                 │  │
│  │  (   ) Cream      Reduces glare, softer on eyes              │  │
│  │  (   ) Light Blue Calming, reduces visual stress             │  │
│  │                                                               │  │
│  │  Sample Text:                                                │  │
│  │  ┌────────────────────────────────────────────────────┐     │  │
│  │  │ This is how your text will appear with the        │     │  │
│  │  │ selected background color and formatting options. │     │  │
│  │  └────────────────────────────────────────────────────┘     │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  [ Save Settings ]  [ Reset to Default ]                           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

Legend:
- [ ✓ ] Checkbox (checked)
- [   ] Checkbox (unchecked)
- ( • ) Radio button (selected)
- (   ) Radio button (unselected)
- ├───○───┤ Slider control
```

### Mobile Layout (375px)

```
+----------------------------------+
| ← Settings                       |
| Reading Preferences              |
+----------------------------------+
|                                  |
| FONT FAMILY                      |
|                                  |
| ( • ) OpenDyslexic               |
| (   ) Arial                      |
| (   ) Comic Sans MS              |
|                                  |
+==================================+
| TEXT SPACING                     |
|                                  |
| Letter: [Normal v]               |
| Word: [Normal v]                 |
| Line: [1.5 v]                    |
|                                  |
+==================================+
| PREVIEW                          |
|                                  |
| Neural networks learn            |
| from data by adjusting           |
| their internal weights.          |
|                                  |
+==================================+
|                                  |
| [Reset]      [Save Changes]      |
|                                  |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-4">`
- **Font Selector:** `<RadioGroup>` with custom font previews
- **Spacing Selects:** `<Select>` components for each spacing type
- **Preview Box:** `<Card className="bg-muted p-4">` with live font rendering
- **Apply Button:** `<Button variant="default">`
- **Reset Button:** `<Button variant="outline">`

### State Variants

**Custom Settings Applied:**
```
+------------------------------------------------------------------+
|  Reading Preferences                                             |
+------------------------------------------------------------------+
|  ✓ Custom dyslexia-friendly settings applied                     |
|                                                                  |
|  Font: OpenDyslexic                                              |
|  Letter Spacing: Wide                                            |
|  Word Spacing: Extra Wide                                        |
|  Line Height: 2.0                                                |
|                                                                  |
|  [Reset to Default]                                              |
+------------------------------------------------------------------+
```

**Loading Preview:**
```
+------------------------------------------------------------------+
|  PREVIEW                                                         |
|  Loading preview...                                              |
|  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Settings → "Reading Preferences"
  - First-time user prompt → "Customize reading experience"
  - Accessibility menu → "Dyslexia Support"

- **Exit Points:**
  - Save Changes → Apply settings globally and return
  - Reset → Restore defaults and show confirmation
  - Cancel → Discard changes

- **Related Screens:**
  - Story 10.6: High Contrast Mode
  - Settings hub

### Accessibility Notes

- Font previews use actual fonts for accurate representation
- Radio buttons properly labeled and keyboard accessible
- Preview updates announced to screen readers with aria-live
- Settings apply globally across all content
- OpenDyslexic font loaded dynamically when selected
- All controls meet minimum touch target size (44x44px)
- Focus indicators visible on all interactive elements

---
