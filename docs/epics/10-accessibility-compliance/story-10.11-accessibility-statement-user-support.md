# Story 10.11: Accessibility Statement & User Support

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **user with accessibility needs**,
I want **an accessibility statement and support contact**,
So that **I know the platform's commitment to accessibility and can report issues**.

**Acceptance Criteria:**

**Given** The platform is publicly accessible
**When** I navigate to `/accessibility` or footer link "Accessibility"
**Then** I see an Accessibility Statement page with:

**Section 1: Commitment**
- "AI Made For All is committed to ensuring digital accessibility for all users, including those with disabilities. We strive to meet WCAG 2.1 Level AA standards."

**Section 2: Conformance Status**
- "This platform is [Fully Conformant / Partially Conformant / Non-Conformant] with WCAG 2.1 Level AA."
- Date of last accessibility audit: [Date]
- Link to detailed audit report (if public)

**Section 3: Accessible Features**
- ✅ Keyboard navigation support
- ✅ Screen reader compatibility (NVDA, JAWS, VoiceOver)
- ✅ Video captions and transcripts
- ✅ High contrast mode
- ✅ Dyslexia-friendly formatting options
- ✅ Touch target sizes meet 44x44px minimum
- ✅ Reduced motion support

**Section 4: Known Issues**
- List any known accessibility issues with:
  - Description of issue
  - Affected page/component
  - Workaround (if available)
  - Expected resolution date
- Example: "Video player caption customization is currently limited. We are working on enhanced caption settings (Expected: Q2 2025)."

**Section 5: Feedback & Support**
- "We welcome feedback on the accessibility of this platform. If you encounter any accessibility barriers, please contact us:"
- Email: accessibility@ai-made-for-all.com
- Contact form: Link to `/contact` with "Accessibility Issue" option
- Response time commitment: "We aim to respond within 2 business days."

**Section 6: Third-Party Content**
- "Some content (e.g., embedded videos, third-party integrations) may not be fully under our control. We work with vendors to ensure accessibility."

**Section 7: Testing & Compatibility**
- Browser support: Chrome ≥ 100, Edge ≥ 100, Safari ≥ 14, Firefox ≥ 100
- Screen readers tested: NVDA, JAWS, VoiceOver
- Mobile: iOS ≥ 14, Android ≥ 10

**And** Footer includes:
- Link to Accessibility Statement
- Quick link to accessibility settings: `/settings/accessibility`

**And** Contact form for accessibility issues:
- Pre-filled subject: "Accessibility Issue Report"
- Fields: Name, Email, Page/Feature, Description of Issue, Assistive Technology Used (optional)
- Submitted tickets routed to accessibility team

## UI Wireframe

```
┌─────────────────────────────────────────────────────────────────────┐
│ AI Made For All - Accessibility Statement                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Accessibility Statement                                             │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Our Commitment                                               │  │
│  │                                                               │  │
│  │ AI Made For All is committed to ensuring digital             │  │
│  │ accessibility for all users, including those with            │  │
│  │ disabilities. We strive to meet WCAG 2.1 Level AA            │  │
│  │ standards.                                                    │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Conformance Status                                           │  │
│  │                                                               │  │
│  │ Status: Partially Conformant with WCAG 2.1 Level AA         │  │
│  │ Last Audit: January 15, 2025                                 │  │
│  │                                                               │  │
│  │ [ View Detailed Audit Report ]                               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Accessible Features                                          │  │
│  │                                                               │  │
│  │ ✓ Keyboard Navigation      Full keyboard support             │  │
│  │ ✓ Screen Reader Support    NVDA, JAWS, VoiceOver tested     │  │
│  │ ✓ Video Captions          All videos have captions           │  │
│  │ ✓ High Contrast Mode      Enhanced visibility option         │  │
│  │ ✓ Dyslexia-Friendly       Alternative font options           │  │
│  │ ✓ Touch Target Sizing     Minimum 44x44px targets            │  │
│  │ ✓ Reduced Motion          Respects motion preferences        │  │
│  │                                                               │  │
│  │ [ Adjust Accessibility Settings ]                            │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Known Issues                                                 │  │
│  │                                                               │  │
│  │ We are actively working to improve accessibility:            │  │
│  │                                                               │  │
│  │ • Video Player Caption Customization                         │  │
│  │   Currently limited options for caption styling              │  │
│  │   Expected Resolution: Q2 2025                               │  │
│  │   Workaround: Use OS-level caption settings                  │  │
│  │                                                               │  │
│  │ • Third-Party Content                                        │  │
│  │   Some embedded content may have accessibility gaps          │  │
│  │   Expected Resolution: Ongoing vendor collaboration          │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Feedback & Support                                           │  │
│  │                                                               │  │
│  │ We welcome feedback on platform accessibility. If you        │  │
│  │ encounter any barriers, please contact us:                   │  │
│  │                                                               │  │
│  │ Email: accessibility@ai-made-for-all.com                     │  │
│  │ Response Time: Within 2 business days                        │  │
│  │                                                               │  │
│  │ [ Report Accessibility Issue ]                               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Third-Party Content                                          │  │
│  │                                                               │  │
│  │ Some content (e.g., embedded videos, third-party            │  │
│  │ integrations) may not be fully under our control. We work   │  │
│  │ with vendors to ensure accessibility compliance.             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Testing & Compatibility                                      │  │
│  │                                                               │  │
│  │ Browser Support:                                             │  │
│  │ • Chrome ≥ 100  • Edge ≥ 100  • Safari ≥ 14  • Firefox ≥ 100 │  │
│  │                                                               │  │
│  │ Screen Readers Tested:                                       │  │
│  │ • NVDA (Windows)  • JAWS (Windows)  • VoiceOver (macOS/iOS) │  │
│  │                                                               │  │
│  │ Mobile Support:                                              │  │
│  │ • iOS ≥ 14        • Android ≥ 10                             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

### Mobile Layout (375px)

```
+----------------------------------+
| Accessibility Statement          |
+----------------------------------+
|                                  |
| OUR COMMITMENT                   |
|                                  |
| We're committed to ensuring      |
| digital accessibility for all    |
| users. WCAG 2.1 Level AA.        |
|                                  |
| Status: Partially Conformant     |
| Last Audit: Jan 15, 2025         |
|                                  |
| [View Audit Report]              |
+==================================+
| ACCESSIBLE FEATURES              |
|                                  |
| ✓ Keyboard Navigation            |
| ✓ Screen Reader Support          |
| ✓ Video Captions                 |
| ✓ High Contrast Mode             |
| ✓ Dyslexia-Friendly              |
| ✓ Touch Target Sizing            |
| ✓ Reduced Motion                 |
|                                  |
| [Adjust Settings]                |
+==================================+
| KNOWN ISSUES                     |
|                                  |
| • Caption customization limited  |
|   Resolution: Q2 2025            |
|                                  |
| • Third-party content gaps       |
|   Resolution: Ongoing            |
+==================================+
| REPORT AN ISSUE                  |
|                                  |
| Found an accessibility barrier?  |
| We want to hear from you.        |
|                                  |
| [Report Issue]                   |
+----------------------------------+
```

### Component Mapping (shadcn/ui)

- **Container:** `<div className="container mx-auto p-6">`
- **Statement Sections:** `<Card>` components for each section
- **Feature Checklist:** `<div className="space-y-2">` with checkmark icons
- **Status Badge:** `<Badge variant="default">` for conformance status
- **Audit Date:** `<p className="text-sm text-muted-foreground">`
- **View Audit Button:** `<Button variant="outline">`
- **Adjust Settings Button:** `<Button variant="default">`
- **Known Issues:** `<Alert>` component with info variant
- **Contact Form:** Form components from shadcn/ui
- **Submit Button:** `<Button variant="default">`

### State Variants

**Form Submitted Success:**
```
+------------------------------------------------------------------+
|  ✓ Issue Reported Successfully                                   |
|                                                                  |
|  Thank you for reporting this accessibility issue.               |
|  Our team will review it within 2 business days.                 |
|                                                                  |
|  Reference ID: ACC-2024-00123                                    |
|                                                                  |
|                                         [Back to Statement]      |
+------------------------------------------------------------------+
```

**Loading Audit Report:**
```
+------------------------------------------------------------------+
|  Loading accessibility audit report...                           |
|                                                                  |
|  ████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░           |
+------------------------------------------------------------------+
```

### Navigation Flow

- **Entry Points:**
  - Footer → "Accessibility" link
  - Settings → "Accessibility Statement"
  - Help menu → "Accessibility"
  - First-time user → Onboarding accessibility info

- **Exit Points:**
  - "View Audit Report" → PDF download or detailed report page
  - "Adjust Settings" → Story 10.5 (Dyslexia), Story 10.6 (Contrast)
  - "Report Issue" → Contact form
  - Footer links → Other help pages

- **Related Screens:**
  - Story 10.5: Dyslexia-Friendly Formatting
  - Story 10.6: Color Contrast & High Contrast Mode
  - Story 10.9: Form Accessibility (contact form uses this)
  - Help/Support pages

### Accessibility Notes

- Statement uses clear, plain language (Grade 8-10 reading level)
- Heading hierarchy properly structured (h1, h2, h3)
- Feature checklist uses semantic list with `role="list"`
- Conformance status prominently displayed
- Contact form follows Story 10.9 accessibility patterns
- Audit report downloadable in accessible PDF format
- Known issues section shows transparency and commitment
- Issue report form has clear labels and error handling
- All links descriptive (not "click here")
- Page itself demonstrates accessibility features described
- Response time commitment clearly stated (2 business days)

---

┌─────────────────────────────────────────────────────────────────────┐
│ Report Accessibility Issue - Contact Form                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Subject: Accessibility Issue Report                                │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Your Name (required) *                                       │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │                                                          │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Email Address (required) *                                   │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │                                                          │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Page/Feature Affected (required) *                           │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ e.g., Course Dashboard, Video Player, Assessment Page   │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Description of Issue (required) *                            │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ Please describe the accessibility barrier you            │ │  │
│  │ │ encountered...                                            │ │  │
│  │ │                                                          │ │  │
│  │ │                                                          │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Assistive Technology Used (optional)                         │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ e.g., NVDA, JAWS, VoiceOver, Dragon NaturallySpeaking  │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Browser & Operating System (optional)                        │  │
│  │ ┌───────────────────────────────────────────────────────────┐ │  │
│  │ │ e.g., Chrome 120 on Windows 11                          │ │  │
│  │ └───────────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  [ Submit Report ]  [ Cancel ]                                      │
│                                                                      │
│  We will respond within 2 business days.                            │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘

Legend:
- ✓ Feature checkmark
- * Required field indicator
- [ Button ] Clickable action
```

---
