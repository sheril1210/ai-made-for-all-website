
import 'dotenv/config';
import { getModerationAnalytics, getModeratorStats } from './src/lib/db/qa';

async function verifyRefinements() {
  console.log('--- Verifying Refined Moderation Metrics ---');
  
  try {
    const analytics = await getModerationAnalytics();
    console.log('Avg Moderation Time (Hours):', analytics.contentStats.avgReviewTimeHours);

    const statsResult = await getModeratorStats();
    if ('error' in statsResult) {
      console.error('Stats Error:', statsResult.error);
    } else {
      const stats = statsResult.data;
      console.log(`Found ${stats.length} active moderators`);
      
      const ids = stats.map((m: any) => m.id);
      const uniqueIds = new Set(ids);
      console.log('Deduplication Check:', ids.length === uniqueIds.size ? 'PASSED' : 'FAILED');
      
      const zeroActivity = stats.filter((m: any) => m.itemsReviewed === 0);
      console.log('Activity Filter Check (mod with 0 items):', zeroActivity.length === 0 ? 'PASSED' : 'FAILED');
      
      stats.forEach((m: any) => {
        console.log(`- ${m.name} (${m.role}): Reviewed=${m.itemsReviewed}, Speed=${m.avgReviewTimeHours}h`);
      });
    }
  } catch (err) {
    console.error('Catch Error:', err);
  }
}

verifyRefinements().catch(console.error);
