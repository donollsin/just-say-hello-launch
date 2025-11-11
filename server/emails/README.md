# EarthSong Email Campaign System

Modular, Resend-based email campaign system for personal outreach with multi-step follow-ups.

## Overview

This system serves as the **backbone for all future email campaigns** including:
- Personal outreach (current)
- Collaborator invites (future)
- Sponsor requests (future)
- Newsletters (future)

## Architecture

### Email Templates (React Email)

- **`invite.tsx`** - Initial outreach email with personalized message
- **`followup.tsx`** - Follow-up reminder for non-responders

Templates use React Email components for maintainability and design consistency.

### Campaign Manager (`server/lib/campaigns.ts`)

Core campaign logic:
- Renders email templates with contact data
- Determines follow-up eligibility
- Manages campaign stages
- Configurable delays and limits

### Email Service (`server/lib/email.ts`)

Resend API wrapper:
- Send individual emails
- Bulk email sending with rate limiting
- Error handling and logging
- Offline mode for development

## Database Schema

Contact engagement tracking fields added to `contacts` table:

```typescript
lastEmailSentAt: timestamp       // When last email was sent
lastEmailOpenedAt: timestamp     // When email was opened (webhook)
lastRepliedAt: timestamp         // When contact replied
followUpCount: integer           // Number of follow-ups sent (0-2)
isArchived: boolean              // Stop all campaigns
campaignStage: string            // Current stage: initial, follow_up_1, follow_up_2, replied, archived
```

## API Endpoints

### Send Initial Invite

```bash
POST /api/campaigns/send-invite
Content-Type: application/json

{
  "contactId": 1,
  "personalizedMessage": "Your work in plant consciousness resonates deeply...",
  "subject": "Collaboration Opportunity - EarthSong Movement",
  "callToAction": "Let's Connect!"
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "abc123",
  "message": "Invite email sent successfully"
}
```

### Send Follow-Up

```bash
POST /api/campaigns/send-followup
Content-Type: application/json

{
  "contactId": 1,
  "followUpMessage": "Just wanted to gently follow up on my previous message...",
  "originalSubject": "Collaboration Opportunity"
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "def456",
  "followUpNumber": 1,
  "message": "Follow-up email sent successfully"
}
```

### Get Pending Follow-Ups

```bash
GET /api/campaigns/pending-followups
```

**Response:**
```json
{
  "count": 5,
  "contacts": [
    {
      "id": 1,
      "email": "contact@example.com",
      "name": "Jane Smith",
      "lastEmailSentAt": "2025-01-09T10:00:00Z",
      "followUpCount": 0,
      "campaignStage": "initial"
    }
  ]
}
```

### Mark Contact as Replied

```bash
POST /api/campaigns/mark-replied
Content-Type: application/json

{
  "contactId": 1
}
```

### Archive Contact

```bash
POST /api/campaigns/archive-contact
Content-Type: application/json

{
  "contactId": 1
}
```

## Usage Example

```typescript
import { CampaignManager, defaultCampaignConfig } from './lib/campaigns';
import { sendEmail } from './lib/email';

// Initialize campaign manager
const manager = new CampaignManager(defaultCampaignConfig);

// Render invite email
const html = await manager.renderInviteEmail({
  contact: { id: 1, email: 'jane@example.com', name: 'Jane' },
  personalizedMessage: 'Your work inspires me...',
  subject: 'Let\'s Collaborate',
  callToAction: 'Connect with me',
  config: defaultCampaignConfig,
});

// Send email
const result = await sendEmail({
  to: 'jane@example.com',
  from: 'EarthSong Movement <hello@earthsong.app>',
  replyTo: 'don@earthsong.app',
  subject: 'Let\'s Collaborate',
  html,
});

console.log('Email sent:', result.messageId);
```

## Configuration

Default campaign configuration in `server/lib/campaigns.ts`:

```typescript
{
  senderName: 'Don Richards',
  replyToEmail: 'donollsin@gmail.com',
  followUpDelayDays: 3,    // Wait 3 days between follow-ups
  maxFollowUps: 2          // Maximum 2 follow-ups per contact
}
```

## Campaign Flow Logic

1. **Initial Contact** (`campaignStage: 'initial'`)
   - Send personalized invite
   - Track `lastEmailSentAt`
   - Set `followUpCount: 0`

2. **First Follow-Up** (`campaignStage: 'follow_up_1'`)
   - After 3 days if no reply
   - Increment `followUpCount: 1`

3. **Second Follow-Up** (`campaignStage: 'follow_up_2'`)
   - After another 3 days if no reply
   - Increment `followUpCount: 2`

4. **Auto-Archive** (`campaignStage: 'archived'`)
   - After max follow-ups reached
   - No more emails sent

5. **Contact Replies** (`campaignStage: 'replied'`)
   - Manually marked (or webhook in future)
   - Stops all follow-ups

## Follow-Up Eligibility

A contact is eligible for follow-up when **ALL** conditions are met:

- ✅ `status === 'subscribed'`
- ✅ `isArchived === false`
- ✅ `lastRepliedAt === null`
- ✅ `followUpCount < maxFollowUps`
- ✅ Days since `lastEmailSentAt` >= `followUpDelayDays`

## Inbound Email Webhook (Implemented)

The webhook endpoint for automatic reply tracking is now implemented:

**Endpoint:** `POST /api/campaigns/webhook/inbound`

**Configuration in Resend Dashboard:**
1. Go to your Resend dashboard
2. Navigate to Webhooks or Inbound Email settings
3. Add webhook URL: `https://yourdomain.com/api/campaigns/webhook/inbound`
4. Select events to receive (likely "email.received" or similar)
5. Copy the webhook secret if provided (for future signature verification)

**What it does:**
- Receives inbound email events from Resend
- Extracts the sender's email address from the webhook payload
- Finds the matching contact in your database
- Updates `lastRepliedAt` and sets `campaignStage` to 'replied'
- Automatically stops follow-up emails for that contact
- Logs reply preview in contact notes

**Payload Format:**
The webhook handler supports multiple payload format variations. Common field names checked:
- `from.email`, `from.address`, `from_email`, `from`, `sender.email`, `sender`
- `subject`, `message_id`, `created_at`, `timestamp`, `date`
- `text`, `body.text`, `html`, `body.html`

**Note:** The exact payload structure depends on Resend's implementation. The handler logs the full payload for debugging. Adjust field extraction if needed based on actual Resend webhook payloads.

**Signature Verification:**
Currently not implemented. Once Resend provides documentation on webhook signature verification, add:
1. `RESEND_WEBHOOK_SECRET` environment variable
2. Signature verification logic in the webhook handler
3. Switch middleware to `express.raw()` for raw body access

## Future Enhancements

### Additional Features

- **Automated Scheduling**: Cron job to send follow-ups automatically
- **A/B Testing**: Template variants with performance tracking
- **Analytics Dashboard**: Open rates, reply rates, conversion tracking
- **Template Versioning**: Version control for email templates
- **Segmentation**: Tag-based campaign targeting
- **Drip Campaigns**: Multi-step automated sequences

## Environment Variables

Required:
- `RESEND_API_KEY` - Resend API key for sending emails

Optional:
- `NODE_ENV` - Set to `development` for offline mode simulation

## Testing

### Local Testing (Offline Mode)

Without `RESEND_API_KEY`, system runs in offline mode:
- Emails are logged to console
- Returns simulated success responses
- Perfect for development

### Production Testing

With valid `RESEND_API_KEY`:
1. Import test contacts
2. Send invite to test contact
3. Check Resend dashboard for delivery
4. Wait 3+ days (or adjust config)
5. Verify follow-up eligibility
6. Send follow-up
7. Mark as replied
8. Verify follow-ups stop

## Support

Questions? Contact: donollsin@gmail.com

---

**Built with 🌿 for the EarthSong Movement**

