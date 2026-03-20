# Disaster Recovery & Backup Plan

AI Made For All prioritized data integrity and platform availability through a multi-layered backup and recovery strategy.

## Recovery Objectives

- **RTO (Recovery Time Objective)**: 1 hour for major disasters.
- **RPO (Recovery Point Objective)**: 15 minutes for data loss scenarios.

## Backup Strategy

### 1. Database Backups (Supabase)
- **Hourly Point-in-Time Recovery (PITR)**: Available for the last 7 days.
- **Daily Full Backups**: Retained for 30 days.
- **Weekly Full Backups**: Retained for 1 year.
- **Encryption**: All backups are encrypted at rest using AES-256.

### 2. File Storage Backups (Supabase Storage)
- **Versioning**: Enabled for course content and static assets.
- **Cross-Region Replication**: Configured for multi-region redundancy.

### 3. Application Configuration
- **GitHub Actions**: Workflows and PR histories.
- **Vercel**: Deployment history and environment variables.

## Disaster Recovery Procedures

For a detailed step-by-step procedure including database restoration, region failover, and incident communication, please refer to the **[Full Disaster Recovery Plan](./operations/disaster-recovery.md)**.

### Immediate Action Items in a Disaster

1. **Notify Incident Response Team**: All admins notified via PagerDuty/Slack.
2. **Update Status Page**: [https://status.ai-made-for-all.com](https://status.ai-made-for-all.com).
3. **Establish Communication Channel**: Dedicated Slack room for the incident.
4. **Follow the Runbook**: Refer to [Disaster Recovery Procedures](./operations/disaster-recovery.md#recovery-procedures).

## Recovery Verification

We perform **monthly recovery drills** to ensure that all backup systems and restoration procedures are fully functional and that the team is trained to handle disaster scenarios.
