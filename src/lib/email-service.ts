import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import {
  RESEND_API_KEY,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASSWORD,
  SMTP_FROM,
  isSmtpConfigured,
  getDeploymentUrl
} from './env';
import { headers } from 'next/headers';

function getDynamicAppUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL && 
      !process.env.NEXT_PUBLIC_SITE_URL.includes('localhost') && 
      !process.env.NEXT_PUBLIC_SITE_URL.includes('127.0.0.1')) {
    const url = process.env.NEXT_PUBLIC_SITE_URL;
    return url.endsWith('/') ? url.slice(0, -1) : url;
  }

  try {
    const host = headers().get('host');
    if (host) {
      const protocol = host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https';
      return `${protocol}://${host}`;
    }
  } catch (e) {
    // headers() might throw an error if called outside a request context
  }
  return getDeploymentUrl();
}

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
    // Non-blocking verification to avoid stalling the server during module load
    if (isSmtpConfigured() && smtpTransporter) {
      smtpTransporter.verify()
        .then(() => console.log('[EMAIL_DEBUG] SMTP transporter verified'))
        .catch(err => console.error('[EMAIL_DEBUG] SMTP verification error:', err.message));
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
        await smtpTransporter.sendMail({
          from: SMTP_FROM,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text,
        });
        console.log(`[EMAIL_DEBUG] Email sent successfully via SMTP to ${options.to}`);
        return true;
      }

      // 2. Fallback to Resend
      if (resend) {
        const { error } = await resend.emails.send({
          from: SMTP_FROM || 'onboarding@resend.dev',
          to: options.to,
          subject: options.subject,
          html: options.html,
        });

        if (error) {
          console.error('[EMAIL_DEBUG] Resend error:', error);
          return false;
        }

        console.log(`[EMAIL_DEBUG] Email sent successfully via Resend to ${options.to}`);
        return true;
      }

      console.error('[EMAIL_DEBUG] No email service configured (SMTP or Resend)');
      return false;
    } catch (error) {
      console.error('[EMAIL_DEBUG] Failed to send email:', error);
      return false;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetLink: string): Promise<boolean> {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Reset Your Password</h2>
        <p>You requested a password reset for your AI Made For All account.</p>
        <p>Click the button below to set a new password:</p>
        <div style="margin: 30px 0;">
          <a href="${resetLink}" 
             style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p>If you didn't request this, you can safely ignore this email.</p>
        <p>The link will expire in 24 hours.</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Reset Your AI Made For All Password',
      html,
    });
  }

  /**
   * Send parental consent email
   */
  async sendParentalConsentEmail(parentEmail: string, studentName: string, consentUrl: string): Promise<boolean> {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Parental Consent Required</h2>
        <p>Hello,</p>
        <p>Your child, <strong>${studentName}</strong>, has requested to join AI Made For All.</p>
        <p>As they are under 13, we require your consent for them to use the platform.</p>
        <div style="margin: 30px 0;">
          <a href="${consentUrl}" 
             style="background-color: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Review and Grant Consent
          </a>
        </div>
        <p>If you have any questions, please reply to this email.</p>
      </div>
    `;

    return this.sendEmail({
      to: parentEmail,
      subject: `Parental Consent Required for ${studentName}`,
      html,
    });
  }

  /**
   * Send invitation email to child for parent-child linking
   */
  async sendChildLinkInvitationEmail(childEmail: string, parentName: string, inviteUrl: string): Promise<boolean> {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Family Link Request</h2>
        <p>Hello,</p>
        <p><strong>${parentName}</strong> has requested to link with your AI Made For All account.</p>
        <p>Linking accounts allows your parent to support your learning journey and view your progress.</p>
        <div style="margin: 30px 0;">
          <a href="${inviteUrl}" 
             style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Review and Accept Request
          </a>
        </div>
        <p>If you don't recognize this person, you can safely ignore this email.</p>
      </div>
    `;

    return this.sendEmail({
      to: childEmail,
      subject: `Family Link Request from ${parentName}`,
      html,
    });
  }

  /**
   * Send login notification email
   */
  async sendLoginNotificationEmail(email: string, name: string): Promise<boolean> {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>New Login Detected</h2>
        <p>Hello ${name},</p>
        <p>We noticed a new login to your AI Made For All account.</p>
        <p>If this was you, no further action is needed.</p>
        <p>If you did not authorize this login, please reset your password immediately or contact support.</p>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'New login to your AI Made For All account',
      html,
    });
  }

  /**
   * Send account activated email
   */
  async sendAccountActivatedEmail(email: string, name: string): Promise<boolean> {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Account Activated!</h2>
        <p>Hello ${name},</p>
        <p>Great news! Your parent has granted consent for your AI Made For All account.</p>
        <p>Your account is now fully active, and you can access all your courses.</p>
        <div style="margin: 30px 0;">
          <a href="${getDynamicAppUrl()}/login" 
             style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Log in to Learn
          </a>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Your AI Made For All Account is Active!',
      html,
    });
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, name: string, role: string): Promise<boolean> {
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to AI Made For All!</h2>
        <p>Hello ${name},</p>
        <p>Welcome to AI Made For All! We're thrilled to have you join us as a ${role}.</p>
        <p>Your learning journey starts here. Log in to explore our courses and begin your AI adventure!</p>
        <div style="margin: 30px 0;">
          <a href="${getDynamicAppUrl()}/dashboard" 
             style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Go to Dashboard
          </a>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Welcome to AI Made For All!',
      html,
    });
  }
}

export const emailService = new EmailService();
