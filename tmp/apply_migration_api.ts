
import dotenv from 'dotenv';
dotenv.config();

const token = process.env.SUPABASE_ACCESS_TOKEN;
const projectRef = 'kxbckhnufifkdcjxfjlz';

async function runSql() {
  const fs = require('fs');
  const sql = fs.readFileSync('supabase/migrations/20260317150000_update_notifications_schema.sql', 'utf8');
  
  console.log('Applying migration via API...');
  
  const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/sql`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query: sql })
  });
  
  const result = await response.json();
  if (response.ok) {
    console.log('Migration applied successfully!');
    console.log(result);
  } else {
    console.error('Failed to apply migration:', result);
  }
}

runSql().catch(console.error);
