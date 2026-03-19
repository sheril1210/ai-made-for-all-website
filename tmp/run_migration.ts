
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    const sql = `
ALTER TABLE user_settings 
  ADD COLUMN IF NOT EXISTS dyslexia_mode BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS dyslexia_font BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS increased_letter_spacing BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS increased_line_height BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reduced_line_length BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS background_color TEXT DEFAULT 'white' CHECK (background_color IN ('white', 'cream', 'lightBlue'));

COMMENT ON COLUMN user_settings.dyslexia_mode IS 'Enables global dyslexia-friendly formatting (UXR23)';
COMMENT ON COLUMN user_settings.dyslexia_font IS 'Specifically enables Atkinson Hyperlegible font';
COMMENT ON COLUMN user_settings.increased_letter_spacing IS 'Increases spacing between letters (NFR42)';
COMMENT ON COLUMN user_settings.increased_line_height IS 'Increases vertical spacing between lines (NFR42)';
COMMENT ON COLUMN user_settings.reduced_line_length IS 'Caps paragraph width at 70ch for easier tracking';
COMMENT ON COLUMN user_settings.background_color IS 'Selected reading background tint for glare reduction';
    `;
    
    // Check if we can use an RPC for raw SQL or just try to see if it works
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
    if (error) {
        console.error('Failed to execute migration through RPC:', error);
        console.log('You might need to execute this SQL manually in the Supabase Dashboard SQL Editor.');
    } else {
        console.log('Migration executed successfully.');
    }
}

main();
