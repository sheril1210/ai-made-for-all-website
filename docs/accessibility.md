# Accessibility Compliance Audit & Remediation Framework

This document outlines the framework for ensuring the platform maintains **WCAG 2.1 Level AA** compliance.

## Compliance Status
- **Target:** WCAG 2.1 Level AA
- **Lighthouse Score:** 95+ (Accessibility)
- **Status:** In Progress (Audit Phase)

## Audit Process

We use a combination of automated tools and manual verification to identify accessibility issues.

### 1. Automated Tools
- **axe DevTools:** Browser extension for real-time development checks.
- **Lighthouse:** Built-in Chrome DevTools audit (Target: 95+).
- **Pa11y CI:** Automated command-line tool for CI/CD integration.
  - Run locally: `npm run test:a11y`
  - Automated in GitHub Actions: `accessibility.yml`

### 2. Manual Verification
- **Screen Readers:**
  - **NVDA** (Windows)
  - **JAWS** (Windows)
  - **VoiceOver** (macOS, iOS)
- **Keyboard Navigation:**
  - Full site navigation using only `Tab`, `Enter`, `Space`, and arrow keys.
  - Verification of focus visibility and logical tab order.
- **Target Size:** Ensuring touch targets are at least 44x44px.

## Audit Scope (Major Pages)

- [ ] Homepage / Landing page (`/`)
- [ ] Course catalog (`/courses`)
- [ ] Course detail / preview page (`/courses/[slug]`)
- [ ] Module viewer (`/courses/[slug]/modules/[id]`)
- [ ] Assessment pages (MCQ, text, file upload) (`/assessments/[id]`)
- [ ] Assessment results page (`/assessments/[id]/results`)
- [ ] Dashboard (Student, Parent, Teacher, Admin)
- [ ] Profile settings (`/settings/profile`)
- [ ] Certificate pages (`/certificates/[id]`)
- [ ] Dreyfus progression tracker
- [ ] Analytics dashboards
- [ ] Notification center (`/notifications`)
- [ ] Authentication pages (login, registration, password reset)

## WCAG 2.1 AA Checklist

### 1. Perceivable
- [ ] **1.1.1 Non-text Content:** All images have meaningful alt text (or `alt=""` if decorative).
- [ ] **1.2.1 Audio-only and Video-only:** Transcripts provided for all media.
- [ ] **1.2.2 Captions:** All video content has synchronized captions.
- [ ] **1.3.1 Info and Relationships:** Proper use of semantic HTML (`<h1>`-`<h6>`, `<ul>`, `<ol>`, `<table>`).
- [ ] **1.4.3 Contrast (Minimum):** Text contrast ratio ≥ 4.5:1 (3:1 for large text).
- [ ] **1.4.4 Resize Text:** Text can be resized up to 200% without loss of content or functionality.
- [ ] **1.4.11 Non-text Contrast:** UI components (buttons, inputs) have contrast ≥ 3:1 against background.

### 2. Operable
- [ ] **2.1.1 Keyboard:** All functionality available via keyboard alone.
- [ ] **2.1.2 No Keyboard Trap:** Keyboard focus can be moved into and out of all components.
- [ ] **2.4.3 Focus Order:** Navigation follows a logical and intuitive sequence.
- [ ] **2.4.7 Focus Visible:** Interactive elements have a highly visible focus indicator.
- [ ] **2.5.5 Target Size:** Interactive targets are at least 44x44 CSS pixels.

### 3. Understandable
- [ ] **3.1.1 Language of Page:** The `lang` attribute is set on the `<html>` element.
- [ ] **3.2.1 On Focus:** No unexpected context changes (popups, redirects) occur when an element receives focus.
- [ ] **3.3.1 Error Identification:** Input errors are clearly identified and described in text.
- [ ] **3.3.2 Labels or Instructions:** Form fields have associated `<label>` elements or `aria-label`.

### 4. Robust
- [ ] **4.1.2 Name, Role, Value:** Custom components use ARIA to convey roles, names, and states.
- [ ] **4.1.3 Status Messages:** Dynamic content updates use `aria-live` regions where appropriate.

## Remediation Workflow

1.  **Run Automated Tools:** Periodically execute `npm run test:a11y` and review Lighthouse scores.
2.  **Document Issues:** Log findings in an audit log (e.g., `accessibility-audit.csv` or below).
3.  **Prioritize:** Address **Critical** and **High** severity issues first (e.g., keyboard traps, missing labels).
4.  **Fix:** Implement semantic HTML and ARIA patterns.
5.  **Re-test:** Verify fixes with both automated tools and manual screen reader testing.
6.  **Verify:** Only mark as "Fixed" when verified by at least one screen reader.

## Developer Guidelines
- Use Semantic HTML first; only use ARIA when necessary.
- Ensure all interactive elements are reachable via Tab.
- Always provide a `focus-ring` or equivalent visible state for interactive elements.
- Test with `npx pa11y-ci` before submitting PRs.
