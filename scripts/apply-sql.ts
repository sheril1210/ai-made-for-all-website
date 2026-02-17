import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const supabaseUrl = 'https://kxbckhnufifkdcjxfjlz.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4YmNraG51Zmlma2Rjanhmamx6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTQ2NzQ1MSwiZXhwIjoyMDgxMDQzNDUxfQ.ky5NY04wLAOpEfmA33DJYulp6Gr7RqhQzNslm1IdJkI';

console.log('Using hardcoded credentials for migration...');

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applySql() {
    const sqlPath = process.argv[2];
    if (!sqlPath) {
        console.error('Usage: npx tsx scripts/apply-sql.ts <path-to-sql-file>');
        process.exit(1);
    }

    console.log(`Reading SQL from ${sqlPath}...`);
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Executing SQL...');
    // Try to use a known function to execute SQL if available, or just use the pg driver approach if we had it.
    // Since we don't have pg driver in dependencies (checked package.json, only supabase-js),
    // we have to check if there is an RPC function to exec sql.
    // Often 'exec_sql' or similar exists in these projects.
    // Try to use a known function to execute SQL

    // 1. Try generic 'exec_sql' RPC
    console.log('Attempting to execute via exec_sql RPC...');
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });

    if (!error) {
        console.log('SQL Executed successfully via RPC.');
        return;
    }

    console.warn('RPC failed:', error.message);

    console.error('Could not execute SQL. No exec_sql RPC found and no direct DB access set up in this script.');
    console.log('Please ask the user to run the migration manually or provide a way to run SQL.');
}

applySql();
