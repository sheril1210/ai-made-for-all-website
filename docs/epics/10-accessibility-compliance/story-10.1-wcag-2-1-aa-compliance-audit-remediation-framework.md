# Story 10.1: WCAG 2.1 AA Compliance Audit & Remediation Framework

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **developer**,
I want **an accessibility audit framework and remediation checklist**,
So that **I can systematically identify and fix accessibility issues across the platform**.

**Acceptance Criteria:**

**Given** The platform has multiple pages built (Tier 1 & 2)
**When** I conduct an accessibility audit
**Then** I use the following audit process:

**Audit Tools:**
- Automated: axe DevTools browser extension
- Automated: Lighthouse accessibility score (target: 95+)
- Automated: Pa11y CI in GitHub Actions (CI/CD integration)
- Manual: NVDA screen reader testing (Windows)
- Manual: JAWS screen reader testing (Windows)
- Manual: VoiceOver testing (macOS, iOS)
- Manual: Keyboard-only navigation testing (Tab, Enter, Space, Arrow keys)

**Audit Scope (All Major Pages):**
- ✅ Homepage / Landing page
- ✅ Course catalog
- ✅ Course detail / preview page
- ✅ Module viewer
- ✅ Assessment pages (MCQ, text, file upload)
- ✅ Assessment results page
- ✅ Dashboard (student, parent, teacher, professional, admin)
- ✅ Profile settings
- ✅ Certificate pages
- ✅ Dreyfus progression tracker
- ✅ Analytics dashboards
- ✅ Notification center
- ✅ Authentication pages (login, registration, password reset)

**WCAG 2.1 AA Criteria Checklist:**

**1. Perceivable**
- ✅ 1.1.1 Non-text Content: All images have alt text
- ✅ 1.2.1 Audio-only and Video-only: Transcripts provided
- ✅ 1.2.2 Captions: All video content has captions (FR99)
- ✅ 1.3.1 Info and Relationships: Semantic HTML (headings, lists, tables)
- ✅ 1.4.3 Contrast (Minimum): Text contrast ≥ 4.5:1 (NFR43)
- ✅ 1.4.4 Resize Text: Text resizable to 200% without loss of functionality
- ✅ 1.4.11 Non-text Contrast: UI components have ≥ 3:1 contrast

**2. Operable**
- ✅ 2.1.1 Keyboard: All functionality available via keyboard (FR98, NFR39)
- ✅ 2.1.2 No Keyboard Trap: Keyboard focus not trapped
- ✅ 2.4.3 Focus Order: Logical tab order
- ✅ 2.4.7 Focus Visible: Visible focus indicator on all interactive elements
- ✅ 2.5.5 Target Size: Touch targets ≥ 44x44px (NFR44)

**3. Understandable**
- ✅ 3.1.1 Language of Page: HTML lang attribute set
- ✅ 3.2.1 On Focus: No unexpected context changes on focus
- ✅ 3.3.1 Error Identification: Form errors clearly described
- ✅ 3.3.2 Labels or Instructions: Form inputs have labels

**4. Robust**
- ✅ 4.1.2 Name, Role, Value: All UI components have accessible names and roles
- ✅ 4.1.3 Status Messages: ARIA live regions for dynamic content

**And** Remediation workflow:
1. Run automated tools (axe, Lighthouse, Pa11y)
2. Document all issues in spreadsheet: Page, Issue, WCAG Criterion, Severity (Critical/High/Medium/Low), Status (Open/In Progress/Fixed)
3. Prioritize critical and high-severity issues first
4. Fix issues page-by-page
5. Re-test with automated tools + manual screen reader testing
6. Mark as "Fixed" only when verified by screen reader

**And** Accessibility CI/CD integration:
```yaml
# GitHub Actions workflow
- name: Run Pa11y CI
  run: npm run test:a11y
  # Fails build if critical issues found
```

**And** Accessibility documentation:
- Create `docs/accessibility.md` with compliance status
- List all pages audited, scores, and known issues (if any)
- Include testing procedure for developers

## UI Wireframe

**Note:** This story implements a technical accessibility audit and remediation framework that applies across all existing UI components rather than introducing new screens. See the frontend design system documentation for how these patterns are integrated into each component.

**Technical Implementation:**
- Automated testing with axe DevTools, Lighthouse (95+ score target), and Pa11y CI in GitHub Actions
- Manual testing with NVDA, JAWS, VoiceOver screen readers and keyboard-only navigation
- Comprehensive audit of all major pages (homepage, course catalog, dashboards, assessments, etc.)
- WCAG 2.1 AA criteria checklist covering Perceivable, Operable, Understandable, and Robust principles
- Remediation workflow with issue tracking (Page, Issue, WCAG Criterion, Severity, Status)
- CI/CD integration that fails builds on critical accessibility issues
- Documentation in `docs/accessibility.md` with compliance status and testing procedures

---
