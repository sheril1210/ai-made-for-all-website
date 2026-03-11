const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function testSmtp(target) {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || '465');
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASSWORD;
    const from = process.env.SMTP_FROM || user;

    console.log(`Testing SMTP with: ${host}:${port} as ${user}`);
    console.log(`Sending to: ${target}`);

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
            to: target,
            subject: 'Password Reset Test - AI Made For All',
            text: 'This is a test email to verify SMTP dispatch to your specific address.',
            html: '<h1>Password Reset Test</h1><p>If you see this, the SMTP system is working correctly for your address.</p>',
        });

        console.log('✅ Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error) {
        console.error('❌ SMTP Test failed:', error);
    }
}

const target = process.argv[2] || 'leemasheril12@gmail.com';
testSmtp(target);
