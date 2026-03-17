
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const projectRef = 'kxbckhnufifkdcjxfjlz';
const accessToken = process.env.SUPABASE_ACCESS_TOKEN;

if (!accessToken) {
  console.error('SUPABASE_ACCESS_TOKEN is missing in .env');
  process.exit(1);
}

async function applySql(filename: string) {
  const sqlPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(sqlPath)) {
    console.error(`SQL file not found: ${filename}`);
    return;
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');
  console.log(`Applying ${filename}...`);

  const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/query`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      query: sql
    })
  });

  const result = await response.json();
  if (!response.ok) {
    console.error(`Error applying ${filename}:`, result);
  } else {
    console.log(`Successfully applied ${filename}`);
    // console.log('Result:', result);
  }
}

async function run() {
  await applySql('supabase/migrations/20260316000003_admin_analytics_views.sql');
  await applySql('supabase/migrations/20260316000004_admin_analytics_fixes.sql');
  await applySql('supabase/seed_analytics_data.sql');
}

run().catch(console.error);
