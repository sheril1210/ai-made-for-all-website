
import { getTeacherDashboardStats } from '../lib/actions/teacher-dashboard';
import { getPendingModerationQueue } from '../lib/db/qa';

async function verify() {
    const vimalId = 'a4f341ce-d68a-4761-be46-3472ae895cda';

    console.log('--- Checking Dashboard Stats for Vimal ---');
    const stats = await getTeacherDashboardStats(vimalId);
    console.log(JSON.stringify(stats, null, 2));

    console.log('\n--- Checking Moderation Queue for Vimal ---');
    const queue = await getPendingModerationQueue({ teacherId: vimalId });
    console.log(JSON.stringify(queue, null, 2));
}

verify();
