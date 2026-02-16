
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function debugLogic() {
    const userId = '85068bc4-f06a-4eae-a848-5fff68780388'

    // Fetch Enrollments
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select(`
            id,
            completed_at,
            status,
            courses (id, title, slug, dreyfus_stage)
        `)
        .eq('user_id', userId)
        .eq('status', 'completed')
        .not('completed_at', 'is', null);

    console.log(`Enrollments Found: ${enrollments?.length}`);

    const completedCourses: { stage: string; date: Date; title: string }[] = []

    enrollments?.forEach((enrollment: any) => {
        const courseStage = enrollment.courses?.dreyfus_stage
        const title = enrollment.courses?.title

        if (courseStage) {
            completedCourses.push({
                stage: courseStage,
                date: new Date(enrollment.completed_at),
                title
            })
        } else {
            console.warn(`Course ${title} has no stage!`)
        }
    })

    // Sort
    completedCourses.sort((a, b) => a.date.getTime() - b.date.getTime());
    console.log('Sorted Completed Courses:', JSON.stringify(completedCourses, null, 2));


    // Requirements
    const { data: requirements } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('stage', { ascending: true });

    console.log('Requirements:', JSON.stringify(requirements, null, 2));

    // Simulation
    let beginnerCount = 0;
    let intermediateCount = 0;
    let competentCount = 0;
    let proficientCount = 0;
    let expertCount = 0;

    const milestones = {
        intermediate: false,
        competent: false,
        proficient: false,
        expert: false
    };

    console.log('\n--- Simulation Start ---');
    for (const course of completedCourses) {
        console.log(`Processing: ${course.title} (${course.stage}) on ${course.date.toISOString()}`);

        if (course.stage === 'beginner') beginnerCount++;
        if (course.stage === 'intermediate') intermediateCount++;
        if (course.stage === 'competent') competentCount++;
        if (course.stage === 'proficient') proficientCount++;
        if (course.stage === 'expert') expertCount++;

        console.log(`Counts -> Beg: ${beginnerCount}, Int: ${intermediateCount}, Comp: ${competentCount}`);

        // Check Intermediate
        const intermediateReq = requirements?.find(r => r.stage === 'beginner' && r.next_stage === 'intermediate');
        if (intermediateReq && !milestones.intermediate) {
            console.log(`Checking Intermediate Req: Have ${beginnerCount} >= Need ${intermediateReq.required_courses}?`);
            if (beginnerCount >= intermediateReq.required_courses) {
                console.log('>>> MILESTONE REACHED: Intermediate');
                milestones.intermediate = true;
            }
        }

        // Check Competent
        const competentReq = requirements?.find(r => r.stage === 'intermediate' && r.next_stage === 'competent');
        if (competentReq && !milestones.competent) {
            console.log(`Checking Competent Req: Have ${intermediateCount} >= Need ${competentReq.required_courses}?`);
            if (intermediateCount >= competentReq.required_courses) {
                console.log('>>> MILESTONE REACHED: Competent');
                milestones.competent = true;
            }
        }
    }
}

debugLogic();
