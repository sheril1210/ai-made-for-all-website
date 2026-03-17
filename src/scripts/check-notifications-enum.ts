
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkEnum() {
  const { data, error } = await supabase.rpc('check_enum_values', { 
    enum_name: 'notification_type_enum' 
  });
  
  // Note: if check_enum_values doesn't exist, we'll try a raw query
  if (error) {
    console.log('RPC check_enum_values failed, trying raw query...');
    const { data: rawData, error: rawError } = await supabase
      .from('pg_type')
      .select('typname, pg_enum(enumlabel)')
      .join('pg_enum', 'typ_id', 'oid')
      .eq('typname', 'notification_type_enum');
      
    // Actually, we can't do complex joins in PostgREST easily.
    // Let's just try to insert a test notification and see the error.
    console.log('Attempting test insert with assessment_graded...');
    const { data: insertData, error: insertError } = await supabase
      .from('notifications')
      .insert({
        user_id: '00000000-0000-0000-0000-000000000000', // Dummy
        type: 'assessment_graded',
        title: 'Test',
        message: 'Test'
      });
      
    if (insertError) {
      console.error('Insert failed:', insertError);
    } else {
      console.log('Insert succeeded! Enum values are correct.');
    }
  } else {
    console.log('Enum values:', data);
  }
}

checkEnum();
