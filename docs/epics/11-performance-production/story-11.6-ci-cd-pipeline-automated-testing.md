# Story 11.6: CI/CD Pipeline & Automated Testing

**Epic:** Epic 11 - Performance & Production Readiness

As a **developer**,
I want **automated CI/CD with testing and deployment**,
So that **code changes are validated before production** (AR15).

**Acceptance Criteria:**

**Given** The codebase is in a GitHub repository
**When** A pull request is created or merged
**Then** The following CI/CD pipeline executes (AR15):

**GitHub Actions Workflow:**

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run type check
        run: npm run type-check

      - name: Run unit tests
        run: npm run test

      - name: Run accessibility tests
        run: npm run test:a11y

      - name: Run Lighthouse CI
        run: |
          npm run build
          npm run dev &
          sleep 10
          npm run test:lighthouse

      - name: Upload coverage
        uses: codecov/codecov-action@v3

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

**Test Suite:**
- ✅ Unit tests: Jest + @testing-library/react
- ✅ Integration tests: Playwright (E2E)
- ✅ Accessibility tests: Pa11y CI (Story 10.10)
- ✅ Lighthouse CI: Performance + Accessibility scores
- ✅ Type checking: TypeScript compiler
- ✅ Linting: ESLint with strict rules

**Deployment Strategy:**
- **Staging:** Auto-deploy `develop` branch to Vercel preview
- **Production:** Auto-deploy `main` branch to Vercel production after CI passes
- **Rollback:** Vercel allows instant rollback to previous deployment

**And** Branch protection rules:
- Require CI checks to pass before merging
- Require 1 code review approval (optional for solo dev)
- Prevent direct pushes to `main`

---

## Technical Implementation Overview

**Note:** This story implements backend/infrastructure enhancements for production readiness rather than user-facing UI components.

**Key Technical Aspects:**
- GitHub Actions workflow orchestrating multiple test stages (lint, type-check, unit, accessibility, performance)
- Automated deployment pipeline with staging (develop branch) and production (main branch) environments
- Lighthouse CI integration measuring performance and accessibility metrics on every pull request
- Code coverage tracking with Codecov integration and automated reporting
- Branch protection rules enforcing CI passage before merge to prevent broken deployments
- Instant rollback capability through Vercel's deployment history

**Integration Points:**
- Developers receive immediate feedback on code quality and test failures in pull requests
- Automated deployments eliminate manual deployment errors and reduce time to production
- Users benefit from consistent quality through enforced testing and validation gates
- Performance regressions caught before reaching production via Lighthouse CI scoring
- Staging environment allows stakeholders to preview changes before production release
- Zero-downtime deployments ensure users experience no interruption during updates

---
