
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Helper to load env vars
function loadEnv(filename) {
    const envPath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        content.split('\n').forEach(line => {
            // Robust regex for Key=Value, allowing whitespace and quotes
            const match = line.match(/^\s*([\w_]+)\s*=\s*(.*)$/);
            if (match) {
                const key = match[1];
                let value = match[2].trim();
                // Remove surrounding quotes if present
                if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                    value = value.slice(1, -1);
                }
                // Only set if not already set (priority to first loaded? No, usually .env.local overrides .env in Next.js)
                // But here we are just loading into a process.env-like object.
                // Let's overwrite, so load .env first then .env.local
                process.env[key] = value;
            }
        });
    }
}

// Load .env then .env.local (local overrides)
loadEnv('.env');
loadEnv('.env.local');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL. Keys found:', Object.keys(process.env).filter(k => k.includes('SUPABASE')));
    process.exit(1);
}

// Use Service Key if available, otherwise Anon Key (might fail RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedAssessment() {
    const courseSlug = 'fundamentals-of-ai';
    console.log(`Seeding assessment for course: ${courseSlug}`);

    // 1. Get Course
    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('id, title')
        .eq('slug', courseSlug)
        .single();

    if (courseError || !course) {
        console.error('Course not found:', courseError);
        return;
    }
    console.log(`Found Course: ${course.title} (${course.id})`);

    // 2. Get First Module
    const { data: module, error: moduleError } = await supabase
        .from('modules')
        .select('id, title')
        .eq('course_id', course.id)
        .order('sequence', { ascending: true })
        .limit(1)
        .single();

    if (moduleError || !module) {
        console.error('No modules found for course. Cannot attach assessment.');
        return;
    }
    console.log(`Attaching to Module: ${module.title} (${module.id})`);

    // 3. Create Assessment
    const assessmentData = {
        module_id: module.id,
        course_id: course.id,
        title: 'Fundamentals of AI Quiz',
        description: 'Test your knowledge on the basics of Artificial Intelligence.',
        assessment_type: 'mcq',
        passing_score: 70,
        max_attempts: 3,
        time_limit_minutes: 15,
        status: 'published'
    };

    const { data: assessment, error: createError } = await supabase
        .from('assessments')
        .insert(assessmentData)
        .select()
        .single();

    if (createError) {
        console.error('Error creating assessment:', createError);
        return;
    }
    console.log(`Created Assessment: ${assessment.title} (${assessment.id})`);

    // 4. Create Questions
    const questions = [
        {
            assessment_id: assessment.id,
            sequence: 1,
            question_type: 'mcq',
            question_text: 'What does AI stand for?',
            points: 10,
            question_metadata: {
                options: ['Artificial Intelligence', 'Automated Interface', 'Advanced Internet', 'Automated Intelligence'],
                correctAnswer: 'Artificial Intelligence',
                hint: 'It mimics human intelligence.'
            }
        },
        {
            assessment_id: assessment.id,
            sequence: 2,
            question_type: 'mcq',
            question_text: 'Which of the following is a subset of AI?',
            points: 10,
            question_metadata: {
                options: ['Machine Learning', 'Database Management', 'Networking', 'Operating Systems'],
                correctAnswer: 'Machine Learning',
                hint: 'It involves training models with data.'
            }
        },
        {
            assessment_id: assessment.id,
            sequence: 3,
            question_type: 'mcq',
            question_text: 'Who is known as the father of Artificial Intelligence?',
            points: 10,
            question_metadata: {
                options: ['Alan Turing', 'John McCarthy', 'Elon Musk', 'Bill Gates'],
                correctAnswer: 'John McCarthy',
                hint: 'He coined the term in 1956.'
            }
        }
    ];

    const { error: questionsError } = await supabase
        .from('questions')
        .insert(questions);

    if (questionsError) {
        console.error('Error creating questions:', questionsError);
    } else {
        console.log(`Successfully added ${questions.length} questions to the assessment.`);
    }
}

seedAssessment();
