
import fs from 'fs';
import path from 'path';

// Load environment variables from .env.local
console.log('Current directory:', __dirname);
try {
    const envPath = path.resolve(__dirname, '../.env.local');
    console.log('Looking for .env.local at:', envPath);
    if (fs.existsSync(envPath)) {
        console.log('Loading .env.local...');
        const envConfig = fs.readFileSync(envPath, 'utf8');
        envConfig.split('\n').forEach((line) => {
            // Skip comments
            if (line.trim().startsWith('#')) return;

            const match = line.match(/^\s*([^=]+?)\s*=\s*(.*)?\s*$/);
            if (match) {
                const key = match[1].trim();
                let value = match[2] ? match[2].trim() : '';
                // Remove quotes if present
                if (value.startsWith('"') && value.endsWith('"')) {
                    value = value.slice(1, -1);
                } else if (value.startsWith("'") && value.endsWith("'")) {
                    value = value.slice(1, -1);
                }

                process.env[key] = value;
            }
        });

        console.log('Env loaded.');
        console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET' : 'NOT SET');
    } else {
        console.warn('.env.local not found, relying on existing environment variables.');
    }
} catch (e) {
    console.error('Error loading .env.local:', e);
}

// Dynamic import to ensuring env vars are set first
async function main() {
    console.log('Importing modules...');
    const { validateCourseForPublishing } = await import('../src/lib/db/courses.ts');
    const { supabase } = await import('../src/lib/supabase/client.ts');

    async function verifyFix() {
        console.log('Verifying validation fix...');

        // 1. Create a test course
        const { data: course, error: courseError } = await supabase
            .from('courses')
            .insert({
                title: 'Validation Test Course ' + Date.now(),
                slug: 'validation-test-course-' + Date.now(),
                description: 'Test Description',
                dreyfus_stage: 'beginner',
                age_group: ['10-13'],
                region: ['Global'],
                status: 'draft'
            })
            .select()
            .single();

        if (courseError) {
            console.error('Failed to create test course:', courseError);
            return;
        }
        console.log('Created test course:', course.id);

        try {
            // 2. Add a module with ONLY description (no content_url)
            const { data: module, error: moduleError } = await supabase
                .from('modules')
                .insert({
                    course_id: course.id,
                    title: 'Text Only Module',
                    slug: 'text-only-module-' + Date.now(),
                    description: 'This is a substantial description with more than 10 characters to pass validation.',
                    sequence: 1,
                    content_type: 'mixed' // Using 'mixed' as it's a valid enum value
                })
                .select()
                .single();

            if (moduleError) {
                console.error('Failed to create test module:', moduleError);
                // Clean up course on module creation failure
                await supabase.from('courses').delete().eq('id', course.id);
                return;
            }
            console.log('Created test module:', module.id);

            // 3. Run validation
            console.log('Running validation...');
            const result = await validateCourseForPublishing(course.id);

            console.log('Validation Result:', JSON.stringify(result, null, 2));

            if (result.valid) {
                console.log('SUCCESS: Course with text-only module is valid.');
            } else {
                console.error('FAILURE: Course is invalid.');
            }

        } catch (e) {
            console.error('Unexpected error:', e);
        } finally {
            // Cleanup
            console.log('Cleaning up...');
            await supabase.from('courses').delete().eq('id', course.id);
        }
    }

    await verifyFix();
}

main().catch(console.error);
