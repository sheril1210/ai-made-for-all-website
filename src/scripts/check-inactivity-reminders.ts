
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
 * Story 9.8: System-triggered course reminders (7 days inactivity)
 * 
 * Logic:
 * 1. Find users who have not had activity in any course for > 7 days
 * 2. Ensure they haven't received a reminder in the last 7 days (avoid spam)
 * 3. Create a 'reminder' notification for the Student (FR107)
 * 4. Create a 'reminder' notification for the Parent if student is a minor (FR106)
 * 5. Create a 'reminder' notification for the Teacher (FR108)
 */
async function checkInactivityReminders() {
  console.log('--- Starting Inactivity Reminders Check (7 Days) ---');
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();

  try {
    const { 
      notifyCourseReminder, 
      notifyStudentAtRisk,
      notifyChildActivity
    } = await import('../lib/services/notificationService');

    // 1. Get users with recent activity but not in the last 7 days
    const { data: inactiveUsers, error: fetchError } = await supabase
      .from('real_time_aggregates')
      .select('user_id, last_activity_at')
      .lt('last_activity_at', sevenDaysAgo)
      .order('last_activity_at', { ascending: false });

    if (fetchError) throw fetchError;
    if (!inactiveUsers || inactiveUsers.length === 0) {
      console.log('No inactive users found.');
      return;
    }

    const userActivityMap = new Map<string, string>();
    inactiveUsers.forEach(Record => {
      if (!userActivityMap.has(Record.user_id) || Record.last_activity_at > userActivityMap.get(Record.user_id)!) {
        userActivityMap.set(Record.user_id, Record.last_activity_at);
      }
    });

    const candidateIds = Array.from(userActivityMap.keys());
    console.log(`Found ${candidateIds.length} candidate users for inactivity reminders.`);

    for (const userId of candidateIds) {
      // 2. Check for recent reminders to avoid spam (within last 14 days for students who are already inactive)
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

      // 3. Trigger Notification for STUDENT (FR107)
      console.log(`Sending inactivity reminder to student ${userId}...`);
      await notifyCourseReminder(userId);

      // 4. Trigger Notification for PARENTS (FR106) & TEACHERS (FR108)
      try {
        // Fetch student profile for name
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', userId)
          .single();
        
        const childName = profile?.full_name || 'Student';

        // Notify Parents of minors
        const { data: studentData } = await supabase
          .from('students')
          .select('age_group')
          .eq('id', userId)
          .single();

        if (studentData && (studentData.age_group === '10-13' || studentData.age_group === '14-17')) {
          const { data: parentLinks } = await supabase
            .from('parent_child_links')
            .select('parent_id')
            .eq('child_id', userId)
            .eq('status', 'active')
            .is('deleted_at', null);

          if (parentLinks && parentLinks.length > 0) {
            for (const link of parentLinks) {
              await notifyChildActivity(
                link.parent_id,
                childName,
                `Your child ${childName} hasn't logged in for 7 days.`,
                `/dashboard/parent?childId=${userId}`
              );
            }
          }
        }

        // Notify Teachers
        const { data: teacherLinks } = await supabase
            .from('teacher_class_students')
            .select('teacher_classes(teacher_id)')
            .eq('student_id', userId)
            .is('deleted_at', null);

        if (teacherLinks && teacherLinks.length > 0) {
          const teacherIds = new Set(teacherLinks.map((tl: any) => tl.teacher_classes?.teacher_id));
          for (const teacherId of teacherIds) {
            if (teacherId) {
              await notifyStudentAtRisk(teacherId, childName, `/teacher/students?id=${userId}`);
            }
          }
        }
      } catch (childError) {
        console.error(`Failed to trigger extra reminders for student ${userId} related users:`, childError);
      }
    }

  } catch (err) {
    console.error('Inactivity Check Failed:', err);
  }

  console.log('--- Inactivity Reminders Check Complete ---');
}

checkInactivityReminders();
