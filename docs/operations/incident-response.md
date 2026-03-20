# Incident Response Plan

**Story 11.11: Uptime Monitoring & Incident Response**

## Overview

This document defines how the team responds to incidents when AI Made For All experiences downtime or service degradation. The goal is to minimize user impact and restore service as quickly as possible.

## Incident Severity Levels

| Severity | Definition | Users Affected | Response Time | Example |
|----------|-----------|-----------------|---------------|---------|
| **P0 (Critical)** | Platform completely down | All users | Immediate (page admin) | Database completely unavailable |
| **P1 (High)** | Major feature broken | Many users (>50%) | 15 minutes | Login system down, assessments broken |
| **P2 (Medium)** | Minor feature broken | Few users (<50%) | 1 hour | Analytics page broken, Q&A down |
| **P3 (Low)** | Cosmetic issue | Single user or non-critical | Next business day | UI glitch, non-critical bug |

**Uptime Target (NFR31):** 99.5% availability during peak school hours (8 AM - 3 PM). Total allowed downtime is 0.75 hours (45 minutes) per month for peak window.

## Monitoring & Alerting

### Uptime Monitoring

The platform is continuously monitored by external services:

**Primary Monitor: UptimeRobot or Pingdom**
- Checks every 5 minutes
- Monitors three URLs:
  - `https://ai-made-for-all.com` (homepage)
  - `https://ai-made-for-all.com/api/health` (health check)
  - `https://ai-made-for-all.com/courses` (course catalog)

**Health Check Response:**
```json
{
  "status": "healthy|degraded|unhealthy",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "environment": "production",
  "services": {
    "database": "up|down",
    "storage": "up|down",
    "api": "up|down"
  },
  "responseTime": 245
}
```

Response codes:
- **200 OK:** Service is healthy
- **503 Service Unavailable:** Service is degraded or down (triggers alerts)

### Alert Channels

When an incident is detected, administrators receive alerts via:

1. **SMS (P0 only)** - Immediate page via phone
2. **Email** - All severity levels
3. **Slack** - Integration with team Slack workspace
4. **Webhook** - Custom integrations

**Alert Configuration in UptimeRobot/Pingdom:**
- P0: SMS + Email + Slack
- P1: Email + Slack
- P2: Email (batched)
- P3: Slack (non-urgent)

## P0 (Critical) Incident Response

When the platform is completely down:

### Immediate Actions (First 5 Minutes)

1. **Acknowledge the incident**
   - Message team on Slack: `[P0 INCIDENT] Platform down - {brief description}`
   - Acknowledge alert in monitoring system

2. **Check infrastructure status**
   - Vercel Status: https://vercel.com/docs/concepts/platform/status
   - Supabase Status: https://supabase.com/status
   - AWS Status: https://status.aws.amazon.com/ (if applicable)
   - Is the issue on our side or third-party?

3. **Check logs**
   - Vercel deployment logs: https://vercel.com/dashboard
   - Sentry errors: https://sentry.io
   - Application logs: Check Cloud Logs (if configured)

4. **Verify with health check**
   ```bash
   curl -v https://ai-made-for-all.com/api/health
   # Expected: 503 with error details
   ```

### Investigation (5-15 Minutes)

1. **Is it a recent deployment?**
   - Check Vercel deployments in last 30 minutes
   - If yes, prepare for potential rollback
   - Note commit hash and deployment time

2. **Check service status**
   - Can you connect to Supabase database?
   - Is Vercel responding?
   - Are API routes accessible at all?

3. **Assess impact**
   - Exactly what is broken? (auth, database, API, etc.)
   - How many users are affected?
   - Is data loss possible?

### Recovery (15+ Minutes)

**Option 1: Rollback to Last Known Good Deployment**
```
1. Go to Vercel Dashboard > Deployments
2. Find last successful deployment
3. Click "Promote to Production"
4. Monitor health check
5. Expected recovery: 2-5 minutes
```

**Option 2: Service Restart**
```
1. If issue is specific to our application:
   - Vercel will automatically retry failed deployments
   - May need to trigger new deployment:
     - git push to main branch
     - Or manually trigger deployment in Vercel
```

**Option 3: Database Issue**
```
1. Check Supabase status page
2. If Supabase is down:
   - Notify users immediately
   - Update status page
   - Wait for Supabase recovery
3. If connection issue:
   - Verify environment variables
   - Check network connectivity
   - Verify Supabase API key hasn't changed
```

### Communication

1. **Update Status Page** (if available)
   - "We are investigating an outage affecting all services"
   - Update every 15 minutes with progress

2. **Notify Stakeholders**
   - Slack #incidents channel: "P0 incident detected and under investigation"
   - Email to admin list if internal infrastructure issue
   - SMS alert already sent

3. **Public Communication** (if outage continues > 30 minutes)
   - Consider notifying users via email
   - Post to Twitter/public channels if available
   - "We are experiencing an outage and actively working on restoration"

### Post-Incident

1. **Verification**
   - Health check returns 200
   - Homepage loads
   - Login works
   - Can access courses and assessments

2. **Root Cause Documentation**
   - What caused the incident?
   - When did it start?
   - How long was downtime?
   - What resolved it?

3. **Schedule Post-Mortem**
   - Within 24 hours of incident
   - Discuss root cause
   - Plan prevention for future

## P1 (High) Incident Response

Major feature broken (login, assessments, etc.)

### Response Timeline

- **Alert received:** Email + Slack
- **Target response:** Within 15 minutes
- **Target resolution:** Within 1 hour

### Investigation Steps

1. Identify affected feature from Sentry
2. Check recent deployments
3. Check Supabase error logs
4. Test the feature in staging environment
5. Review user reports in app analytics

### Resolution Options

1. **Rollback deployment** if issue is in recent code
2. **Patch and redeploy** if fix is quick
3. **Disable feature** if major issue and no quick fix
4. **Database query optimization** if performance issue

### Communication

- Update Slack #incidents channel
- Email admin with status update after 30 minutes
- Update status page if public (optional)

## P2 (Medium) Incident Response

Minor feature broken affecting some users

### Response Timeline

- **Alert received:** Email
- **Target response:** Within 1 hour
- **Target resolution:** Within business day

### Investigation Steps

1. Assess impact (how many users?)
2. Check error tracking (Sentry)
3. Reproduce in staging
4. Plan fix

### Resolution

- Can often wait for next deployment
- Or deploy small hotfix during business hours
- Document in issue tracker

### Communication

- Email admin with incident details
- Include error messages and affected users
- Plan fix for next release

## P3 (Low) Incident Response

Cosmetic issues or very minor bugs

### Response Timeline

- **Alert received:** Slack (non-urgent)
- **Target response:** Next business day
- **Target resolution:** Next scheduled release

### Examples

- Small UI glitch
- Typo
- Non-functional feature
- Analytics display issue

### Resolution

- Add to backlog
- Include in next release
- No emergency response needed

## Incident Post-Mortem

Conduct within 24 hours of P0/P1 incidents:

### Agenda

1. **What happened?**
   - Timeline of events
   - When issue started
   - When detected
   - When resolved
   - Total downtime

2. **Why did it happen?**
   - Root cause analysis
   - Were there warnings?
   - Why wasn't it caught in staging?

3. **What should we do differently?**
   - Prevention: How to avoid in future?
   - Detection: Can we catch earlier?
   - Recovery: Can we resolve faster?

### Action Items

Create GitHub issues for:
- Preventing this incident type
- Improving monitoring
- Better testing procedures
- Documentation updates

### Communication

- Share post-mortem summary with team
- Document findings in wiki
- Follow up on action items

## Incident Tracking

### During Incident

Create/update GitHub issue:
```
Title: [P0] Platform Down - Database Connection Issue - 2024-01-15 10:30 UTC

Description:
- Start time: 10:30 UTC
- Detected by: UptimeRobot
- Health check: 503 Service Unavailable
- Impact: All users unable to access platform
- Root cause: Supabase database connection timeout
- Resolution: Verified database connectivity, restarted services
- End time: 10:45 UTC (15 minute outage)

Monitoring:
- Health check: RECOVERING
- Error rate: 100%
- User reports: [slack links]
```

### Track Metrics

- Detection time (how long until alert)
- Response time (how long until first action)
- Resolution time (how long until services restored)
- Communication time (how long until users notified)

## Runbooks for Common Issues

### Issue: "Health check returns 503"

**Steps:**
1. Check database connectivity:
   ```bash
   curl -X POST https://your-project.supabase.co/rest/v1/rpc/version
   ```
2. Check Supabase status page
3. Verify service role key is correct
4. Check network connectivity from Vercel

### Issue: "Login not working"

**Steps:**
1. Check Supabase auth service
2. Verify auth configuration in code
3. Check for recent auth-related deployments
4. Test auth endpoint: `/api/auth/callback`

### Issue: "Database queries slow"

**Steps:**
1. Check Supabase database connection limit
2. Monitor slow query logs
3. Check for missing indexes
4. Verify query optimization in code

### Issue: "High error rate in Sentry"

**Steps:**
1. Go to Sentry and filter by issue
2. Group by exception type
3. Check recent deployments
4. If deployment-related, consider rollback

## Prevention Checklist

Use this checklist to prevent future incidents:

- [ ] Code review required before deployments
- [ ] Staging environment must be tested
- [ ] Database migrations tested on staging
- [ ] Secrets verified before deployment
- [ ] Performance testing for new features
- [ ] Error tracking configured
- [ ] Monitoring alerts configured
- [ ] Runbooks documented
- [ ] Team trained on incident response
- [ ] Rollback procedures practiced
- [ ] Database backups verified
- [ ] Rate limiting configured

## Quick Reference

### Emergency Numbers

**If unable to reach team:**
- Slack: @oncall (if configured)
- Email: admin@ai-made-for-all.com
- Phone: [To be filled in with actual numbers]

### Key URLs

- Vercel Dashboard: https://vercel.com/dashboard
- Supabase Console: https://supabase.com/dashboard
- Sentry: https://sentry.io
- UptimeRobot: https://uptimerobot.com
- Status Page: https://status.ai-made-for-all.com (if configured)

### Escalation Path

```
1. Monitoring alert triggered
   ↓
2. Email/Slack/SMS to primary admin
   ↓
3. If no response in 15 mins → Escalate to secondary admin
   ↓
4. If still no response → Page product manager
   ↓
5. If P0 still unresolved in 1 hour → notify stakeholders
```

## Training & Drills

### Monthly Drill

Once per month, simulate a P0 incident:
1. Disable health check endpoint
2. See if monitoring detects within 5 minutes
3. Practice incident response procedures
4. Document lessons learned

### Incident Response Training

New team members should:
1. Read this document
2. Observe a real incident (if possible)
3. Participate in monthly drill
4. Be added to on-call rotation

## References

- Story 11.11: Uptime Monitoring & Incident Response
- Story 11.5: Monitoring, Logging & Error Tracking
- Story 11.10: Deployment Configuration & Environment Management
- [Vercel Status & Incidents](https://vercel.com/docs/concepts/platform/status)
- [Supabase Status](https://supabase.com/status)
- [Incident Response Best Practices](https://www.atlassian.com/incident-management)
