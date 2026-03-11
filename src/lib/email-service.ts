import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import {
  RESEND_API_KEY,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASSWORD,
  SMTP_FROM,
  isSmtpConfigured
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
}

export const emailService = new EmailService();
