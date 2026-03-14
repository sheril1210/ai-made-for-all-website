
import { 
  getModerationAnalytics, 
  getModeratorStats, 
  getModerationLog 
} from './src/lib/db/qa';

async function verify() {
  console.log('--- Verifying Moderation Analytics ---');
  const analytics = await getModerationAnalytics();
  console.log('Flagged Content Metrics:', {
    total: analytics.flaggedContent.total,
    resolved: analytics.flaggedContent.resolved,
    pending: analytics.flaggedContent.pending,
  });
  console.log('Content Stats:', {
    totalQuestions: analytics.contentStats.totalQuestions,
    totalReplies: analytics.contentStats.totalReplies,
    approvalRate: analytics.contentStats.approvalRate,
    rejectionRate: analytics.contentStats.rejectionRate,
  });

  console.log('\n--- Verifying Moderator Stats ---');
  const perf = await getModeratorStats();
  if ('error' in perf) {
    console.error('Error fetching stats:', perf.error);
  } else {
    console.log(`Found ${perf.data.length} moderators`);
    perf.data.forEach((m: any) => {
      console.log(`- ${m.name}: Reviewed=${m.itemsReviewed}, Approve=${m.approvalRate}%, Speed=${m.avgReviewTimeHours}h`);
    });
  }

  console.log('\n--- Verifying Moderation Log ---');
  const logs = await getModerationLog({ page: 1 });
  if ('error' in logs) {
    console.error('Error fetching logs:', logs.error);
  } else {
    console.log(`Found ${logs.data.length} logs`);
    if (logs.data.length > 0) {
      const sample = logs.data[0];
      console.log('Sample Log Entry:', {
        moderator_name: (sample as any).moderator_name,
        action: sample.action,
        reason: sample.reason,
      });
    }
  }
}

verify().catch(console.error);
