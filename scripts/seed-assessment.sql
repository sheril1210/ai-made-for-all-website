-- Seed File for Assessment Data
-- Run this in your Supabase SQL Editor

DO $$
DECLARE
    v_course_id uuid;
    v_module_id uuid;
    v_assessment_id uuid;
BEGIN
    -- 1. Find the Course ID for 'fundamentals-of-ai'
    SELECT id INTO v_course_id FROM courses WHERE slug = 'fundamentals-of-ai' LIMIT 1;
    
    IF v_course_id IS NULL THEN
        RAISE NOTICE 'Course "fundamentals-of-ai" not found. Skipping.';
        RETURN;
    END IF;

    RAISE NOTICE 'Found Course ID: %', v_course_id;

    -- 2. Find the First Module ID for this Course
    SELECT id INTO v_module_id FROM modules WHERE course_id = v_course_id ORDER BY sequence ASC LIMIT 1;

    IF v_module_id IS NULL THEN
        RAISE NOTICE 'No modules found for course. Skipping.';
        RETURN;
    END IF;

    RAISE NOTICE 'Found Module ID: %', v_module_id;

    -- 3. Create Assessment
    INSERT INTO assessments (
        module_id, 
        course_id, 
        title, 
        description, 
        assessment_type, 
        passing_score, 
        max_attempts, 
        time_limit_minutes, 
        status
    ) VALUES (
        v_module_id,
        v_course_id,
        'Fundamentals of AI Quiz',
        'Test your knowledge on the basics of Artificial Intelligence.',
        'mcq', -- assessment_type
        70,    -- passing_score
        3,     -- max_attempts
        15,    -- time_limit_minutes
        'published'
    )
    RETURNING id INTO v_assessment_id;

    RAISE NOTICE 'Created Assessment ID: %', v_assessment_id;

    -- 4. Create Questions for this Assessment
    INSERT INTO questions (
        assessment_id,
        sequence,
        question_type,
        question_text,
        points,
        question_metadata
    ) VALUES 
    (
        v_assessment_id,
        1,
        'mcq',
        'What does AI stand for?',
        10,
        '{"options": ["Artificial Intelligence", "Automated Interface", "Advanced Internet", "Automated Intelligence"], "correctAnswer": "Artificial Intelligence", "hint": "It mimics human intelligence."}'::jsonb
    ),
    (
        v_assessment_id,
        2,
        'mcq',
        'Which of the following is a subset of AI?',
        10,
        '{"options": ["Machine Learning", "Database Management", "Networking", "Operating Systems"], "correctAnswer": "Machine Learning", "hint": "It involves training models with data."}'::jsonb
    ),
    (
        v_assessment_id,
        3,
        'mcq',
        'Who is known as the father of Artificial Intelligence?',
        10,
        '{"options": ["Alan Turing", "John McCarthy", "Elon Musk", "Bill Gates"], "correctAnswer": "John McCarthy", "hint": "He coined the term in 1956."}'::jsonb
    );

    RAISE NOTICE 'Successfully added 3 questions.';

END $$;
