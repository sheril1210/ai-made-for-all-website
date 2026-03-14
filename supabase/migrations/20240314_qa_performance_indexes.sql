-- Story 7.10: Q&A Performance & Content Sanitization Indexes

-- 1. Index on qa_questions.course_id (filter by course)
CREATE INDEX IF NOT EXISTS idx_qa_questions_course_id ON qa_questions(course_id);

-- 2. Index on qa_questions.status (moderation queue queries)
CREATE INDEX IF NOT EXISTS idx_qa_questions_status ON qa_questions(status);

-- 3. Composite index on qa_questions(course_id, status, deleted_at)
CREATE INDEX IF NOT EXISTS idx_qa_questions_composite ON qa_questions(course_id, status) WHERE deleted_at IS NULL;

-- 4. Index on qa_replies.question_id (fetch replies for thread)
CREATE INDEX IF NOT EXISTS idx_qa_replies_question_id ON qa_replies(question_id) WHERE deleted_at IS NULL;

-- 5. Full-text search index on qa_questions.title and body
-- Create a gin index for text search
CREATE INDEX IF NOT EXISTS idx_qa_questions_search_gin ON qa_questions USING gin(to_tsvector('english', title || ' ' || body));

-- Optional: Add a generated column for better performance if needed
-- ALTER TABLE qa_questions ADD COLUMN IF NOT EXISTS search_vector tsvector GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED;
-- CREATE INDEX IF NOT EXISTS idx_qa_questions_search_vector ON qa_questions USING gin(search_vector);
