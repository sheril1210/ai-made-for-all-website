-- Migration: Add tags and course_metadata to courses
-- Story 9.5 Professional Skill Tracking Dashboard

ALTER TABLE courses ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT ARRAY[]::TEXT[];
ALTER TABLE courses ADD COLUMN IF NOT EXISTS course_metadata JSONB DEFAULT '{}'::JSONB;

-- Seed data for Professional Skills (Fundamentals of AI)
UPDATE courses 
SET 
  tags = ARRAY['AI Ethics', 'Prompt Engineering', 'Generative AI Overview'],
  course_metadata = jsonb_build_object(
    'skills', ARRAY['Ethics in AI', 'Prompt Optimization', 'LLM Awareness'],
    'category', 'AI Fundamentals'
  )
WHERE slug = 'fundamentals-of-ai';

-- Seed data for Recommendations (Competent Stage Courses)
UPDATE courses
SET 
  course_metadata = jsonb_build_object(
    'category', 'Machine Learning'
  )
WHERE slug IN ('machine-learning-algorithms', 'model-performance-issues');
