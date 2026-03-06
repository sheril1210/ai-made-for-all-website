import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import {
  RESEND_API_KEY,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASSWORD,
  SMTP_FROM,
  NEXT_PUBLIC_SITE_URL,
  isSmtpConfigured,
  getDeploymentUrl
} from './env';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

// Initialize SMTP transporter if configured
const smtpTransporter = isSmtpConfigured()
  ? nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT as number,
    secure: SMTP_PORT === 465, // true for 465, false for other ports
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  })
  : null;

class EmailService {
  constructor() {
    if (isSmtpConfigured() && smtpTransporter) {
      smtpTransporter.verify().then(() => {
        console.log('[EMAIL_DEBUG] SMTP transporter verified successfully');
      }).catch((error) => {
        console.error('[EMAIL_DEBUG] SMTP Transporter Verification Error:', error);
      });
    }
  }

  /**
   * Send a generic email with fallback logic
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    console.log(`[EMAIL_DEBUG] Attempting to send email to ${options.to} with subject: ${options.subject}`);

    try {
      // 1. Try SMTP if configured
      if (smtpTransporter) {
        console.log('[EMAIL_DEBUG] Sending via SMTP');
        try {
          const info = await smtpTransporter.sendMail({
            from: SMTP_FROM || 'AI Made For All <notifications@ai-made-for-all.com>',
            to: options.to,
            subject: options.subject,
            text: options.text,
            html: options.html,
          });

          console.log(`[EMAIL_DEBUG] ✅ REAL EMAIL SENT VIA SMTP: ${info.messageId}`);
          return true;
        } catch (err) {
          console.error('[EMAIL_DEBUG] ❌ SMTP FAILED:', err);
          // Fall back to Resend if it's also configured, otherwise return false
          if (!resend) {
            console.warn('[EMAIL_DEBUG] SMTP failed and Resend is not configured. Email not sent.');
            return false;
          }
          console.log('[EMAIL_DEBUG] SMTP failed, attempting to fall back to Resend.');
        }
      }

      // 2. Try Resend if configured
      if (resend) {
        console.log('[EMAIL_DEBUG] Sending via Resend');
        try {
          const { data, error } = await resend.emails.send({
            from: SMTP_FROM || 'AI Made For All <notifications@ai-made-for-all.com>',
            to: options.to,
            subject: options.subject,
            html: options.html,
            text: options.text,
          });

          if (error) {
            console.error('[EMAIL_DEBUG] ❌ RESEND ERROR:', error);
            return false;
          }

          console.log(`[EMAIL_DEBUG] ✅ REAL EMAIL SENT VIA RESEND: ${data?.id}`);
          return true;
        } catch (err) {
          console.error('[EMAIL_DEBUG] ❌ RESEND FAILED:', err);
          return false;
        }
      }

      // If we reach here, no service worked
      console.warn('--------------------------------------------------');
      console.warn('🧪 [EMAIL_DEBUG] NO EMAIL SERVICE CONFIGURED');
      console.warn(`📧 EMAIL WOULD HAVE BEEN SENT TO: ${options.to}`);
      console.warn(`📝 SUBJECT: ${options.subject}`);
      console.warn('--------------------------------------------------');
      return false;
    } catch (error) {
      console.error('[EMAIL_DEBUG] Fatal error in sendEmail:', error);
      return false;
    }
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
          <a href="${getDeploymentUrl()}/login" style="display: inline-block; background-color: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Login Now</a>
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

  /**
   * Send a welcome email to a new user
   */
  async sendWelcomeEmail(email: string, name: string, role: string) {
    const subject = `Welcome to AI Made For All, ${name}!`;
    const dashboardUrl = `${getDeploymentUrl()}/login`;

    console.log(`[EMAIL_DEBUG] Preparing welcome email for ${email} (${role})`);

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h1 style="color: #3B82F6;">Welcome to AI Made For All!</h1>
        <p>Hi ${name},</p>
        <p>Thank you for joining our community! We're excited to have you on board as a <strong>${role}</strong>.</p>
        <p>AI Made For All is dedicated to democratizing AI education through structured learning paths, interactive assessments, and peer support.</p>
        
        <div style="background-color: #F8FAFC; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h2 style="font-size: 18px; margin-top: 0; color: #1E293B;">What's next?</h2>
          <ul style="color: #475569;">
            <li>Explore our course catalog</li>
            <li>Start your first module</li>
            <li>Track your progress on the dashboard</li>
          </ul>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${dashboardUrl}" style="display: inline-block; background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Go to Dashboard</a>
        </div>
        
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94A3B8; text-align: center;">AI Made For All &bull; Empowering the Next Generation of AI Learners</p>
      </div>
    `;

    return this.sendEmail({ to: email, subject, html });
  }

  /**
   * Send a login notification email
   */
  async sendLoginNotificationEmail(email: string, name: string) {
    const subject = 'New Login to AI Made For All';
    const loginTime = new Date().toLocaleString();
    const dashboardUrl = `${getDeploymentUrl()}/login`;

    console.log(`[EMAIL_DEBUG] Preparing login notification for ${email}`);

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h1 style="color: #3B82F6;">New Login Detected</h1>
        <p>Hi ${name},</p>
        <p>Your account was just logged into from a new session.</p>
        
        <div style="background-color: #F8FAFC; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; color: #475569;"><strong>Time:</strong> ${loginTime}</p>
          <p style="margin: 5px 0 0 0; color: #475569;"><strong>Device/Browser:</strong> Web Application</p>
        </div>
        
        <p>If this was you, you can safely ignore this email. If you did not authorize this login, please reset your password immediately.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${dashboardUrl}" style="display: inline-block; background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Secure My Account</a>
        </div>
        
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94A3B8; text-align: center;">AI Made For All &bull; Security & Privacy First</p>
      </div>
    `;

    return this.sendEmail({ to: email, subject, html });
  }

  /**
   * Diagnostic method to return full info
   */
  async sendEmailWithInfo(options: EmailOptions): Promise<any> {
    if (smtpTransporter) {
      const info = await smtpTransporter.sendMail({
        from: SMTP_FROM || SMTP_USER,
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
      return {
        success: true,
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
        response: info.response,
        service: 'SMTP'
      };
    }
    return { success: false, error: 'No SMTP configured' };
  }
}

export const emailService = new EmailService();
