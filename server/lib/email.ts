import { Resend } from 'resend';
import { logger } from './logger.js';

// Initialize Resend
let resend: Resend | null = null;

if (process.env.RESEND_API_KEY) {
  try {
    resend = new Resend(process.env.RESEND_API_KEY);
    console.log("✅ Resend email service initialized (campaigns)");
  } catch (error) {
    console.warn("⚠️ Resend service failed to initialize:", error);
    resend = null;
  }
} else {
  console.log("ℹ️ No RESEND_API_KEY provided for campaigns, running in offline mode");
}

export interface SendEmailParams {
  to: string;
  from: string;
  replyTo: string;
  subject: string;
  html: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send email via Resend
 */
export async function sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
  if (!resend) {
    console.log("📧 Resend not available (offline mode) - would have sent:", {
      to: params.to,
      subject: params.subject,
    });
    return { success: true, messageId: 'offline-simulation' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: params.from,
      to: params.to,
      reply_to: params.replyTo,
      subject: params.subject,
      html: params.html,
    });

    if (error) {
      logger.error('Failed to send campaign email', { error, to: params.to, subject: params.subject });
      return { success: false, error: error.message || 'Unknown error' };
    }

    logger.info('Campaign email sent successfully', { emailId: data?.id, to: params.to, subject: params.subject });
    return { success: true, messageId: data?.id };
  } catch (error) {
    logger.error('Campaign email service error', { error, to: params.to, subject: params.subject });
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Send bulk emails with rate limiting
 */
export async function sendBulkEmails(
  emails: SendEmailParams[]
): Promise<{ success: number; failed: number; results: SendEmailResult[] }> {
  const results: SendEmailResult[] = [];
  let success = 0;
  let failed = 0;

  for (const emailParams of emails) {
    const result = await sendEmail(emailParams);
    results.push(result);

    if (result.success) {
      success++;
    } else {
      failed++;
    }

    // Rate limiting: 100ms delay between emails
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return { success, failed, results };
}

