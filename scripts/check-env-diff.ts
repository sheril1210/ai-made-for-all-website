
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

const envPath = path.resolve(__dirname, '../.env');
const envLocalPath = path.resolve(__dirname, '../.env.local');

const envConfig = dotenv.parse(fs.readFileSync(envPath));
const localConfig = fs.existsSync(envLocalPath) ? dotenv.parse(fs.readFileSync(envLocalPath)) : {};

const urlEnv = envConfig.NEXT_PUBLIC_SUPABASE_URL;
const urlLocal = localConfig.NEXT_PUBLIC_SUPABASE_URL;

console.log('--- Env Diff Check ---');
console.log(`.env URL: ${urlEnv ? 'Set' : 'Missing'} (${urlEnv?.substring(0, 20)}...)`);
console.log(`.env.local URL: ${urlLocal ? 'Set' : 'Missing'} (${urlLocal?.substring(0, 20)}...)`);

if (urlEnv !== urlLocal) {
    console.log('DIFFERENT URLs DETECTED!');
    console.log(`Use .env.local to access the local overrides.`);
} else {
    console.log('URLs are identical.');
}
