# Security Best Practices & Secrets Rotation

This document outlines the security procedures for the AI Made For All platform, focusing on configuration management and secrets rotation.

## Configuration Management (AR16)

The platform follows a strict configuration management policy to ensure deployments are secure and reproducible:

1.  **Environment Variables Template**: A `.env.example` file is maintained in the root directory. This file is checked into version control and documents all required variables without exposing actual values.
2.  **Local Development**: Developers use a local `.env.local` file (ignored by Git) for local development setting.
3.  **Deployment Environments**: Secrets for Staging and Production are stored securely in the Vercel dashboard and never committed to code.
4.  **Configuration Validation**: All required environment variables are validated at startup using Zod in `src/lib/env.ts`.

## Secrets Rotation

To maintain a high level of security, API keys and secrets must be rotated periodically.

### Rotation Schedule

| Secret | Frequency | Responsibility |
| :--- | :--- | :--- |
| API Keys (Resend, Upstash, etc.) | Quarterly | Security Lead |
| Supabase Service Role Key | Annually | DevOps Lead |
| Sentry Auth Token | Annually | DevOps Lead |

### Procedures

#### Quarterly API Key Rotation (Resend, Upstash, Sentry)
1.  **Generate**: Create a new API key/token in the service provider's dashboard.
2.  **Staging Test**: Update the staging environment variables in the Vercel dashboard.
3.  **Verify**: Perform QA on the staging environment (`https://staging.ai-made-for-all.com`) to ensure the service still works.
4.  **Production Update**: Update the production environment variables in the Vercel dashboard.
5.  **Redeploy**: Trigger a production redeploy to ensure the new values are active.
6.  **Cleanup**: Deactivate or delete the old API keys in the service provider's dashboard.

#### Annual Supabase Service Role Key Rotation
1.  **Coordinate**: Schedule a brief maintenance window if high-risk.
2.  **Roll Key**: Use the Supabase dashboard to roll the Service Role Key.
3.  **Vercel Update**: Immediately update `SUPABASE_SERVICE_ROLE_KEY` in Vercel for both Staging and Production.
4.  **Redeploy**: Redeploy all active branches that use this key.
5.  **Verify**: Test critical backend functions (e.g., admin actions, complex data migrations) that bypass RLS.

### Emergency Response
In the event of a credential leak (e.g., accidental commit of a secret):
1.  **Immediate Rotation**: Rotate the compromised secret immediately regardless of the schedule.
2.  **History Cleanup**: Use tools like BFG Repo-Cleaner or `git filter-repo` to remove the secret from Git history.
3.  **Audit Logs**: Review Sentry, Supabase, and Vercel logs for any unauthorized access during the leak period.
