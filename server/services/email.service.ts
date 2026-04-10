import { Resend } from 'resend';
import { logger } from '../lib/logger.js';
import { env } from '../config/env.js';

// Make email service optional for local development
let resend: Resend | null = null;

if (process.env.RESEND_API_KEY) {
  try {
    resend = new Resend(process.env.RESEND_API_KEY);
    console.log("✅ Email service initialized");
  } catch (error) {
    console.warn("⚠️ Email service failed to initialize:", error);
    resend = null;
  }
} else {
  console.log("ℹ️ No RESEND_API_KEY provided, running in offline mode");
}

export interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
}

export class EmailService {
  private defaultFrom = `EarthSong Movement <${env.EMAIL_FROM}>`;
  private defaultReplyTo = `Don <${env.EMAIL_REPLY_TO}>`;

  async sendEmail(template: EmailTemplate): Promise<boolean> {
    if (!resend) {
      console.log("📧 Email service not available (offline mode) - would have sent:", {
        to: template.to,
        subject: template.subject
      });
      return true; // Return true to simulate success in offline mode
    }

    try {
      const emailOptions: any = {
        from: template.from || this.defaultFrom,
        to: template.to,
        subject: template.subject,
        html: template.html,
      };

      // Add reply-to if specified or use default
      if (template.replyTo || this.defaultReplyTo) {
        emailOptions.reply_to = template.replyTo || this.defaultReplyTo;
      }

      const { data, error } = await resend.emails.send(emailOptions);

      if (error) {
        logger.error('Failed to send email', { error, template: { to: template.to, subject: template.subject } });
        return false;
      }

      logger.info('Email sent successfully', { emailId: data?.id, to: template.to, subject: template.subject });
      return true;
    } catch (error) {
      logger.error('Email service error', { error, template: { to: template.to, subject: template.subject } });
      return false;
    }
  }

  // Welcome email for new members
  async sendWelcomeEmail(userEmail: string, userName: string): Promise<boolean> {
    const template: EmailTemplate = {
      to: userEmail,
      subject: '🌿 Welcome to the EarthSong Movement',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                🌿 Welcome to EarthSong
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Your journey with plants begins now
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Hello ${userName}! 👋
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                Welcome to the EarthSong Movement! We're thrilled you've joined our community of plant lovers who honor plants as sentient beings.
              </p>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                Here's what you can explore in your EarthSong journey:
              </p>

              <!-- Features List -->
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 25px; margin-bottom: 30px;">
                <div style="margin-bottom: 20px;">
                  <h3 style="color: #059669; margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">
                    🌱 Daily Plant Greetings
                  </h3>
                  <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">
                    Start your 3-day plant connection experience and share your moments with our global community
                  </p>
                </div>
                
                <div style="margin-bottom: 20px;">
                  <h3 style="color: #059669; margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">
                    🗺️ World Plant Map
                  </h3>
                  <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">
                    See plant connections from around the world and add your own location
                  </p>
                </div>
                
                <div style="margin-bottom: 20px;">
                  <h3 style="color: #059669; margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">
                    🎓 Plant Wisdom Courses
                  </h3>
                  <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">
                    Deepen your connection with guided lessons and community discussions
                  </p>
                </div>
                
                <div>
                  <h3 style="color: #059669; margin: 0 0 8px 0; font-size: 18px; font-weight: 600;">
                    🤝 Plant Communication Calendar
                  </h3>
                  <p style="color: #6b7280; margin: 0; font-size: 14px; line-height: 1.5;">
                    Schedule sessions with other members to share plant experiences
                  </p>
                </div>
              </div>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.REPLIT_DOMAINS || 'https://your-app.replit.app'}" 
                   style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Begin Your Plant Journey
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 30px 0 0 0; font-size: 14px; text-align: center;">
                Questions? Simply reply to this email - we'd love to hear from you!
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                EarthSong Movement - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Password reset email
  async sendPasswordResetEmail(userEmail: string, userName: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${process.env.REPLIT_DOMAINS || 'https://your-app.replit.app'}/reset-password?token=${resetToken}`;
    
    const template: EmailTemplate = {
      to: userEmail,
      subject: '🔐 Reset Your EarthSong Password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                🔐 Password Reset
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Let's get you back into your account
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Hello ${userName},
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                We received a request to reset the password for your EarthSong account. Click the button below to create a new password:
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" 
                   style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Reset My Password
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 30px 0 20px 0; font-size: 14px;">
                This link will expire in 1 hour for security reasons. If you didn't request this password reset, you can safely ignore this email.
              </p>

              <p style="color: #6b7280; line-height: 1.6; margin: 0; font-size: 14px;">
                If the button doesn't work, copy and paste this link into your browser:<br>
                <span style="color: #3b82f6; word-break: break-all;">${resetUrl}</span>
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                EarthSong Movement - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Payment confirmation email
  async sendPaymentConfirmationEmail(userEmail: string, userName: string, amount: string, planName: string): Promise<boolean> {
    const template: EmailTemplate = {
      to: userEmail,
      subject: '✅ Payment Confirmed - Welcome to EarthSong Community',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                ✅ Payment Confirmed
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Your membership is now active
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Thank you ${userName}! 🎉
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                Your payment has been successfully processed and your EarthSong community membership is now active.
              </p>

              <!-- Payment Details -->
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 25px; margin-bottom: 30px;">
                <h3 style="color: #059669; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">
                  Payment Details
                </h3>
                <p style="margin: 0 0 10px 0; color: #4b5563;">
                  <strong>Plan:</strong> ${planName}
                </p>
                <p style="margin: 0 0 10px 0; color: #4b5563;">
                  <strong>Amount:</strong> ${amount}
                </p>
                <p style="margin: 0; color: #4b5563;">
                  <strong>Status:</strong> <span style="color: #059669; font-weight: 600;">Active</span>
                </p>
              </div>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                You now have full access to the EarthSong community, including plant communication calendar, member discussions, and exclusive content.
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.REPLIT_DOMAINS || 'https://your-app.replit.app'}/community" 
                   style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Explore Your Community
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 30px 0 0 0; font-size: 14px; text-align: center;">
                Need help? Contact us at ${env.EMAIL_FROM}
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                EarthSong Movement - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Comment notification email
  async sendCommentNotificationEmail(
    userEmail: string, 
    userName: string, 
    commenterName: string, 
    plantGreetingContent: string,
    commentContent: string
  ): Promise<boolean> {
    const template: EmailTemplate = {
      to: userEmail,
      subject: `💬 ${commenterName} commented on your plant greeting`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                💬 New Comment
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Someone connected with your plant greeting
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Hello ${userName}! 👋
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                <strong>${commenterName}</strong> left a comment on your plant greeting:
              </p>

              <!-- Original Post -->
              <div style="background-color: #f3f4f6; border-left: 4px solid #10b981; padding: 20px; margin-bottom: 20px; border-radius: 0 8px 8px 0;">
                <h3 style="color: #059669; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">
                  Your Plant Greeting:
                </h3>
                <p style="color: #4b5563; margin: 0; font-style: italic; line-height: 1.5;">
                  "${plantGreetingContent}"
                </p>
              </div>

              <!-- Comment -->
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin-bottom: 30px; border-radius: 0 8px 8px 0;">
                <h3 style="color: #d97706; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">
                  ${commenterName}'s Comment:
                </h3>
                <p style="color: #4b5563; margin: 0; line-height: 1.5;">
                  "${commentContent}"
                </p>
              </div>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.REPLIT_DOMAINS || 'https://your-app.replit.app'}/gallery" 
                   style="display: inline-block; background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  View Full Conversation
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 30px 0 0 0; font-size: 14px; text-align: center;">
                Keep the conversation growing! 🌱
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                EarthSong Movement - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Meeting confirmation email
  async sendMeetingConfirmationEmail(
    participantEmail: string,
    participantName: string,
    hostName: string,
    date: string,
    timeSlot: string,
    topic: string,
    meetingLink?: string
  ): Promise<boolean> {
    const template: EmailTemplate = {
      to: participantEmail,
      subject: `🗓️ Plant Communication Session Confirmed with ${hostName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                🗓️ Session Confirmed
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Your plant communication meeting is set
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Hello ${participantName}! 🌿
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                Great news! Your plant communication session with <strong>${hostName}</strong> has been confirmed.
              </p>

              <!-- Meeting Details -->
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 25px; margin-bottom: 30px;">
                <h3 style="color: #059669; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">
                  Session Details
                </h3>
                <p style="margin: 0 0 10px 0; color: #4b5563;">
                  <strong>Topic:</strong> ${topic}
                </p>
                <p style="margin: 0 0 10px 0; color: #4b5563;">
                  <strong>Date:</strong> ${date}
                </p>
                <p style="margin: 0 0 10px 0; color: #4b5563;">
                  <strong>Time:</strong> ${timeSlot}
                </p>
                <p style="margin: 0; color: #4b5563;">
                  <strong>Host:</strong> ${hostName}
                </p>
              </div>

              ${meetingLink ? `
              <!-- Meeting Link -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${meetingLink}" 
                   style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Join Meeting
                </a>
              </div>
              ` : ''}

              <p style="color: #4b5563; line-height: 1.6; margin: 30px 0 20px 0; font-size: 16px;">
                We're excited for you to connect and share your plant communication experiences!
              </p>

              <p style="color: #6b7280; line-height: 1.6; margin: 0; font-size: 14px;">
                If you need to reschedule or have any questions, please contact ${hostName} directly or visit your plant calendar.
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                EarthSong Movement - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Course lesson unlock email
  async sendLessonUnlockEmail(
    userEmail: string, 
    userName: string, 
    lessonTitle: string,
    weekNumber: number,
    courseTitle: string = "The EarthSong Course"
  ): Promise<boolean> {
    const template: EmailTemplate = {
      to: userEmail,
      subject: `🎓 Week ${weekNumber} Unlocked: ${lessonTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                🎓 New Lesson Available
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Week ${weekNumber} is ready for you
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Hello ${userName}! 🌿
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                Great news! Your next lesson in <strong>${courseTitle}</strong> is now available:
              </p>

              <!-- Lesson Details -->
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 25px; margin-bottom: 30px;">
                <h3 style="color: #4f46e5; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">
                  Week ${weekNumber}: ${lessonTitle}
                </h3>
                <p style="color: #4b5563; margin: 0; line-height: 1.5;">
                  Continue your journey of plant connection and consciousness with this week's guided lesson and practices.
                </p>
              </div>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.REPLIT_DOMAINS || 'https://your-app.replit.app'}/course-lessons" 
                   style="display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Start Week ${weekNumber}
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 30px 0 0 0; font-size: 14px; text-align: center;">
                Questions about the lesson? Join the discussion or reach out to our community!
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                EarthSong Movement - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Course completion email
  async sendCourseCompletionEmail(
    userEmail: string, 
    userName: string, 
    courseTitle: string = "The EarthSong Course"
  ): Promise<boolean> {
    const template: EmailTemplate = {
      to: userEmail,
      subject: `🎉 Congratulations! You've completed ${courseTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 600;">
                🎉 Congratulations!
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 18px; opacity: 0.9;">
                You've completed the course!
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Dear ${userName}, 🌟
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                What an incredible journey! You've successfully completed <strong>${courseTitle}</strong> and taken a profound step in your relationship with the plant kingdom.
              </p>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                Through your dedication to the practices and teachings, you've joined a growing community of people who honor plants as sentient beings and recognize our deep interconnection with all life.
              </p>

              <!-- Achievement Highlight -->
              <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 8px; padding: 25px; margin-bottom: 30px; text-align: center;">
                <h3 style="color: #92400e; margin: 0 0 15px 0; font-size: 20px; font-weight: 600;">
                  🏆 Course Completion Achievement
                </h3>
                <p style="color: #92400e; margin: 0; font-size: 16px; font-weight: 500;">
                  ${courseTitle}
                </p>
                <p style="color: #b45309; margin: 10px 0 0 0; font-size: 14px;">
                  Completed with dedication and heart
                </p>
              </div>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                Your journey doesn't end here. Continue sharing your experiences with our community, practice the techniques you've learned, and keep deepening your connection with the green world around you.
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.REPLIT_DOMAINS || 'https://your-app.replit.app'}/community" 
                   style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Join Community Discussions
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 30px 0 0 0; font-size: 14px; text-align: center;">
                Thank you for being part of the EarthSong Movement! 🌿
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                EarthSong Movement - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Podcast outreach email templates for Creator Dashboard
  async sendPodcastInviteEmail(
    guestEmail: string,
    guestName: string,
    expertise: string,
    personalizedMessage: string,
    hostName: string = "Don Richards",
    podcastName: string = "EarthSong Movement Podcast"
  ): Promise<boolean> {
    const template: EmailTemplate = {
      to: guestEmail,
      subject: `🎙️ Podcast Invitation: Share Your ${expertise} Wisdom on ${podcastName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                🎙️ Podcast Invitation
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Share your wisdom with our conscious community
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Dear ${guestName}, 🌿
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                I hope this message finds you well. My name is ${hostName}, and I'm reaching out with great excitement about the possibility of having you as a guest on the ${podcastName}.
              </p>

              <!-- Personalized Message -->
              <div style="background-color: #f3f4f6; border-left: 4px solid #10b981; padding: 20px; margin-bottom: 20px; border-radius: 0 8px 8px 0;">
                <h3 style="color: #059669; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">
                  Why I'd Love to Connect:
                </h3>
                <p style="color: #4b5563; margin: 0; font-style: italic; line-height: 1.6;">
                  ${personalizedMessage}
                </p>
              </div>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                Our podcast focuses on awakening humanity's conscious relationship with plants and sharing the wisdom of plant communication. Your expertise in <strong>${expertise}</strong> would be invaluable to our community of plant consciousness explorers.
              </p>

              <!-- Podcast Details -->
              <div style="background-color: #f3f4f6; border-radius: 8px; padding: 25px; margin-bottom: 30px;">
                <h3 style="color: #059669; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">
                  What We'd Discuss:
                </h3>
                <ul style="color: #4b5563; margin: 0; padding-left: 20px; line-height: 1.6;">
                  <li>Your journey and discoveries in ${expertise}</li>
                  <li>Practical wisdom for connecting with plants</li>
                  <li>Your vision for humanity's relationship with nature</li>
                  <li>Any projects or initiatives you'd like to share</li>
                </ul>
              </div>

              <!-- Format Details -->
              <div style="background-color: #eff6ff; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                <p style="color: #1e40af; margin: 0 0 10px 0; font-weight: 600;">📅 Format & Details:</p>
                <p style="color: #4b5563; margin: 0; font-size: 14px; line-height: 1.5;">
                  • 45-60 minute conversation via Zoom<br>
                  • Flexible scheduling around your availability<br>
                  • Professional audio/video production<br>
                  • Full editorial approval before publishing
                </p>
              </div>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                I would be deeply honored to learn from your wisdom and share your message with our global community of plant lovers and consciousness explorers.
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="mailto:${this.defaultFrom.match(/<(.+)>/)?.[1] || env.EMAIL_FROM}?subject=Re: Podcast Invitation - ${podcastName}" 
                   style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                  Let's Connect!
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 30px 0 0 0; font-size: 14px; text-align: center;">
                With deep respect and gratitude for your work 🙏<br>
                ${hostName}
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                ${podcastName} - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Follow-up email for podcast guests
  async sendPodcastFollowUpEmail(
    guestEmail: string,
    guestName: string,
    originalSubject: string,
    followUpMessage: string,
    hostName: string = "Don Richards"
  ): Promise<boolean> {
    const template: EmailTemplate = {
      to: guestEmail,
      subject: `🌿 Following Up: ${originalSubject}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 30px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600;">
                🌿 Following Up
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">
                Continuing our conversation
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 30px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 22px; font-weight: 600;">
                Hello ${guestName}, 👋
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0; font-size: 16px;">
                I hope you're doing well! I wanted to follow up on my previous message about our podcast opportunity.
              </p>

              <!-- Follow-up Message -->
              <div style="background-color: #f3f4f6; border-left: 4px solid #8b5cf6; padding: 20px; margin-bottom: 25px; border-radius: 0 8px 8px 0;">
                <p style="color: #4b5563; margin: 0; line-height: 1.6; font-size: 15px;">
                  ${followUpMessage}
                </p>
              </div>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 25px 0; font-size: 16px;">
                I understand how busy you must be, and I truly appreciate any time you might have to consider this collaboration.
              </p>

              <!-- CTA Button -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="mailto:${this.defaultFrom.match(/<(.+)>/)?.[1] || env.EMAIL_FROM}?subject=Re: ${originalSubject}" 
                   style="display: inline-block; background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 6px; font-weight: 600; font-size: 15px;">
                  Reply Here
                </a>
              </div>

              <p style="color: #6b7280; line-height: 1.6; margin: 25px 0 0 0; font-size: 14px; text-align: center;">
                With gratitude,<br>
                ${hostName}
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 15px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 11px;">
                EarthSong Movement - Plant consciousness and connection
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Interview confirmation email
  async sendInterviewConfirmationEmail(
    guestEmail: string,
    guestName: string,
    interviewDate: string,
    interviewTime: string,
    zoomLink: string,
    hostName: string = "Don Richards",
    podcastName: string = "EarthSong Movement Podcast"
  ): Promise<boolean> {
    const template: EmailTemplate = {
      to: guestEmail,
      subject: `🎙️ Interview Confirmed: ${podcastName} - ${interviewDate}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8f9fa;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
                🎙️ Interview Confirmed!
              </h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">
                Looking forward to our conversation
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 40px 20px;">
              <h2 style="color: #1f2937; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">
                Dear ${guestName}, 🌿
              </h2>
              
              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                Wonderful! I'm thrilled to confirm our upcoming interview for the ${podcastName}. Thank you for sharing your wisdom with our community.
              </p>

              <!-- Interview Details -->
              <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 25px; margin-bottom: 30px;">
                <h3 style="color: #059669; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">
                  📅 Interview Details
                </h3>
                <p style="margin: 0 0 10px 0; color: #4b5563;">
                  <strong>Date:</strong> ${interviewDate}
                </p>
                <p style="margin: 0 0 10px 0; color: #4b5563;">
                  <strong>Time:</strong> ${interviewTime}
                </p>
                <p style="margin: 0 0 15px 0; color: #4b5563;">
                  <strong>Duration:</strong> 45-60 minutes
                </p>
                <div style="text-align: center; margin: 15px 0;">
                  <a href="${zoomLink}" 
                     style="display: inline-block; background: linear-gradient(135deg, #059669 0%, #047857 100%); color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 6px; font-weight: 600; font-size: 15px;">
                    Join Zoom Meeting
                  </a>
                </div>
              </div>

              <!-- Preparation Notes -->
              <div style="background-color: #fefce8; border: 1px solid #fde047; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
                <h3 style="color: #ca8a04; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">
                  💡 Quick Prep Notes:
                </h3>
                <ul style="color: #4b5563; margin: 0; padding-left: 20px; line-height: 1.5; font-size: 14px;">
                  <li>Please test your audio/video 10 minutes before</li>
                  <li>Find a quiet space with good lighting</li>
                  <li>We'll have a brief 5-minute technical check</li>
                  <li>Feel free to have water or tea nearby!</li>
                </ul>
              </div>

              <p style="color: #4b5563; line-height: 1.6; margin: 0 0 25px 0; font-size: 16px;">
                If anything changes or you need to reschedule, please don't hesitate to reach out. I'm really looking forward to learning from your wisdom and sharing it with our community!
              </p>

              <p style="color: #6b7280; line-height: 1.6; margin: 25px 0 0 0; font-size: 14px; text-align: center;">
                With deep appreciation,<br>
                ${hostName}
              </p>
            </div>

            <!-- Footer -->
            <div style="background-color: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                ${podcastName} - Awakening humanity's conscious relationship with plants
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    return this.sendEmail(template);
  }

  // Broadcast email to multiple recipients
  async broadcastEmail(
    recipients: string[], 
    subject: string, 
    htmlContent: string,
    from?: string,
    replyTo?: string
  ): Promise<{ success: number; failed: number; results: Array<{ email: string; success: boolean; messageId?: string; error?: string }> }> {
    const results: Array<{ email: string; success: boolean; messageId?: string; error?: string }> = [];
    let success = 0;
    let failed = 0;

    for (const email of recipients) {
      try {
        const emailOptions: any = {
          from: from || this.defaultFrom,
          to: email,
          subject,
          html: htmlContent,
        };

        // Add reply-to if specified or use default
        if (replyTo || this.defaultReplyTo) {
          emailOptions.reply_to = replyTo || this.defaultReplyTo;
        }

        if (!resend) {
          console.log("📧 Email service not available (offline mode) - would have sent to:", email);
          results.push({ email, success: true, messageId: 'offline-simulation' });
          success++;
          continue;
        }

        const { data, error } = await resend.emails.send(emailOptions);

        if (error) {
          failed++;
          results.push({ email, success: false, error: error.message || 'Unknown error' });
          logger.error('Failed to send broadcast email', { error, email, subject });
        } else {
          success++;
          results.push({ email, success: true, messageId: data?.id });
          logger.info('Broadcast email sent successfully', { emailId: data?.id, email, subject });
        }
      } catch (error) {
        failed++;
        results.push({ email, success: false, error: error instanceof Error ? error.message : 'Unknown error' });
        logger.error('Broadcast email service error', { error, email, subject });
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return { success, failed, results };
  }
}

export const emailService = new EmailService();