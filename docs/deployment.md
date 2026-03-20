# Deployment Procedure & Runbook

AI Made For All uses a fully automated CI/CD pipeline with GitHub Actions and Vercel.

## Environments

- **Development**: Local environment ([http://localhost:3000](http://localhost:3000))
- **Staging**: [https://staging-ai-made-for-all.com](https://staging-ai-made-for-all.com) (auto-deployed from `develop`)
- **Production**: [https://ai-made-for-all.com](https://ai-made-for-all.com) (auto-deployed from `main`)

## Deployment Strategy

1. **Auto-Deploy to Staging**: Every push to the `develop` branch triggers a build and deploy to the staging environment.
2. **Pull Request Validation**: PRs to `develop` or `main` must pass all CI checks (linting, type-checking, unit tests, accessibility audits).
3. **Production Release**: Merging `develop` into `main` triggers the production deployment.
4. **Branch Protection**: Direct pushes to `main` are disabled. 2 reviews and passing CI are required.

## Post-Deployment Validation

After setiap deployment, the following checks are performed:
- [ ] Smoke tests for core workflows
- [ ] Health check endpoint verification (`/api/health`)
- [ ] Sentry alert baseline check
- [ ] Vercel Analytics baseline check

## Full Deployment Runbook

For a detailed step-by-step procedure including environment variable setup, database migrations, and manual verification steps, please refer to the **[Full Deployment Runbook](./operations/deployment-runbook.md)**.
