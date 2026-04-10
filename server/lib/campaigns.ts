import { render } from '@react-email/render';
import InviteEmail from '../emails/invite.js';
import FollowUpEmail from '../emails/followup.js';
import type { Contact } from '../../shared/schema.js';

export interface CampaignConfig {
  senderName: string;
  replyToEmail: string;
  followUpDelayDays?: number; // Default 3 days
  maxFollowUps?: number; // Default 2
}

export interface SendInviteParams {
  contact: Contact;
  personalizedMessage: string;
  subject: string;
  callToAction?: string;
  config: CampaignConfig;
}

export interface SendFollowUpParams {
  contact: Contact;
  followUpMessage: string;
  followUpNumber: number;
  originalSubject: string;
  config: CampaignConfig;
}

export class CampaignManager {
  private config: CampaignConfig;

  constructor(config: CampaignConfig) {
    this.config = {
      followUpDelayDays: 3,
      maxFollowUps: 2,
      ...config,
    };
  }

  /**
   * Render invite email HTML from React template
   */
  async renderInviteEmail(params: SendInviteParams): Promise<string> {
    const html = await render(
      InviteEmail({
        recipientName: params.contact.name || 'Friend',
        senderName: params.config.senderName,
        personalizedMessage: params.personalizedMessage,
        callToAction: params.callToAction,
        replyToEmail: params.config.replyToEmail,
      })
    );
    return html;
  }

  /**
   * Render follow-up email HTML from React template
   */
  async renderFollowUpEmail(params: SendFollowUpParams): Promise<string> {
    const html = await render(
      FollowUpEmail({
        recipientName: params.contact.name || 'Friend',
        senderName: params.config.senderName,
        followUpMessage: params.followUpMessage,
        followUpNumber: params.followUpNumber,
        originalSubject: params.originalSubject,
        replyToEmail: params.config.replyToEmail,
      })
    );
    return html;
  }

  /**
   * Determine if contact needs a follow-up
   */
  shouldSendFollowUp(contact: Contact): boolean {
    // Don't follow up if archived or already replied
    if (contact.isArchived || contact.lastRepliedAt) {
      return false;
    }

    // Don't exceed max follow-ups
    if ((contact.followUpCount || 0) >= (this.config.maxFollowUps || 2)) {
      return false;
    }

    // Check if enough time has passed since last email
    if (contact.lastEmailSentAt) {
      const daysSinceLastEmail = Math.floor(
        (Date.now() - new Date(contact.lastEmailSentAt).getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysSinceLastEmail >= (this.config.followUpDelayDays || 3);
    }

    return false;
  }

  /**
   * Get next campaign stage for contact
   */
  getNextStage(contact: Contact): string {
    if (contact.lastRepliedAt) return 'replied';
    if (contact.isArchived) return 'archived';
    
    const followUpCount = contact.followUpCount || 0;
    if (followUpCount === 0) return 'initial';
    if (followUpCount === 1) return 'follow_up_1';
    if (followUpCount === 2) return 'follow_up_2';
    
    return 'archived'; // Max follow-ups reached
  }
}

/**
 * Default campaign configuration for personal outreach
 */
import { env } from '../config/env.js';

export const defaultCampaignConfig: CampaignConfig = {
  senderName: 'Don Richards',
  replyToEmail: env.EMAIL_REPLY_TO,
  followUpDelayDays: 3,
  maxFollowUps: 2,
};

