
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    // List all tables using a query to information_schema
    const { data: tables, error } = await supabase
        .rpc('get_tables'); // If rpc exists, otherwise we'll try a raw query if possible or just guess

    if (error) {
        console.log('RPC get_tables failed, trying to list common tables...');
        const commonTables = [
            'courses', 'modules', 'lessons', 'content', 'items', 'topics', 
            'lesson_plans', 'lesson_plan_resources', 'teacher_resources',
            'assessments', 'questions', 'answers'
        ];
        for (const table of commonTables) {
            const { count, error: tableError } = await supabase
                .from(table)
                .select('*', { count: 'exact', head: true });
            if (!tableError) {
                console.log(`Table: ${table} (Count: ${count})`);
            }
        }
    } else {
        console.log('Tables:', tables);
    }
}

main();
