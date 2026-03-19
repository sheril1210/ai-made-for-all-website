# Accessibility Compliance & Continuous Monitoring

This document outlines the framework for ensuring the platform maintains **WCAG 2.1 Level AA** compliance through automated testing and continuous monitoring.

## Compliance Targets
- **Standard:** WCAG 2.1 Level AA
- **Lighthouse Score:** 95+ (Accessibility)
- **Status:** Integrated into CI/CD

## Automated Testing Suite

We use a combination of tools to catch accessibility regressions early:

### 1. Pa11y CI (Command-line Audit)
Automated multi-page auditing using `pa11y-ci`.
- **Config:** `pa11y-ci.json`
- **Run Locally:** `npm run test:a11y`
- **CI Tool:** Runs on every PR; blocks merge on violations.

### 2. Playwright E2E (Keyboard Navigation)
Verifies that all interactive elements are reachable and operable via keyboard.
- **Test:** `tests/accessibility/keyboard-navigation.spec.ts`
- **Run Locally:** `npm run test:a11y:e2e`
- **CI Tool:** Runs as part of the accessibility audit job.

### 3. Lighthouse CI (Performance & A11y)
Automated scoring for accessibility and performance.
- **Config:** `lighthouserc.json`
- **Run Locally:** `npm run test:lighthouse`
- **CI Tool:** Ensures minimum score of 0.95 for accessibility.

### 4. Jest + @testing-library/react (Unit Tests)
Component-level accessibility checks using `jest-axe`.
- **Setup:** `jest.setup.js`
- **Run Locally:** `npm test`
- **Example Usage:**
  ```javascript
  import { render } from '@testing-library/react';
  import { axe } from 'jest-axe';

  test('Component has no accessibility violations', async () => {
    const { container } = render(<MyComponent />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
  ```

## Continuous Monitoring in Production

- **Sentry Monitoring:** Client-side accessibility-related errors (e.g., missing labels, focus deaths) are logged as warnings for review.
- **Vercel Analytics:** Lighthouse scores are tracked over time to detect performance or accessibility regressions.
- **Weekly Compliance Reports:** An automated report is generated every Sunday at midnight via GitHub Actions, summarizing the week's accessibility health.

## Developer Workflow & Requirements

Before submitting a Pull Request, developers MUST ensure:

1. **Automated Tests Pass:** Run `npm run test:a11y` and `npm run test:a11y:e2e` locally.
2. **Keyboard Navigation:** Manually verify that any new components can be navigated entirely using the `Tab` key and that focus indicators are highly visible.
3. **Semantic HTML:** Use semantic elements (`<main>`, `<nav>`, `<button>`, etc.) correctly. Prefer semantic HTML over custom ARIA whenever possible.
4. **Color Contrast:** Verify that new UI elements meet WCAG 2.1 AA contrast ratios (4.5:1 for normal text).

## Accessibility Checklist for Pull Requests
- [ ] `npm run test:a11y` passes locally.
- [ ] No new keyboard navigation issues introduced.
- [ ] Interactive elements have visible focus states.
- [ ] All images have descriptive alt text or are marked as decorative.
- [ ] Form fields have associated labels or aria-labels.
- [ ] Lighthouse accessibility score remains ≥ 95.
