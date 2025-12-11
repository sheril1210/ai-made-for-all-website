-- ============================================================================
-- Epic 3: Course Content Management Schema Tests
-- Stories: 3.1, 3.5, 3.9
-- ============================================================================

BEGIN;

-- Set up test environment
SELECT plan(50);

-- ============================================================================
-- Test: Tables Existence
-- ============================================================================

SELECT has_table('courses', 'courses table should exist');
SELECT has_table('modules', 'modules table should exist');
SELECT has_table('course_prerequisites', 'course_prerequisites table should exist');
SELECT has_table('enrollments', 'enrollments table should exist');
SELECT has_table('regional_content', 'regional_content table should exist');
SELECT has_table('module_files', 'module_files table should exist');

-- ============================================================================
-- Test: Courses Table Schema
-- ============================================================================

SELECT has_column('courses', 'id', 'courses should have id column');
SELECT has_column('courses', 'title', 'courses should have title column');
SELECT has_column('courses', 'slug', 'courses should have slug column');
SELECT has_column('courses', 'description', 'courses should have description column');
SELECT has_column('courses', 'short_description', 'courses should have short_description column');
SELECT has_column('courses', 'dreyfus_stage', 'courses should have dreyfus_stage column');
SELECT has_column('courses', 'age_group', 'courses should have age_group column');
SELECT has_column('courses', 'region', 'courses should have region column');
SELECT has_column('courses', 'thumbnail_url', 'courses should have thumbnail_url column');
SELECT has_column('courses', 'status', 'courses should have status column');
SELECT has_column('courses', 'created_by', 'courses should have created_by column');
SELECT has_column('courses', 'published_at', 'courses should have published_at column');
SELECT has_column('courses', 'deleted_at', 'courses should have deleted_at column');

-- ============================================================================
-- Test: Modules Table Schema
-- ============================================================================

SELECT has_column('modules', 'id', 'modules should have id column');
SELECT has_column('modules', 'course_id', 'modules should have course_id column');
SELECT has_column('modules', 'title', 'modules should have title column');
SELECT has_column('modules', 'slug', 'modules should have slug column');
SELECT has_column('modules', 'sequence', 'modules should have sequence column');
SELECT has_column('modules', 'content_type', 'modules should have content_type column');
SELECT has_column('modules', 'content_url', 'modules should have content_url column');
SELECT has_column('modules', 'estimated_duration', 'modules should have estimated_duration column');
SELECT has_column('modules', 'deleted_at', 'modules should have deleted_at column');

-- ============================================================================
-- Test: Regional Content Table Schema
-- ============================================================================

SELECT has_column('regional_content', 'id', 'regional_content should have id column');
SELECT has_column('regional_content', 'module_id', 'regional_content should have module_id column');
SELECT has_column('regional_content', 'region', 'regional_content should have region column');
SELECT has_column('regional_content', 'content_type', 'regional_content should have content_type column');
SELECT has_column('regional_content', 'title', 'regional_content should have title column');
SELECT has_column('regional_content', 'content', 'regional_content should have content column');
SELECT has_column('regional_content', 'sequence', 'regional_content should have sequence column');
SELECT has_column('regional_content', 'deleted_at', 'regional_content should have deleted_at column');

-- ============================================================================
-- Test: Module Files Table Schema
-- ============================================================================

SELECT has_column('module_files', 'id', 'module_files should have id column');
SELECT has_column('module_files', 'module_id', 'module_files should have module_id column');
SELECT has_column('module_files', 'file_name', 'module_files should have file_name column');
SELECT has_column('module_files', 'file_url', 'module_files should have file_url column');
SELECT has_column('module_files', 'file_size', 'module_files should have file_size column');
SELECT has_column('module_files', 'file_type', 'module_files should have file_type column');
SELECT has_column('module_files', 'deleted_at', 'module_files should have deleted_at column');

-- ============================================================================
-- Test: Indexes
-- ============================================================================

SELECT has_index('courses', 'idx_courses_slug', 'courses should have slug index');
SELECT has_index('courses', 'idx_courses_status', 'courses should have status index');
SELECT has_index('modules', 'idx_modules_course_id', 'modules should have course_id index');
SELECT has_index('regional_content', 'idx_regional_content_module_id', 'regional_content should have module_id index');
SELECT has_index('module_files', 'idx_module_files_module_id', 'module_files should have module_id index');

-- ============================================================================
-- Test: RLS Enabled
-- ============================================================================

SELECT table_privs_are(
  'public', 'courses', 'anon', ARRAY[]::text[],
  'Anonymous users should not have direct access to courses table'
);

SELECT table_privs_are(
  'public', 'regional_content', 'anon', ARRAY[]::text[],
  'Anonymous users should not have direct access to regional_content table'
);

-- ============================================================================
-- Finish tests
-- ============================================================================

SELECT * FROM finish();
ROLLBACK;
