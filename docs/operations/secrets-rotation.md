# Secrets Rotation Procedures

**Story 11.10: Deployment Configuration & Environment Management**

## Overview

This document outlines the procedures for rotating API keys and secrets to maintain security. All secrets should be rotated on a regular schedule and immediately if there is any suspicion of compromise.

## Rotation Schedule

| Secret | Frequency | Priority | Procedure |
|--------|-----------|----------|-----------|
| Supabase Anon Key | Quarterly | High | See [Supabase Anon Key](#supabase-anon-key-rotation) |
| Supabase Service Role Key | Annually | Critical | See [Supabase Service Role Key](#supabase-service-role-key-rotation) |
| Sentry Auth Token | Quarterly | High | See [Sentry Auth Token](#sentry-auth-token-rotation) |
| Vercel Token | Quarterly | High | See [Vercel Token](#vercel-token-rotation) |
| Upstash Redis Token | Quarterly | High | See [Redis Token](#redis-token-rotation) |
| Resend API Key | Quarterly | Medium | See [Resend API Key](#resend-api-key-rotation) |

## Emergency Rotation

If a secret is **accidentally exposed** or **suspected compromise**:

1. **Immediately rotate** the affected secret (don't wait for scheduled rotation)
2. **Monitor** for suspicious activity for 24 hours
3. **Document** the incident in the security log
4. **Update** all environments (staging and production)
5. **Notify** team members once rotation is complete

## Supabase Anon Key Rotation

**Frequency:** Quarterly
**Environment Variables:** `NEXT_PUBLIC_SUPABASE_ANON_KEY`
**Risk Level:** High (exposed in browser, but protected by RLS)

### Steps

1. **Go to Supabase Dashboard**
   - Navigate to Project Settings
   - Click "API" tab
   - Find "Anon Public" key

2. **Generate New Key**
   - Click the key to view options
   - Click "Regenerate" button
   - Confirm the action
   - Copy the new key

3. **Update Staging Environment**
   - Go to Vercel project settings
   - Click "Environment Variables"
   - Find `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Update value for `preview` environment
   - Test in staging: `https://staging.ai-made-for-all.com`
   - Verify all features work (login, data access, etc.)

4. **Update Production Environment**
   - Update `NEXT_PUBLIC_SUPABASE_ANON_KEY` for `production` environment
   - Deploy to production
   - Monitor logs for errors

5. **Update Local Development** (if applicable)
   - Update `.env.local` with new key
   - Test locally with `npm run dev`

6. **Invalidate Old Key** (if kept for backward compatibility)
   - Document when old key will be fully disabled
   - Set expiration reminder

7. **Document Rotation**
   - Record in security log
   - Note date, person, and any issues

### Testing After Rotation

```bash
# Test authentication
# Visit login page and verify login works

# Test data access
# Check that courses, assessments, user data loads correctly

# Check API calls
# Monitor network tab for Supabase calls (should have new key)
```

## Supabase Service Role Key Rotation

**Frequency:** Annually
**Environment Variables:** `SUPABASE_SERVICE_ROLE_KEY`
**Risk Level:** Critical (bypasses all RLS policies)

### Steps

1. **Schedule Maintenance Window**
   - Pick a low-traffic time
   - Notify team of upcoming brief service interruption
   - Plan for 15-30 minute downtime

2. **Go to Supabase Dashboard**
   - Navigate to Project Settings
   - Click "API" tab
   - Find "Service Role Secret" key
   - Note the current key (for fallback)

3. **Generate New Key**
   - Click key to view options
   - Click "Regenerate" button
   - Confirm (this will invalidate old key immediately)
   - Copy the new key

4. **Update Environments**
   - Update Vercel `SUPABASE_SERVICE_ROLE_KEY` for `preview` environment
   - Update Vercel `SUPABASE_SERVICE_ROLE_KEY` for `production` environment
   - Deploy to staging first, verify no errors
   - Deploy to production, monitor logs

5. **Verify Server-Side Operations**
   - Check admin endpoints work
   - Verify background jobs execute
   - Check error logs for authentication failures

6. **Confirm Old Key is Disabled**
   - Verify in Supabase dashboard that old key no longer works
   - Test with curl if needed:
     ```bash
     curl -H "apikey: <old-key>" \
       https://your-project.supabase.co/rest/v1/users
     # Should return 401 Unauthorized
     ```

7. **Document Rotation**
   - Record in security log
   - Note date, person, environment affected

### Important Notes

- **No going back:** Once regenerated, the old key is immediately invalid
- **Monitor closely:** Watch error logs for authentication failures
- **Test thoroughly:** All server-side operations must work with new key
- **Document well:** Record exactly when rotation occurred and by whom

## Sentry Auth Token Rotation

**Frequency:** Quarterly
**Environment Variables:** `SENTRY_AUTH_TOKEN`
**Risk Level:** High (enables error tracking)

### Steps

1. **Go to Sentry Dashboard**
   - Navigate to Settings > Organization > Auth Tokens
   - Find the token used by AI Made For All
   - View the token's last usage

2. **Create New Token**
   - Click "Create New Token"
   - Name: `ai-made-for-all-production`
   - Scopes needed:
     - `project:releases`
     - `releases:read`
     - `releases:write`
     - `event:read`
   - Generate token

3. **Update Vercel Environment Variables**
   - Preview: Update `SENTRY_AUTH_TOKEN`
   - Production: Update `SENTRY_AUTH_TOKEN`
   - Deploy and verify Sentry events are logged

4. **Verify Error Tracking**
   - Go to Sentry dashboard
   - Check that recent events are still being captured
   - Verify error alerts still work

5. **Revoke Old Token**
   - Go to Sentry Settings > Organization > Auth Tokens
   - Find old token
   - Click "Revoke"
   - Confirm

6. **Document Rotation**
   - Record in security log
   - Note date and person

## Vercel Token Rotation

**Frequency:** Quarterly
**Environment Variables:** `VERCEL_TOKEN`
**Risk Level:** High (enables deployments)

### Steps

1. **Go to Vercel Account Settings**
   - Visit vercel.com
   - Click personal icon > Settings
   - Click "Tokens" in left sidebar

2. **Identify Current Token**
   - Find the token used for CI/CD
   - Note the last used date

3. **Create New Token**
   - Click "Create" button
   - Name: `ai-made-for-all-ci-cd`
   - Scope: Select "Full Account"
   - Expiration: Optional (recommended: 3 months)
   - Create token and copy

4. **Update Environment Variables**
   - Go to Vercel Project Settings
   - Click "Environment Variables"
   - Update or create `VERCEL_TOKEN`
   - For both `preview` and `production`

5. **Test CI/CD Pipeline**
   - Commit a small change to `develop` branch
   - Watch deployment execute successfully
   - Verify staging environment updates

6. **Revoke Old Token**
   - Go back to Vercel Settings > Tokens
   - Find old token
   - Click delete/revoke icon
   - Confirm

7. **Document Rotation**
   - Record in security log
   - Note date and CI/CD status

## Redis Token Rotation

**Frequency:** Quarterly
**Environment Variables:** `UPSTASH_REDIS_REST_TOKEN`, `UPSTASH_REDIS_REST_URL`
**Risk Level:** High (enables rate limiting and caching)

### Steps

1. **Go to Upstash Console**
   - Navigate to https://console.upstash.com
   - Select the Redis database for AI Made For All

2. **View Current Configuration**
   - Find "REST API" section
   - Note the current URL and token

3. **Generate New Credentials**
   - Click "Regenerate Token"
   - Confirm action
   - Copy new token
   - Copy URL (should remain the same)

4. **Update Vercel Environment Variables**
   - Update `UPSTASH_REDIS_REST_TOKEN`
   - Update `UPSTASH_REDIS_REST_URL` (if changed)
   - For both `preview` and `production`

5. **Verify Rate Limiting Works**
   - Test API endpoints to ensure rate limiting still works
   - Check Redis database in Upstash console for activity

6. **Confirm Old Token is Disabled**
   - The new token regeneration should immediately disable the old one
   - Verify in console that old token no longer works

7. **Document Rotation**
   - Record in security log
   - Note date and any rate limiting incidents

## Resend API Key Rotation

**Frequency:** Quarterly
**Environment Variables:** `RESEND_API_KEY`
**Risk Level:** Medium (enables email sending)

### Steps

1. **Go to Resend Dashboard**
   - Navigate to https://resend.com/dashboard
   - Click "API Keys" in left sidebar

2. **View Current Key**
   - Find the active API key
   - Check last usage date

3. **Create New Key**
   - Click "Create API Key"
   - Name: `ai-made-for-all-production`
   - Copy the new key

4. **Update Vercel Environment Variables**
   - Update `RESEND_API_KEY`
   - For both `preview` and `production`

5. **Test Email Sending**
   - Trigger an email event (signup, certificate, etc.)
   - Verify email is received
   - Check Resend dashboard for activity

6. **Delete Old Key**
   - Go to Resend API Keys
   - Find old key
   - Click delete icon
   - Confirm

7. **Document Rotation**
   - Record in security log
   - Note date and test results

## Rotation Checklist

Use this checklist when rotating any secret:

```
[ ] Document current date and person rotating
[ ] Generate new secret/token
[ ] Test new secret in staging environment first
[ ] Verify all features work with new secret
[ ] Update production environment variable
[ ] Monitor logs for 1 hour after rotation
[ ] Verify old secret/token is revoked
[ ] Document in security log
[ ] Update this document if procedures changed
[ ] Set reminder for next rotation (quarterly/annually)
```

## Automation (Future)

Consider automating secret rotation using:
- **Vercel Secret Rotation:** Use Vercel integrations
- **HashiCorp Vault:** For centralized secret management
- **AWS Secrets Manager:** For production-grade rotation
- **GitHub Secrets:** For CI/CD automation

## Incident Log

Keep a log of all rotations and incidents:

```
Date: YYYY-MM-DD
Secret: [name]
Reason: [Scheduled rotation | Emergency rotation | [other]]
Person: [Name]
Status: [Success | Issues | Rollback]
Notes: [Any issues encountered or decisions made]
```

## References

- Story 11.10: Deployment Configuration & Environment Management
- Story 11.4: Security Hardening & Best Practices
- [Supabase API Keys](https://supabase.com/docs/guides/api/api-best-practices)
- [Sentry Auth Tokens](https://docs.sentry.io/api/auth/)
- [Vercel Access Tokens](https://vercel.com/docs/concepts/projects/environment-variables/managing-environment-variables#vercel-api-tokens)
- [Upstash Security](https://upstash.com/docs/redis/features/security)
