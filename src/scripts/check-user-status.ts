
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkUserStatus() {
    console.log('Checking User Status...');

    // 1. Get the most recent user (or specific user if known)
    // For now, we'll fetch the user who last updated their progression
    const { data: progression, error: progError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

    if (progError || !progression) {
        console.error('No progression record found:', progError);
        return;
    }

    const userId = progression.user_id;
    console.log(`\nUser ID: ${userId}`);
    console.log('--- Dreyfus Progression ---');
    console.log(progression);

    // 2. Get User Enrollments (Completed Courses)
    const { data: enrollments, error: enrollError } = await supabase
        .from('enrollments')
        .select('course_id, status, progress_percentage, courses(title, slug, dreyfus_stage)')
        .eq('user_id', userId);

    if (enrollError) {
        console.error('Error fetching enrollments:', enrollError);
        return;
    }

    console.log('\n--- Enrollments ---');
    enrollments.forEach(e => {
        console.log(`- ${e.courses.title} (${e.courses.dreyfus_stage}): ${e.status} (${e.progress_percentage}%) [ID: ${e.course_id}]`);
    });

    const completedCourseIds = new Set(
        enrollments.filter(e => e.status === 'completed').map(e => e.course_id)
    );

    // 3. Get All Intermediate Courses to check locking status
    const { data: intermediateCourses, error: courseError } = await supabase
        .from('courses')
        .select('id, title, slug, dreyfus_stage')
        .eq('dreyfus_stage', 'intermediate');

    if (courseError) {
        console.error('Error fetching courses:', courseError);
        return;
    }

    console.log('\n--- Intermediate Courses Locking Status ---');

    // Stage logic
    const stageHierarchy: Record<string, number> = {
        beginner: 1,
        intermediate: 2,
        competent: 3,
        proficient: 4,
        expert: 5,
    };
    const userStageLevel = stageHierarchy[progression.current_stage] || 1;

    for (const course of intermediateCourses) {
        console.log(`\nChecking course: ${course.title} (${course.id})`);

        // Check Stage Lock
        const courseStageLevel = stageHierarchy[course.dreyfus_stage] || 1;
        const isStageLocked = courseStageLevel > userStageLevel;
        console.log(`  Stage Locked: ${isStageLocked} (User Level: ${userStageLevel}, Course Level: ${courseStageLevel})`);

        // Check Prerequisite Lock
        const { data: prerequisites, error: prereqError } = await supabase
            .from('course_prerequisites')
            .select('prerequisite_course_id, courses!course_prerequisites_prerequisite_course_id_fkey(title)')
            .eq('course_id', course.id);

        if (prereqError) {
            console.log('  Error fetching prerequisites:', prereqError);
            continue;
        }

        if (prerequisites && prerequisites.length > 0) {
            console.log('  Prerequisites:');
            let allPrereqsMet = true;
            prerequisites.forEach(p => {
                const isMet = completedCourseIds.has(p.prerequisite_course_id);
                console.log(`    - ${p.courses.title}: ${isMet ? 'COMPLETED' : 'MISSING'}`);
                if (!isMet) allPrereqsMet = false;
            });
            console.log(`  Prerequisite Locked: ${!allPrereqsMet}`);
        } else {
            console.log('  No prerequisites');
        }
    }
}

checkUserStatus();
