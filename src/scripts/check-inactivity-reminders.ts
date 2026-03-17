
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Story 9.8: System-triggered course reminders (3 days inactivity)
 * 
 * Logic:
 * 1. Find users who have not had activity in any course for > 3 days
 * 2. Ensure they haven't received a reminder in the last 7 days (avoid spam)
 * 3. Create a 'reminder' notification for them
 */
async function checkInactivityReminders() {
  console.log('--- Starting Inactivity Reminders Check ---');
  const now = new Date();
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  try {
    // 1. Get users with recent activity but not in the last 3 days
    // We group by user_id and check the MAX last_activity_at across all course aggregates
    const { data: inactiveUsers, error: fetchError } = await supabase
      .from('real_time_aggregates')
      .select('user_id, last_activity_at')
      .lt('last_activity_at', threeDaysAgo)
      .order('last_activity_at', { ascending: false });

    if (fetchError) throw fetchError;
    if (!inactiveUsers || inactiveUsers.length === 0) {
      console.log('No inactive users found.');
      return;
    }

    // Filter to get unique user IDs where THEIR MOST RECENT activity is older than 3 days
    // (If they are active in course A but inactive in course B, we don't notify yet)
    const userActivityMap = new Map<string, string>();
    inactiveUsers.forEach(Record => {
      if (!userActivityMap.has(Record.user_id) || Record.last_activity_at > userActivityMap.get(Record.user_id)!) {
        userActivityMap.set(Record.user_id, Record.last_activity_at);
      }
    });

    const candidateIds = Array.from(userActivityMap.keys());
    console.log(`Found ${candidateIds.length} candidate users for inactivity reminders.`);

    for (const userId of candidateIds) {
      // 2. Check for recent reminders to avoid spam
      const { data: recentReminders, error: reminderError } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('type', 'reminder')
        .gt('created_at', sevenDaysAgo)
        .limit(1);

      if (reminderError) {
        console.error(`Error checking reminders for ${userId}:`, reminderError);
        continue;
      }

      if (recentReminders && recentReminders.length > 0) {
        console.log(`Skipping user ${userId}: already notified in the last 7 days.`);
        continue;
      }

      // 3. Trigger Notification
      console.log(`Sending inactivity reminder to user ${userId}...`);
      
      const { error: notifyError } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          type: 'reminder',
          title: 'We miss you! 👋',
          message: "It's been a few days since your last lesson. Consistency is key to mastering AI—come back and continue your journey!",
          link: '/dashboard',
          read: false
        });

      if (notifyError) {
        console.error(`Failed to notify ${userId}:`, notifyError);
      } else {
        console.log(`Successfully notified ${userId}.`);
      }
    }

  } catch (err) {
    console.error('Inactivity Check Failed:', err);
  }

  console.log('--- Inactivity Reminders Check Complete ---');
}

checkInactivityReminders();
