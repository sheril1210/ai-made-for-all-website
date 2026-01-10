import { Resend } from 'resend';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

class EmailService {
  /**
   * Send a generic email
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    // If API Key is present, try to send real email
    if (resend) {
      try {
        const { data, error } = await resend.emails.send({
          from: 'AI Made For All <notifications@ai-made-for-all.com>', // Default domain for testing
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text,
        });

        if (error) {
          console.error('❌ RESEND ERROR:', error);
          return false;
        }

        console.log(`✅ REAL EMAIL SENT VIA RESEND: ${data?.id}`);
        return true;
      } catch (err) {
        console.error('❌ EMAIL FAILED:', err);
        return false;
      }
    }

    // In development (fallback), we log the email content
    console.log('--------------------------------------------------');
    console.log('🧪 [MOCK MODE] (No RESEND_API_KEY found)');
    console.log(`📧 EMAIL SENT TO: ${options.to}`);
    console.log(`📝 SUBJECT: ${options.subject}`);
    console.log(`📄 CONTENT: ${options.html}`);
    console.log('--------------------------------------------------');

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return true;
  }

  /**
   * Send parental consent request email
   */
  async sendParentalConsentEmail(parentEmail: string, studentName: string, consentUrl: string) {
    const subject = `Action Required: Parental Consent for ${studentName}`;
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h1 style="color: #4F46E5;">AI Made For All</h1>
        <p>Hello,</p>
        <p>Your child, <strong>${studentName}</strong>, has requested to join <strong>AI Made For All</strong>, an educational platform for learning about Artificial Intelligence.</p>
        <p>Because your child is under 13, the Children's Online Privacy Protection Act (COPPA) requires us to obtain your consent before we collect any personal information.</p>
        <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="font-size: 18px; margin-top: 0;">What we collect:</h2>
          <ul>
            <li>Name and email</li>
            <li>Age group (no exact birthdate)</li>
            <li>Learning progress</li>
          </ul>
        </div>
        <p>Please click the button below to review our privacy policy and grant consent:</p>
        <a href="${consentUrl}" style="display: inline-block; background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0;">Review & Grant Consent</a>
        <p>If you did not request this, you can safely ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #6B7280;">AI Made For All &bull; Secure Learning for the Future</p>
      </div>
    `;

    return this.sendEmail({ to: parentEmail, subject, html });
  }

  /**
   * Send account activation notification to student
   */
  async sendAccountActivatedEmail(studentEmail: string, studentName: string) {
    const subject = 'Your account is now active!';
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h1 style="color: #10B981;">Welcome to AI Made For All!</h1>
        <p>Hi ${studentName},</p>
        <p>Great news! Your parent has granted consent for your account.</p>
        <p>Your account is now <strong>active</strong> and you can start your AI learning journey right away.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/login" style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Login Now</a>
        </div>
        <p>See you in the classroom!</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #6B7280;">AI Made For All &bull; Happy Learning!</p>
      </div>
    `;

    return this.sendEmail({ to: studentEmail, subject, html });
  }

  /**
   * Send parent-child link invitation email to child
   */
  async sendChildLinkInvitationEmail(childEmail: string, parentName: string, inviteUrl: string) {
    const subject = `${parentName} wants to link with your AI Made For All account`;
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h1 style="color: #4F46E5;">Parental Link Request</h1>
        <p>Hi there,</p>
        <p><strong>${parentName}</strong> has requested to link with your account on <strong>AI Made For All</strong>.</p>
        <p>By accepting this request, they will be able to monitor your learning progress and view your earned certificates.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${inviteUrl}" style="display: inline-block; background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Review Link Request</a>
        </div>
        <p>If you don't know this person or don't want to link accounts, you can safely decline the request after clicking the button.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #6B7280;">AI Made For All &bull; Safe Learning Environment</p>
      </div>
    `;

    return this.sendEmail({ to: childEmail, subject, html });
  }
}

export const emailService = new EmailService();
