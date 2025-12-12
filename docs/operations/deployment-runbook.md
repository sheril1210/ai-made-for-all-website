# AI Made For All - Deployment Runbook

**Story 11.12 Deliverable - Production Deployment Guide**
**Last Updated:** December 12, 2025

---

## Quick Start

**For Experienced Deployments:**
```bash
# Verify environment
make verify-env

# Run pre-deployment checks
make pre-deploy-check

# Deploy to staging
make deploy-staging

# Run integration tests
npm run test:integration

# Deploy to production
make deploy-prod

# Smoke test production
make smoke-test

# Verify deployment
make verify-prod
```

---

## Prerequisites

### Access & Permissions

You'll need:
- [ ] GitHub push access to main/develop branches
- [ ] AWS IAM credentials (staging + production)
- [ ] Vercel deployment access
- [ ] Supabase admin access
- [ ] Sentry admin access
- [ ] DataDog (or monitoring tool) access

### Environment Setup

```bash
# Clone repository
git clone https://github.com/ai-made-for-all/platform.git
cd platform

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Edit environment variables
nano .env.local

# Verify setup
npm run verify-env
```

### Required Environment Variables

```bash
# Database
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyxxx...
SUPABASE_SERVICE_ROLE_KEY=eyxxx...

# Authentication
NEXTAUTH_SECRET=xxx...
NEXTAUTH_URL=https://ai-made-for-all.com

# Error Tracking
NEXT_PUBLIC_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx

# Analytics
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=xxx

# Email
SENDGRID_API_KEY=SG.xxx...

# Uptime Monitoring
UPTIME_ROBOT_API_KEY=xxx...

# Node Environment
NODE_ENV=production
```

---

## Pre-Deployment Checklist

### Code Quality

```bash
# Run linter
npm run lint
# ✓ Must pass with no errors

# Run type checker
npm run type-check
# ✓ Must pass with no errors

# Run unit tests
npm run test
# ✓ Must pass with ≥80% coverage

# Run security audit
npm audit
# ✓ Must show zero vulnerabilities
```

### Environment Verification

```bash
# Verify all required env vars present
npm run verify-env

# Check Supabase connection
npm run test:db-connection

# Test email delivery
npm run test:email

# Check API endpoints
npm run test:api-health
```

### Database State

```bash
# Verify database migrations current
npm run db:verify-migrations

# Check database backups
npm run db:verify-backup

# No pending data migrations
npm run db:check-pending
```

### Git State

```bash
# Ensure main branch is clean
git status
# ✓ Should show "working tree clean"

# Verify main is current
git pull origin main

# Check for uncommitted changes
git log -1 --format="%H %s"
```

---

## Deployment Flow

### Stage 1: Staging Deployment

**Duration:** 5-10 minutes

#### 1. Deploy to Staging

```bash
# Via GitHub Actions (automatic on develop branch push)
git push origin develop

# OR manually via Vercel
vercel --prod --env=staging

# Verify deployment
sleep 30
curl https://staging.ai-made-for-all.com
```

#### 2. Run Staging Tests

```bash
# Health checks
npm run test:health -- --target=staging

# Integration tests
npm run test:integration -- --target=staging

# E2E tests (critical paths only)
npm run test:e2e:critical -- --target=staging
```

#### 3. Verify Staging Services

- [ ] API responding (< 500ms)
- [ ] Database connected
- [ ] Email service working
- [ ] Sentry collecting errors
- [ ] Analytics tracking
- [ ] Uptime monitor passing

#### 4. Staging Smoke Test

```bash
# User signup/login
npm run test:smoke:auth -- --target=staging

# Course enrollment
npm run test:smoke:courses -- --target=staging

# Q&A post
npm run test:smoke:qa -- --target=staging

# Certificate generation
npm run test:smoke:certificates -- --target=staging
```

#### 5. Get Approval

- [ ] QA team approves staging
- [ ] Product team signs off
- [ ] No critical bugs found
- [ ] Performance acceptable

---

### Stage 2: Production Deployment

**Duration:** 5-15 minutes

#### 1. Create Release Tag

```bash
# Determine version (SEMVER)
VERSION=1.0.0

# Create tag
git tag -a v${VERSION} -m "Release version ${VERSION}"

# Push tag
git push origin v${VERSION}
```

#### 2. Notify Team

- [ ] Slack notification to #deployments
- [ ] Status page updated: "Deployment in progress"
- [ ] On-call engineer standing by
- [ ] Support team notified

#### 3. Deploy to Production

```bash
# Via Vercel
vercel --prod --env=production --token=$VERCEL_TOKEN

# Wait for build
# (Builds typically take 3-5 minutes)

# Verify deployment
sleep 60
curl https://ai-made-for-all.com
```

#### 4. Production Health Checks

```bash
# Verify all systems
npm run test:health -- --target=production

# Check key metrics
npm run verify-metrics -- --target=production

# Monitor error rate (should be < 0.5%)
npm run check-errors -- --target=production
```

#### 5. Production Smoke Tests

```bash
# Run all smoke tests
npm run test:smoke:all -- --target=production

# Monitor results
# ✓ All tests must pass
# ✓ No elevated error rates
# ✓ Response times normal
```

#### 6. Post-Deployment Verification

- [ ] SSL certificate valid
- [ ] All endpoints responding
- [ ] Database queries fast
- [ ] No spike in errors
- [ ] Analytics data flowing
- [ ] Support team has no complaints

#### 7. Update Status & Announce

```bash
# Update status page
make status-page-update "Deployment complete. All systems nominal."

# Announce deployment
slack-notify "#announcements" "🚀 Version ${VERSION} deployed to production"

# Update deployment log
make log-deployment v${VERSION}
```

---

## Rollback Procedure

### When to Rollback

Rollback **immediately** if:
- Error rate > 5% (vs. baseline)
- Response time > 2x baseline
- Key feature broken
- Database corruption
- Security issue

### Rollback Steps

**Duration:** 2-5 minutes

```bash
# Verify current version
curl https://api.ai-made-for-all.com/health

# Identify previous stable version
PREVIOUS_VERSION=$(git describe --tags --abbrev=0 --skip 1)

# Rollback via Vercel
vercel rollback --prod --token=$VERCEL_TOKEN

# Wait for rollback to deploy
sleep 60

# Verify rollback successful
curl https://ai-made-for-all.com

# Run smoke tests
npm run test:smoke:all -- --target=production

# Notify team
slack-notify "#deployments" "🔙 Rolled back from v${VERSION} to v${PREVIOUS_VERSION}"

# Investigation
make create-incident "Rollback from v${VERSION}"
```

---

## Monitoring During Deployment

### Key Metrics to Watch

**Real-Time Monitoring:**
- API response time (target: < 200ms)
- Error rate (target: < 0.5%)
- Database connection pool usage
- Memory usage (< 80%)
- CPU usage (< 70%)

### Tools

- **Vercel Analytics:** https://vercel.com/dashboard
- **Sentry:** https://sentry.io
- **DataDog:** https://app.datadoghq.com (if configured)
- **Uptime Robot:** https://uptimerobot.com
- **Status Page:** https://status.ai-made-for-all.com

### Alert Thresholds

Set up alerts for:
- HTTP 5xx errors > 10 in 5 minutes
- Response time p95 > 1000ms
- Database query time > 5 seconds
- CPU usage > 80%
- Memory usage > 90%
- Disk usage > 90%

---

## Post-Deployment Tasks

### Day 1

- [ ] Monitor error rates (< 1%)
- [ ] Check user signups (normal volume)
- [ ] Review Sentry for new issues
- [ ] Verify certificate generation working
- [ ] Check Q&A forum active
- [ ] Confirm email delivery working

### Week 1

- [ ] Monitor for unusual patterns
- [ ] Review user feedback
- [ ] Check analytics dashboard
- [ ] Verify backups running
- [ ] Review security logs
- [ ] Performance baseline established

### Monthly

- [ ] Review deployment metrics
- [ ] Update runbook based on lessons
- [ ] Security audit
- [ ] Dependency updates
- [ ] Database optimization review
- [ ] Disaster recovery drill

---

## Common Issues & Solutions

### Build Fails

```bash
# Clear cache and retry
rm -rf .next node_modules
npm install
npm run build

# Check Next.js logs
# Look for specific error
```

### Deployment Hangs

```bash
# Cancel current deployment
vercel cancel

# Check deployment status
vercel status

# Try again
vercel --prod
```

### Environment Variable Missing

```bash
# Verify all vars are set
npm run verify-env

# Add missing var
vercel env add VAR_NAME

# Redeploy
vercel --prod
```

### Database Migrations Failed

```bash
# Check migration status
supabase migration list

# View failed migration
supabase migration show <migration-id>

# Rollback migration if needed
supabase migration rollback <migration-id>

# Fix and rerun
supabase migration up
```

### SSL Certificate Issue

```bash
# Check certificate validity
openssl s_client -connect ai-made-for-all.com:443

# Renew if needed
certbot renew --force-renewal

# Verify renewal
certbot certificates
```

---

## Deployment Checklist

```markdown
## Pre-Deployment
- [ ] All tests passing (unit, integration, e2e)
- [ ] Code review approved
- [ ] Security audit passed
- [ ] Performance benchmarks acceptable
- [ ] Staging deployment successful
- [ ] Database backups current
- [ ] Rollback plan reviewed
- [ ] Team notified

## Deployment
- [ ] Version tagged in git
- [ ] Status page updated
- [ ] Production deployment initiated
- [ ] Health checks passing
- [ ] Smoke tests passing
- [ ] No error spike
- [ ] Performance normal
- [ ] Analytics active

## Post-Deployment
- [ ] Status page closed
- [ ] Deployment logged
- [ ] Team notified of success
- [ ] Monitoring active
- [ ] On-call engineer standing by
- [ ] First-hour issues monitored
- [ ] Post-deployment review scheduled
```

---

## Support & Escalation

### During Deployment

**Issues Encountered?**

1. **Slack Channel:** #deployments
2. **On-Call Engineer:** Check schedule
3. **Escalation:** Contact CTO
4. **Incident Commander:** Declare incident if needed

### Post-Deployment

**Found a Bug?**

1. Create GitHub issue with label `post-deploy-bug`
2. Prioritize by severity
3. Create hotfix if critical
4. Otherwise add to next sprint

### Deployment Retrospective

Schedule after each production deployment:
- What went well?
- What could improve?
- Process changes needed?
- Update runbook accordingly

---

## Additional Resources

- **Architecture:** docs/architecture.md
- **Database Migrations:** docs/database-migrations.md
- **Monitoring Setup:** docs/monitoring-setup.md
- **Disaster Recovery:** docs/disaster-recovery.md
- **Security Checklist:** docs/security-checklist.md
- **Environment Variables:** docs/environment-variables.md

---

**Deploy with Confidence**

Story 11.12 - Deployment Runbook Complete ✓
