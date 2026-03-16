
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function findColumns() {
    const results = {};
    const tables = ['courses', 'modules', 'lessons', 'enrollments'];
    
    for (const table of tables) {
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (data && data.length > 0) {
            results[table] = Object.keys(data[0]);
        } else if (error) {
            results[table] = { error: error.message };
        }
    }
    fs.writeFileSync('scripts/column_data.json', JSON.stringify(results, null, 2));
}

findColumns();
