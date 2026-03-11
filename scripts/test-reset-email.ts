import { requestPasswordReset } from '../src/actions/auth-actions';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function testReset() {
    const testEmail = 'i.sheril1210@gmail.com'; // Using the SMTP_USER as target for test
    console.log(`Testing password reset for: ${testEmail}`);

    try {
        const result = await requestPasswordReset(testEmail);
        console.log('Result:', result);
        console.log('Check server logs for SMTP debug info.');
    } catch (error) {
        console.error('Test failed:', error);
    }
}

testReset();
