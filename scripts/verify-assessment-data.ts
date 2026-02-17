
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables from .env.local or .env
const envLocalPath = path.resolve(process.cwd(), '.env.local');
const envPath = path.resolve(process.cwd(), '.env');

if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath });
}
if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
    console.error('Ensure .env or .env.local exists and contains these variables.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function verifyAssessmentData() {
    console.log('--- Verifying Assessment Data ---');

    // 1. Get all users
    const { data: progressions, error: progError } = await supabase
        .from('dreyfus_progression')
        .select('*')
        .or('current_stage.neq.beginner,total_assessments_passed.gt.0');

    if (progError) {
        console.error('Error fetching progressions:', progError);
        return;
    }

    console.log(`Found ${progressions.length} progression records.`);

    // 2. Get Stage Requirements
    const { data: requirements, error: reqError } = await supabase
        .from('dreyfus_stage_requirements')
        .select('*')
        .order('stage');

    if (reqError) {
        console.error('Error fetching requirements:', reqError);
        return;
    }

    console.log('\n--- Stage Requirements ---');
    requirements.forEach(r => {
        console.log(`${r.stage}: Courses=${r.required_courses}, Assessments=${r.required_assessments}`);
    });

    // 3. For each user, check their assessment counts
    for (const prog of progressions) {
        console.log(`\n--- User: ${prog.user_id} ---`);
        console.log(`Current Stage: ${prog.current_stage}`);
        console.log(`Record Counts (in dreyfus_progression):`);
        console.log(`  Beginner:     C=${prog.beginner_courses_completed}, A=${prog.beginner_assessments_passed}`);
        console.log(`  Intermediate: C=${prog.intermediate_courses_completed}, A=${prog.intermediate_assessments_passed}`);
        console.log(`  Competent:    C=${prog.competent_courses_completed}, A=${prog.competent_assessments_passed}`);
        console.log(`  Proficient:   C=${prog.proficient_courses_completed}, A=${prog.proficient_assessments_passed}`);
        console.log(`  Expert:       C=${prog.expert_courses_completed}, A=${prog.expert_assessments_passed}`);
        console.log(`  Total Assessments: ${prog.total_assessments_passed}`);

        // Verify Counts by querying raw data
        const { data: passedAssessments, error: passedError } = await supabase
            .from('student_assessment_attempts')
            .select(`
                assessment_id, 
                passed,
                assessments (
                    id,
                    title,
                    module_id,
                    modules (
                        id,
                        course_id,
                        courses (
                            id,
                            title,
                            dreyfus_stage
                        )
                    )
                )
            `)
            .eq('user_id', prog.user_id)
            .eq('passed', true)
            .is('deleted_at', null);

        if (passedError) {
            console.error('Error fetching passed assessments:', passedError);
            continue;
        }

        // Filter in memory
        const counts = {
            beginner: 0,
            intermediate: 0,
            competent: 0,
            proficient: 0,
            expert: 0,
            unknown: 0
        };

        const uniqueAssessmentIds = new Set();
        const assessmentStages = {};

        passedAssessments.forEach((attempt: any) => {
            // Safe navigation
            const assessment = attempt.assessments;
            const module = assessment?.modules;
            const course = module?.courses;

            const stage = course?.dreyfus_stage;
            const assessmentId = attempt.assessment_id;

            // Count distinct assessments
            if (!uniqueAssessmentIds.has(assessmentId)) {
                uniqueAssessmentIds.add(assessmentId);

                if (stage && counts[stage as keyof typeof counts] !== undefined) {
                    counts[stage as keyof typeof counts]++;
                } else {
                    counts.unknown++;
                    console.log(`Warning: Assessment ${assessmentId} has unknown or missing stage: ${stage} (Course: ${course?.title})`);
                }
                assessmentStages[assessmentId] = stage;
            }
        });

        console.log(`Actual Calculated Counts (Distinct Assessments via Join):`);
        console.log(`  Beginner:     ${counts.beginner}`);
        console.log(`  Intermediate: ${counts.intermediate}`);
        console.log(`  Competent:    ${counts.competent}`);
        console.log(`  Proficient:   ${counts.proficient}`);
        console.log(`  Expert:       ${counts.expert}`);
        console.log(`  Unknown:      ${counts.unknown}`);
        console.log(`  Total Unique: ${uniqueAssessmentIds.size}`);

        // Mismatch diagnostics
        if (prog.intermediate_assessments_passed !== counts.intermediate) {
            console.log(`❌ MISMATCH in Intermediate: DB-Record=${prog.intermediate_assessments_passed} vs Actual-Calc=${counts.intermediate}`);
        }

        if (prog.total_assessments_passed !== uniqueAssessmentIds.size) {
            console.log(`❌ MISMATCH in Total: DB-Record=${prog.total_assessments_passed} vs Actual-Calc=${uniqueAssessmentIds.size}`);
        }
    }
}

verifyAssessmentData().catch(console.error);
