
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const { getModerationAnalytics, getModeratorStats } = require('../src/lib/db/qa');

async function verifyRefinements() {
  console.log('--- Verifying Refined Moderation Metrics ---');
  
  // 1. Verify Avg Moderation Time (check if query filters by date)
  // We can't easily verify the "last 30 days" logic without specific data, 
  // but we can check if it returns a reasonable string/number.
  const analytics = await getModerationAnalytics();
  console.log('Avg Moderation Time (Hours):', analytics.contentStats.avgReviewTimeHours);

  // 2. Verify Moderator Stats Grouping and Activity Filter
  const stats = await getModeratorStats();
  if ('error' in stats) {
    console.error('Stats Error:', stats.error);
  } else {
    console.log(`Found ${stats.data.length} active moderators (expected 1 or more based on prev run)`);
    
    // Check for duplicates
    const ids = stats.data.map(m => m.id);
    const uniqueIds = new Set(ids);
    console.log('Deduplication Check:', ids.length === uniqueIds.size ? 'PASSED' : 'FAILED');
    
    // Check for activity filter
    const zeroActivity = stats.data.filter(m => m.itemsReviewed === 0);
    console.log('Activity Filter Check (mod with 0 items):', zeroActivity.length === 0 ? 'PASSED' : 'FAILED');
    
    stats.data.forEach(m => {
      console.log(`- ${m.name} (${m.role}): Reviewed=${m.itemsReviewed}, Speed=${m.avgReviewTimeHours}h`);
    });
  }
}

verifyRefinements().catch(console.error);
