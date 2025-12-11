# Story 10.10: Accessibility Testing & Continuous Monitoring

**Epic:** Epic 10 - Accessibility & Compliance Features

As a **developer**,
I want **automated accessibility testing in CI/CD and continuous monitoring**,
So that **accessibility regressions are caught early and prevented**.

**Acceptance Criteria:**

**Given** The platform has automated tests
**When** I run the test suite
**Then** Accessibility tests are included:

**1. Pa11y CI (Command-line accessibility testing)**
```json
// pa11y-ci.json
{
  "urls": [
    "http://localhost:3000/",
    "http://localhost:3000/courses",
    "http://localhost:3000/dashboard",
    "http://localhost:3000/assessments/sample"
  ],
  "standard": "WCAG2AA",
  "timeout": 10000
}
```

```yaml
# GitHub Actions workflow
- name: Run Pa11y CI
  run: |
    npm run dev &
    sleep 10
    npx pa11y-ci --config pa11y-ci.json
```

**2. Jest + @testing-library/react (Unit tests)**
```javascript
// Example: Button component test
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('Button component has no accessibility violations', async () => {
  const { container } = render(<Button>Click Me</Button>);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

**3. Playwright E2E Tests (Keyboard navigation)**
```javascript
// tests/keyboard-navigation.spec.ts
test('User can navigate dashboard with keyboard only', async ({ page }) => {
  await page.goto('/dashboard');

  // Tab through interactive elements
  await page.keyboard.press('Tab');
  let focusedElement = await page.locator(':focus');
  await expect(focusedElement).toBeVisible();

  // Verify focus order is logical
  await page.keyboard.press('Tab');
  // ... continue testing
});
```

**4. Lighthouse CI (Performance + Accessibility)**
```yaml
# lighthouserc.json
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000/"],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:accessibility": ["error", {"minScore": 0.95}]
      }
    }
  }
}
```

**When** Accessibility tests fail in CI
**Then** Pull request is blocked from merging
**And** Developer is notified of specific violations
**And** Error log includes:
  - Page/component with violation
  - WCAG criterion violated
  - Suggested fix

**And** Continuous monitoring in production:
- Sentry monitors client-side errors (e.g., missing alt text logged as warning)
- Vercel Analytics tracks Lighthouse scores over time
- Weekly automated accessibility report generated (admin receives email)

**And** Documentation:
- `docs/accessibility.md` includes testing procedures
- Developers must run `npm run test:a11y` before submitting PR
- Accessibility checklist added to PR template

## UI Wireframe

**Note:** This story implements technical accessibility enhancements that apply across all existing UI components rather than introducing new screens. See the frontend design system documentation for how these patterns are integrated into each component.

**Technical Implementation:**
- Pa11y CI for command-line accessibility testing with WCAG2AA standard and configurable URLs
- Jest + @testing-library/react for unit tests with jest-axe integration to detect accessibility violations
- Playwright E2E tests for keyboard navigation testing (Tab key navigation, focus order verification)
- Lighthouse CI for performance and accessibility scoring (minimum 95% accessibility score)
- GitHub Actions workflow integration that blocks PRs when accessibility tests fail
- Error logging with specific violations: page/component, WCAG criterion violated, suggested fix
- Continuous monitoring in production: Sentry for client-side error tracking, Vercel Analytics for Lighthouse scores over time
- Weekly automated accessibility report generation sent to admin
- Documentation in `docs/accessibility.md` with testing procedures and PR checklist requiring `npm run test:a11y` before submission

---
