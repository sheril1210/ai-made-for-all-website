
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseKey!);

async function main() {
    console.log('--- All Schemas ---');
    const { data: schemas, error: sError } = await supabase.rpc('get_schemas');
    if (sError) {
        // Fallback to manual check if RPC fails
        console.log('RPC get_schemas failed, trying raw query...');
        const { data: rawSchemas, error: rError } = await supabase.from('information_schema.schemata').select('schema_name');
        if (rError) console.error(rError);
        else console.log(JSON.stringify(rawSchemas, null, 2));
    } else {
        console.log(JSON.stringify(schemas, null, 2));
    }

    console.log('\n--- lesson_plan_resources Content ---');
    const { data: resources, error: resError } = await supabase.from('lesson_plan_resources').select('*');
    if (resError) console.error(resError);
    else console.log(JSON.stringify(resources, null, 2));
}

main();
