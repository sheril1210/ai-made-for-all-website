import nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function testSmtp() {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '465');
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;
    const from = process.env.SMTP_FROM || user;

    console.log(`Testing SMTP with: ${host}:${port} as ${user}`);

    const transporter = nodemailer.createTransport({
        host: host,
        port: port,
        secure: port === 465,
        auth: {
            user: user,
            pass: pass,
        },
    });

    try {
        await transporter.verify();
        console.log('✅ SMTP connection verified successfully!');

        const info = await transporter.sendMail({
            from: from,
            to: user, // Send to self
            subject: 'SMTP Verification Test - AI Made For All',
            text: 'This is a test email to verify SMTP configuration.',
            html: '<h1>SMTP Verification</h1><p>This is a test email to verify SMTP configuration.</p>',
        });

        console.log('✅ Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error('❌ SMTP Test failed:', error);
    }
}

testSmtp();
