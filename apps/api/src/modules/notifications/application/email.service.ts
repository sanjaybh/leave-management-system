import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '@lms/config';
import type { Logger } from '@lms/shared';

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

/**
 * Thin wrapper around Nodemailer. When SMTP credentials are not yet
 * configured (e.g. local development), emails are logged instead of
 * sent so the rest of the flow (token generation, expiry, etc.) can
 * still be exercised end-to-end without a mail server dependency.
 */
export class EmailService {
  private transporter: Transporter | null = null;

  constructor(private readonly logger: Logger) {
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT ?? 587,
        secure: (env.SMTP_PORT ?? 587) === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      });
    }
  }

  async send(input: SendEmailInput): Promise<void> {
    if (!this.transporter) {
      this.logger.info('SMTP not configured — logging email instead of sending', {
        to: input.to,
        subject: input.subject,
      });
      return;
    }
    await this.transporter.sendMail({
      from: env.SMTP_FROM ?? 'no-reply@example.com',
      to: input.to,
      subject: input.subject,
      html: input.html,
    });
  }

  async sendVerificationEmail(to: string, verificationToken: string): Promise<void> {
    const link = `${env.CLIENT_APP_URL}/verify-email?token=${verificationToken}`;
    await this.send({
      to,
      subject: 'Verify your Leave Management System account',
      html: `<p>Welcome! Please verify your email by clicking the link below.</p>
             <p><a href="${link}">Verify Email</a></p>
             <p>This link expires in 24 hours.</p>`,
    });
  }

  async sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
    const link = `${env.CLIENT_APP_URL}/reset-password?token=${resetToken}`;
    await this.send({
      to,
      subject: 'Reset your password',
      html: `<p>We received a request to reset your password.</p>
             <p><a href="${link}">Reset Password</a></p>
             <p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`,
    });
  }
}
