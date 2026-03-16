
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function listTables() {
    const { data, error } = await supabase.rpc('get_tables'); // If a helper exists, otherwise raw query
    
    // Fallback to direct query via /rest/v1/
    const { data: tables, error: tableError } = await supabase
        .from('pg_tables') // Usually not accessible via standard client unless explicitly exposed
        .select('tablename')
        .eq('schemaname', 'public');
    
    if (tableError) {
        // Try information_schema
        const { data: schemaTables, error: schemaError } = await supabase
            .from('information_schema.tables') // This might also be blocked by RLS/PostgREST
            .select('table_name')
            .eq('table_schema', 'public');
            
        console.log('Tables from information_schema:', schemaTables || schemaError);
    } else {
        console.log('Tables:', tables);
    }
}

// Since I can't easily query information_schema via Supabase client if not enabled,
// I'll try to guess based on existing common patterns or look at ALL migrations again.

async function guess() {
    const commonTables = ['courses', 'modules', 'lessons', 'course_metadata', 'course_tags', 'tags', 'course_details'];
    for (const table of commonTables) {
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (!error) {
            console.log(`Table "${table}" EXISTS`);
        } else {
            console.log(`Table "${table}" DOES NOT EXIST or NO ACCESS (${error.code})`);
        }
    }
}

guess();
