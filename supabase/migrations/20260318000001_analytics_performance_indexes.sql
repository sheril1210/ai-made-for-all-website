-- ============================================================================
-- Migration: Analytics Performance Optimization Indexes (Story 9.10)
-- Created: 2026-03-18
-- Description: Indexes for dual-layer analytics performance.
-- ============================================================================

-- Layer 1 Indexes (Most should already exist, but ensuring coverage)
CREATE INDEX IF NOT EXISTS idx_rta_user_id ON real_time_aggregates(user_id);
CREATE INDEX IF NOT EXISTS idx_rta_user_course ON real_time_aggregates(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_rta_last_activity_at ON real_time_aggregates(last_activity_at DESC);

-- Layer 2 Source Table Indexes
-- enrollments
CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON enrollments(user_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_enrollments_performance_composite ON enrollments(user_id, course_id) WHERE deleted_at IS NULL;

-- student_assessment_attempts
CREATE INDEX IF NOT EXISTS idx_saa_user_id ON student_assessment_attempts(user_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_saa_performance_composite ON student_assessment_attempts(user_id, assessment_id) WHERE deleted_at IS NULL;

-- module_progress
CREATE INDEX IF NOT EXISTS idx_mp_user_id ON module_progress(user_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_mp_performance_composite ON module_progress(user_id, course_id) WHERE deleted_at IS NULL;

-- certificates
CREATE INDEX IF NOT EXISTS idx_certificates_user_id ON certificates(user_id) WHERE deleted_at IS NULL;

-- Composite index for course-level queries (enrollments)
CREATE INDEX IF NOT EXISTS idx_enrollments_user_course_deleted ON enrollments(user_id, course_id, deleted_at);

-- Analyze tables to update statistics
ANALYZE real_time_aggregates;
ANALYZE enrollments;
ANALYZE student_assessment_attempts;
ANALYZE module_progress;
ANALYZE certificates;
