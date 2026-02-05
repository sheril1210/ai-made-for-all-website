const fs = require('fs');
const path = require('path');
const https = require('https');

// Config
const PROJECT_REF = 'kxbckhnufifkdcjxfjlz'; // Extracted from URL
const ACCESS_TOKEN = 'sbp_be4ea4e9950bef23ae3a3603e55ff8a281b61668'; // From .env
const MIGRATION_FILE = 'supabase/migrations/20260204130000_grant_teacher_access_to_related_tables.sql';

const filePath = path.join(process.cwd(), MIGRATION_FILE);

if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
}

const sqlContent = fs.readFileSync(filePath, 'utf8');

console.log(`Applying migration: ${MIGRATION_FILE}`);
console.log(`Target Project: ${PROJECT_REF}`);

const options = {
    hostname: 'api.supabase.com',
    path: `/v1/projects/${PROJECT_REF}/query`,
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ACCESS_TOKEN}`
    }
};

const req = https.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
            console.log('Migration applied successfully!');
            console.log(data);
        } else {
            console.error(`Failed with status ${res.statusCode}`);
            console.error(data);
            process.exit(1);
        }
    });
});

req.on('error', (e) => {
    console.error(`Request error: ${e.message}`);
    process.exit(1);
});

req.write(JSON.stringify({ query: sqlContent }));
req.end();
