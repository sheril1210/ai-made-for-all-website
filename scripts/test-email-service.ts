import { emailService } from './src/lib/email-service';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function testRealEmail(target: string) {
    console.log(`Testing real SMTP dispatch to: ${target}`);
    try {
        const success = await emailService.sendPasswordResetEmail(target, 'https://example.com/reset-test');
        console.log('Dispatch success:', success);
    } catch (error) {
        console.error('Dispatch failed:', error);
    }
}

const target = process.argv[2] || 'leemasheril12@gmail.com';
testRealEmail(target);
