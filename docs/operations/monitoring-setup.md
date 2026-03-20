# Monitoring Setup Guide

**Story 11.11: Uptime Monitoring & Incident Response**

## Overview

This guide explains how to set up external uptime monitoring for AI Made For All. The monitoring system continuously checks the platform's health and alerts administrators if issues are detected.

## Monitoring Architecture

```
UptimeRobot/Pingdom
    ↓ (Every 5 minutes)
/api/health endpoint
    ↓
    ├→ Check database connectivity
    ├→ Check storage connectivity
    └→ Return health status
         ↓
    If 503 → Trigger alert
         ↓
    Email, SMS, Slack notification
```

## Uptime Target (NFR31)

**Requirement:** 99.5% uptime during peak school hours (8 AM - 3 PM local time)

**Uptime Target (Monthly):**
- Peak hours per month: ~150 hours (7 hours/day × 5 days/week × 4.3 weeks)
- Allowed downtime per month: **0.75 hours (~45 minutes)**
- Target: **99.5%** availability during 08:00 - 15:00 local time.

**Monitoring Strategy:**
- Critical uptime is prioritized during peak hours.
- Uptime is calculated monthly based on external monitoring reports.
- Incidents occurring during peak hours are categorized with higher urgency.

## Setting Up UptimeRobot (Recommended)

UptimeRobot is a free service that monitors your website's uptime and sends alerts.

### Step 1: Create Account

1. Go to https://uptimerobot.com
2. Click "Sign Up"
3. Create account with email
4. Verify email address

### Step 2: Add Monitors

Create three monitors to check critical endpoints:

**Monitor 1: Homepage**
- **Name:** AI Made For All - Homepage
- **URL:** `https://ai-made-for-all.com`
- **Monitor Type:** HTTP(s)
- **Check interval:** Every 5 minutes
- **Timeout:** 30 seconds
- **Verification:** Status code 200

**Monitor 2: Health Check**
- **Name:** AI Made For All - Health Check
- **URL:** `https://ai-made-for-all.com/api/health`
- **Monitor Type:** HTTP(s)
- **Check interval:** Every 5 minutes
- **Timeout:** 30 seconds
- **Verification:** Status code 200 AND contains "healthy"

**Monitor 3: Courses Page**
- **Name:** AI Made For All - Courses
- **URL:** `https://ai-made-for-all.com/courses`
- **Monitor Type:** HTTP(s)
- **Check interval:** Every 5 minutes
- **Timeout:** 30 seconds
- **Verification:** Status code 200

### Step 3: Configure Alerts

For each monitor, set up alerts:

**Alert for P0 (Critical)**
- Alert type: SMS
- Alert interval: Immediately
- Recipients: Primary admin phone number
- Only when status changes from up to down

**Alert for P1 (High)**
- Alert type: Email
- Alert interval: Every 15 minutes (if still down)
- Recipients: admin@ai-made-for-all.com
- Only when status changes from up to down

**Alert for P2 (Medium)**
- Alert type: Slack (if integrated)
- Alert interval: Every 1 hour
- Recipients: #incidents channel
- Only when status changes from up to down

### Step 4: Slack Integration

To get alerts in Slack:

1. In UptimeRobot, go to "Settings" → "Alert Contacts"
2. Click "Add Alert Contact"
3. Select "Slack"
4. Click "Connect to Slack"
5. Authorize UptimeRobot in your workspace
6. Select channel: #incidents
7. Enable notification types:
   - Website Down
   - Website Up
   - SSL Certificate Expiration

### Step 5: Status Page

We maintain both an external and internal status page for transparency and monitoring:

**Internal Status Page:**
- **URL:** `https://ai-made-for-all.com/status`
- **Purpose:** Real-time health check for administrators and advanced users.
- **Features:** Shows individual service health (DB, Storage, API) and response times.

**External Status Page (UptimeRobot):**
1. In UptimeRobot, go to "Status Page"
2. Create new public status page
3. Name: "AI Made For All Status"
4. URL: `https://status.ai-made-for-all.com` (configured via CNAME)
5. Add your monitors (Homepage, Health Check, Courses) to the status page.
6. Share with users during outages.

**Status page shows:**
- Current status of all monitors
- 90-day uptime statistics
- Incident history
- Maintenance announcements

## Alternative: Pingdom

If you prefer Pingdom over UptimeRobot:

### Setup

1. Go to https://www.pingdom.com
2. Sign up for account
3. Add check:
   - Check type: HTTP(s)
   - Target: https://ai-made-for-all.com/api/health
   - Check interval: 5 minutes
   - Timeout: 30 seconds

### Alerts

1. Go to Integrations
2. Connect to Slack:
   - Trigger: Check Down
   - Notify: Immediately
3. Connect to Email:
   - Trigger: Check Down
   - Notify: Immediately

## Health Check Endpoint Verification

The `/api/health` endpoint should be working correctly:

### Expected Response (Healthy)

```bash
curl https://ai-made-for-all.com/api/health
```

**Status Code:** 200
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "environment": "production",
  "uptime": 3600.5,
  "services": {
    "database": "up",
    "storage": "up",
    "api": "up"
  },
  "responseTime": 245
}
```

### Expected Response (Degraded)

```bash
curl -i https://ai-made-for-all.com/api/health
```

**Status Code:** 503 (Triggers alert)
```json
{
  "status": "degraded",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "environment": "production",
  "uptime": 3600.5,
  "services": {
    "database": "up",
    "storage": "down",
    "api": "up"
  },
  "responseTime": 245
}
```

### Expected Response (Unhealthy)

**Status Code:** 503 (Triggers critical alert)
```json
{
  "status": "unhealthy",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "environment": "production",
  "uptime": 3600.5,
  "services": {
    "database": "down",
    "storage": "down",
    "api": "up"
  },
  "responseTime": 245,
  "error": "Database connection timeout"
}
```

## Sentry Error Tracking Integration

In addition to uptime monitoring, use Sentry for error tracking:

### Setup

1. Go to https://sentry.io
2. Create account
3. Create project: "AI Made For All - Production"
4. Platform: Node.js
5. Install SDK:
   ```bash
   npm install @sentry/nextjs
   ```

### Configuration

Sentry is already configured in the app. Just set environment variables:

```env
NEXT_PUBLIC_SENTRY_DSN=https://your-key@sentry.io/project-id
SENTRY_AUTH_TOKEN=your-token
SENTRY_ORG=your-org
SENTRY_PROJECT=ai-made-for-all
```

### Monitoring

1. Go to Sentry dashboard
2. Watch for errors in production
3. Set up alerts for:
   - First error in new release
   - Spike in error rate
   - Critical errors

## Vercel Monitoring

Vercel has built-in monitoring:

### Access Vercel Logs

1. Go to https://vercel.com/dashboard
2. Select project
3. Click "Deployments"
4. Click active deployment
5. Click "Logs" tab
6. View real-time server logs

### Vercel Analytics

Monitor performance metrics:

1. Click "Analytics" tab
2. View Core Web Vitals:
   - Largest Contentful Paint (LCP)
   - Cumulative Layout Shift (CLS)
   - First Input Delay (FID)
3. Compare staging vs. production

## Supabase Monitoring

Monitor database and authentication:

### Check Supabase Status

1. Go to https://supabase.com/status
2. View current status of services
3. Check incident history

### View Database Metrics

1. Go to Supabase dashboard
2. Select project
3. Click "Database" → "Health"
4. Monitor:
   - Connections
   - Queries per second
   - Cache hit ratio
   - Slow queries

### Set Up Database Alerts

1. Click "Monitoring" tab
2. Enable notifications for:
   - High connection count
   - High error rate
   - Database size
   - Replication lag

## Custom Monitoring Dashboard

Consider creating a custom dashboard for the team:

### Option 1: Grafana

Set up Grafana to visualize metrics:
- Uptime from UptimeRobot API
- Error rate from Sentry API
- Response time metrics
- Database performance

### Option 2: Home Assistant

Create a simple team dashboard with:
- Current uptime status
- Recent incidents
- Response time graph
- Service status indicators

## Incident Response Integration

When monitoring detects an issue:

### Alert Flow

```
UptimeRobot detects 503
    ↓
Sends webhook to Slack
    ↓
#incidents channel receives message
    ↓
Team members see alert
    ↓
On-call admin investigates
    ↓
Follow incident-response.md procedures
```

### Slack Alert Format

Configure Slack webhook message format:

```
🚨 P0 ALERT: AI Made For All - Health Check Down
URL: https://ai-made-for-all.com/api/health
Status Code: 503
Time: 2024-01-15 10:30 UTC
Health Status: unhealthy
Services Down: database
Error: Database connection timeout

Action Required:
1. Check Supabase status
2. Verify database connectivity
3. Review server logs
4. See: docs/incident-response.md
```

## Monitoring Metrics Definitions

### Uptime Percentage

```
Uptime % = (Total Time - Downtime) / Total Time × 100

Example:
- Month = 730 hours
- Downtime = 3 hours
- Uptime = (730 - 3) / 730 × 100 = 99.59%
```

### Response Time

- **Good:** < 500ms
- **Acceptable:** 500ms - 2000ms
- **Degraded:** 2000ms - 5000ms
- **Poor:** > 5000ms

### Error Rate

- **Good:** < 0.1%
- **Acceptable:** 0.1% - 1%
- **Degraded:** 1% - 5%
- **Critical:** > 5%

## Testing Monitoring

### Monthly Drill

Once per month, test that monitoring is working:

1. **Disable health endpoint temporarily:**
   ```bash
   # Add this to src/app/api/health/route.ts temporarily
   return NextResponse.json({ error: 'Maintenance' }, { status: 503 });
   ```

2. **Verify UptimeRobot detects within 5 minutes**

3. **Confirm alerts are sent:**
   - Check email
   - Check Slack
   - Check SMS (if configured)

4. **Re-enable endpoint and verify recovery alert**

5. **Document results:**
   - Time to detection
   - Alert channels working
   - Any issues found

## Troubleshooting

### Monitor Shows Down But Site Is Up

**Cause:** False positive
**Solution:**
1. Check if site is actually accessible
2. Verify API response codes
3. Check for rate limiting issues
4. Restart monitor in UptimeRobot

### Alerts Not Sending

**Cause:** Misconfigured alert contact
**Solution:**
1. Go to UptimeRobot settings
2. Verify alert contact configuration
3. Test alert manually
4. Check spam folder for emails
5. Verify Slack integration is active

### High False Positive Rate

**Cause:** Threshold too sensitive
**Solution:**
1. Increase timeout from 30s to 60s
2. Require multiple failures before alerting
3. Check for legitimate maintenance windows
4. Review monitoring logs

## Maintenance Windows

For planned maintenance:

1. **Notify UptimeRobot:**
   - Create maintenance window in UptimeRobot
   - Duration: Start to end time of maintenance
   - Notifications: Disabled during window
   - Uptime stats: Not counted as downtime

2. **Update status page:**
   - Post message: "Scheduled maintenance 2-3 AM UTC"
   - Update during maintenance
   - Post completion status

3. **Notify team:**
   - Slack announcement 24 hours before
   - Email to stakeholders
   - Update #announcements

## Monitoring Compliance

Verify monitoring meets SLA requirements:

- [ ] Uptime monitor checks every 5 minutes
- [ ] Health endpoint returns status within 2 seconds
- [ ] Alerts sent within 1 minute of detection
- [ ] Alert channels (SMS, Email, Slack) working
- [ ] Response times tracked
- [ ] Error rates logged
- [ ] Incident history maintained
- [ ] Monthly drills conducted
- [ ] Team trained on incident response
- [ ] Status page updated during incidents

## References

- Story 11.11: Uptime Monitoring & Incident Response
- [UptimeRobot Documentation](https://docs.uptimerobot.com/)
- [Pingdom Documentation](https://www.pingdom.com/resources/getting-started/)
- [Sentry Documentation](https://docs.sentry.io/)
- [Vercel Monitoring](https://vercel.com/docs/platforms/v2-platform)
- [Incident Response Plan](./incident-response.md)
