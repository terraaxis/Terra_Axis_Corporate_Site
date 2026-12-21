import nodemailer from 'nodemailer';
import { Resend } from 'resend';

export interface OutgoingAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface OutgoingEmail {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  attachments?: OutgoingAttachment[];
}

export function isEmailConfigured(): { configured: boolean; provider: string; reason?: string } {
  const provider = (process.env.EMAIL_PROVIDER || 'resend').toLowerCase();
  const recipient = process.env.ENQUIRY_RECIPIENT;
  const from = process.env.EMAIL_FROM;

  if (!recipient) {
    return { configured: false, provider, reason: 'ENQUIRY_RECIPIENT is not configured.' };
  }
  if (!from) {
    return { configured: false, provider, reason: 'EMAIL_FROM is not configured.' };
  }

  if (provider === 'resend') {
    if (!process.env.RESEND_API_KEY) {
      return { configured: false, provider, reason: 'RESEND_API_KEY is not configured.' };
    }
    return { configured: true, provider };
  }

  if (provider === 'smtp' || provider === 'brevo') {
    const host = process.env.SMTP_HOST || (provider === 'brevo' ? 'smtp-relay.brevo.com' : '');
    if (!host || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return { configured: false, provider, reason: 'SMTP credentials are incomplete.' };
    }
    return { configured: true, provider };
  }

  return { configured: false, provider, reason: `Unsupported EMAIL_PROVIDER: ${provider}` };
}

async function sendOnce(email: OutgoingEmail): Promise<void> {
  const status = isEmailConfigured();
  if (!status.configured) {
    throw new Error(`EMAIL_NOT_CONFIGURED: ${status.reason}`);
  }

  const from = process.env.EMAIL_FROM!;

  if (status.provider === 'resend') {
    const resend = new Resend(process.env.RESEND_API_KEY!);
    const { error } = await resend.emails.send({
      from,
      to: [email.to],
      replyTo: email.replyTo,
      subject: email.subject,
      html: email.html,
      text: email.text,
      attachments: email.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
      })),
    });
    if (error) {
      throw new Error(`RESEND_ERROR: ${error.message}`);
    }
    return;
  }

  const smtpHost = process.env.SMTP_HOST || (status.provider === 'brevo' ? 'smtp-relay.brevo.com' : '');
  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: {
      user: process.env.SMTP_USER!,
      pass: process.env.SMTP_PASS!,
    },
  });

  await transporter.sendMail({
    from,
    to: email.to,
    replyTo: email.replyTo,
    subject: email.subject,
    html: email.html,
    text: email.text,
    attachments: email.attachments?.map((a) => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType,
    })),
  });
}

/**
 * Sends email with exponential backoff retries (3 total attempts).
 */
export async function sendWithRetry(email: OutgoingEmail, attempts = 3): Promise<void> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i += 1) {
    try {
      await sendOnce(email);
      return;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : '';
      if (
        msg.startsWith('EMAIL_NOT_CONFIGURED') ||
        msg.includes('EAUTH') ||
        msg.includes('535 ') ||
        msg.includes('525 ')
      ) {
        throw err;
      }
      if (i < attempts - 1) {
        const delayMs = 400 * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

export interface SubmissionEmailResult {
  internalSent: boolean;
  ackSent: boolean;
  internalError?: string;
  ackError?: string;
}

/**
 * Sends the internal notification and customer acknowledgement concurrently
 * so serverless timeouts do not block the customer confirmation email.
 */
export async function sendSubmissionEmails(
  internalEmail: OutgoingEmail,
  ackEmail: OutgoingEmail
): Promise<SubmissionEmailResult> {
  const [internalResult, ackResult] = await Promise.allSettled([
    sendWithRetry(internalEmail, 3),
    sendWithRetry(ackEmail, 2),
  ]);

  const toReason = (err: unknown) =>
    err instanceof Error ? err.message.slice(0, 200) : 'Email delivery failed';

  return {
    internalSent: internalResult.status === 'fulfilled',
    ackSent: ackResult.status === 'fulfilled',
    internalError:
      internalResult.status === 'rejected' ? toReason(internalResult.reason) : undefined,
    ackError: ackResult.status === 'rejected' ? toReason(ackResult.reason) : undefined,
  };
}
