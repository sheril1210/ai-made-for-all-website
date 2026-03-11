const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: '.env.local' });

const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASSWORD,
    SMTP_FROM
} = process.env;

async function testEmail() {
    console.log('--- Testing SMTP Dispatch ---');
    console.log('Host:', SMTP_HOST);
    console.log('Port:', SMTP_PORT);
    console.log('User:', SMTP_USER);

    const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: parseInt(SMTP_PORT, 10),
        secure: SMTP_PORT === '465',
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASSWORD,
        },
    });

    const target = process.argv[2] || 'leemasheril12@gmail.com';
    const resetUrl = 'https://example.com/reset-test-v2';

    try {
        console.log(`Sending to ${target}...`);
        const info = await transporter.sendMail({
            from: SMTP_FROM || 'AI Made For All <notifications@ai-made-for-all.com>',
            to: target,
            subject: 'Test Password Reset V2',
            html: `<p>This is a test reset link: <a href="${resetUrl}">${resetUrl}</a></p>`,
        });

        console.log('✅ Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error('❌ SMTP Dispatch Failed:', error);
    }
}

testEmail();
