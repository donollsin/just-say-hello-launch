# Email System Manual Testing Guide

This guide provides step-by-step instructions for manually testing the email system using API endpoints and curl commands.

## Prerequisites

- Server running on `http://localhost:3001` (or update `API_BASE_URL` in commands)
- `RESEND_API_KEY` environment variable set (for real email delivery)
- Test email address (your own email for verification)

## Environment Setup

```bash
# Set your test email (optional, defaults to test@example.com)
export TEST_EMAIL=your-email@example.com

# Ensure RESEND_API_KEY is set for real email delivery
export RESEND_API_KEY=re_xxxxxxxxxxxxx

# Set API base URL if different
export API_BASE_URL=http://localhost:3001
```

## Testing Email Service Templates

### 1. Welcome Email

Test the welcome email template:

```bash
curl -X POST http://localhost:3001/api/send-welcome-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User"
  }'
```

**Verification:**
- Check your inbox for welcome email
- Verify email styling and content
- Check all links are working

### 2. Password Reset Email

```bash
curl -X POST http://localhost:3001/api/send-password-reset \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User",
    "resetToken": "test-token-12345"
  }'
```

**Verification:**
- Check email contains reset link with token
- Verify token is properly embedded in URL

### 3. Payment Confirmation Email

```bash
curl -X POST http://localhost:3001/api/send-payment-confirmation \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User",
    "amount": "$19.99",
    "planName": "Monthly Membership"
  }'
```

## Testing Email Campaigns

### 1. Create Email Campaign

```bash
curl -X POST http://localhost:3001/api/email-campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Campaign",
    "subject": "Test Subject Line",
    "htmlContent": "<h1>Test Email</h1><p>This is a test campaign email.</p>",
    "segmentType": "all_users"
  }'
```

**Response:** Returns campaign object with `id` field.

**Save the campaign ID** for subsequent tests:
```bash
export CAMPAIGN_ID=1  # Replace with actual ID from response
```

### 2. Get All Campaigns

```bash
curl http://localhost:3001/api/email-campaigns
```

**Verification:**
- Returns array of all campaigns
- Verify created campaign appears in list

### 3. Get Single Campaign

```bash
curl http://localhost:3001/api/email-campaigns/$CAMPAIGN_ID
```

**Verification:**
- Returns campaign details with recipients list

### 4. Update Campaign

```bash
curl -X PUT http://localhost:3001/api/email-campaigns/$CAMPAIGN_ID \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Updated Subject Line",
    "htmlContent": "<h1>Updated Content</h1>"
  }'
```

### 5. Get Email Segments

```bash
# Get all segments
curl http://localhost:3001/api/email-segments

# Get specific segment type
curl "http://localhost:3001/api/email-segments?type=challenge_participants"
```

**Available segment types:**
- `challenge_participants`
- `course_students`
- `all_users`
- `allContacts`
- `allAudience`

### 6. Send Campaign

```bash
curl -X POST http://localhost:3001/api/email-campaigns/$CAMPAIGN_ID/send
```

**Verification:**
- Check your inbox if your email is in the segment
- Verify campaign status updated to "sent"
- Check campaign metrics (deliveredCount, openedCount)

**Important:** Only send to test segments or your own email in development!

## Testing Podcast Campaign Endpoints

### 1. Send Podcast Invite

```bash
curl -X POST http://localhost:3001/api/send-podcast-invite \
  -H "Content-Type: application/json" \
  -d '{
    "guestId": 1,
    "personalizedMessage": "Your work in plant consciousness deeply inspires me..."
  }'
```

**Prerequisites:** Guest must exist in database with ID = 1

### 2. Send Follow-Up Email

```bash
curl -X POST http://localhost:3001/api/send-follow-up \
  -H "Content-Type: application/json" \
  -d '{
    "guestId": 1,
    "followUpMessage": "Just wanted to follow up on my previous invitation...",
    "originalSubject": "Podcast Invitation"
  }'
```

### 3. Send Interview Confirmation

```bash
curl -X POST http://localhost:3001/api/send-interview-confirmation \
  -H "Content-Type: application/json" \
  -d '{
    "guestId": 1,
    "interviewDate": "January 20, 2025",
    "interviewTime": "10:00 AM PST",
    "zoomLink": "https://zoom.us/j/123456789"
  }'
```

## Testing Campaign Manager (Direct API)

### 1. Send Campaign Invite (via campaigns endpoint)

```bash
curl -X POST http://localhost:3001/api/campaigns/send-invite \
  -H "Content-Type: application/json" \
  -d '{
    "contactId": 1,
    "personalizedMessage": "Your work resonates deeply with our community...",
    "subject": "Collaboration Opportunity",
    "callToAction": "Let'\''s Connect!"
  }'
```

### 2. Send Follow-Up

```bash
curl -X POST http://localhost:3001/api/campaigns/send-followup \
  -H "Content-Type: application/json" \
  -d '{
    "contactId": 1,
    "followUpMessage": "Just wanted to gently follow up...",
    "originalSubject": "Collaboration Opportunity"
  }'
```

### 3. Get Pending Follow-Ups

```bash
curl http://localhost:3001/api/campaigns/pending-followups
```

**Verification:**
- Returns contacts eligible for follow-up
- Verify follow-up count and timing logic

### 4. Mark Contact as Replied

```bash
curl -X POST http://localhost:3001/api/campaigns/mark-replied \
  -H "Content-Type: application/json" \
  -d '{
    "contactId": 1
  }'
```

### 5. Archive Contact

```bash
curl -X POST http://localhost:3001/api/campaigns/archive-contact \
  -H "Content-Type: application/json" \
  -d '{
    "contactId": 1
  }'
```

## Testing Email Service (lib/email.ts)

### Direct Broadcast Email

For testing the lower-level email service, you can use the campaign send endpoint which uses `broadcastEmail`:

```bash
# Create a campaign
curl -X POST http://localhost:3001/api/email-campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Broadcast Test",
    "subject": "Test Broadcast",
    "htmlContent": "<h1>Broadcast Test</h1>",
    "segmentType": "all_users"
  }'

# Send it (will use broadcastEmail internally)
curl -X POST http://localhost:3001/api/email-campaigns/$CAMPAIGN_ID/send
```

## Verification Checklist

After sending emails, verify:

- [ ] Email appears in inbox (check spam folder)
- [ ] Email formatting is correct
- [ ] All links work properly
- [ ] Images load (if any)
- [ ] Reply-to address is correct
- [ ] Subject line is accurate
- [ ] Personalization variables are filled correctly
- [ ] Mobile responsiveness (test on phone)
- [ ] Unsubscribe links work (if applicable)

## Testing Offline Mode

To test without sending real emails (offline simulation):

```bash
# Unset RESEND_API_KEY
unset RESEND_API_KEY

# Run the automated test script
npm run test:email
```

**Expected behavior:**
- Script runs without errors
- Console logs show "would have sent" messages
- No actual emails are sent
- All tests return success (simulated)

## Testing Error Handling

### 1. Invalid Email Address

```bash
curl -X POST http://localhost:3001/api/email-campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invalid Test",
    "subject": "Test",
    "htmlContent": "<p>Test</p>",
    "segmentType": "invalid_segment"
  }'
```

**Expected:** Error response with validation message

### 2. Missing Required Fields

```bash
curl -X POST http://localhost:3001/api/email-campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Incomplete Campaign"
  }'
```

**Expected:** Validation error response

### 3. Non-existent Campaign ID

```bash
curl http://localhost:3001/api/email-campaigns/99999
```

**Expected:** 404 Not Found error

## Testing Rate Limiting

The email service includes rate limiting (100ms delay between emails in bulk sends). Test with a campaign containing multiple recipients:

```bash
# Create campaign
curl -X POST http://localhost:3001/api/email-campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rate Limit Test",
    "subject": "Rate Limit Test",
    "htmlContent": "<p>Testing rate limiting</p>",
    "segmentType": "all_users"
  }'

# Send campaign (watch for rate limiting in logs)
curl -X POST http://localhost:3001/api/email-campaigns/$CAMPAIGN_ID/send
```

**Verification:**
- Check server logs for delays between sends
- Verify all emails eventually sent (not all at once)

## Quick Test Script

Save this as `quick-test.sh`:

```bash
#!/bin/bash

BASE_URL="${API_BASE_URL:-http://localhost:3001}"
TEST_EMAIL="${TEST_EMAIL:-test@example.com}"

echo "🧪 Quick Email System Test"
echo "=========================="
echo "Base URL: $BASE_URL"
echo "Test Email: $TEST_EMAIL"
echo ""

# Test 1: Create campaign
echo "1. Creating campaign..."
CAMPAIGN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/email-campaigns" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Quick Test Campaign\",
    \"subject\": \"Quick Test\",
    \"htmlContent\": \"<h1>Quick Test</h1><p>This is a quick test.</p>\",
    \"segmentType\": \"all_users\"
  }")

CAMPAIGN_ID=$(echo $CAMPAIGN_RESPONSE | grep -o '"id":[0-9]*' | cut -d':' -f2)

if [ -z "$CAMPAIGN_ID" ]; then
  echo "❌ Failed to create campaign"
  echo "Response: $CAMPAIGN_RESPONSE"
  exit 1
fi

echo "✅ Campaign created with ID: $CAMPAIGN_ID"

# Test 2: Get campaign
echo "2. Fetching campaign..."
curl -s "$BASE_URL/api/email-campaigns/$CAMPAIGN_ID" | head -20

# Test 3: Get segments
echo ""
echo "3. Fetching email segments..."
curl -s "$BASE_URL/api/email-segments" | head -20

echo ""
echo "✅ Quick test completed!"
echo "Campaign ID: $CAMPAIGN_ID"
echo ""
echo "To send the campaign:"
echo "curl -X POST $BASE_URL/api/email-campaigns/$CAMPAIGN_ID/send"
```

Make it executable and run:
```bash
chmod +x quick-test.sh
./quick-test.sh
```

## Troubleshooting

### Emails Not Received

1. **Check spam folder** - Resend emails may land in spam initially
2. **Verify RESEND_API_KEY** - Check it's set correctly
3. **Check Resend dashboard** - Log in to verify emails were sent
4. **Check server logs** - Look for error messages
5. **Verify email address** - Ensure test email is valid

### API Errors

1. **401/403 errors** - Some endpoints may require authentication
2. **404 errors** - Verify campaign/contact IDs exist
3. **400 errors** - Check request body format and required fields
4. **500 errors** - Check server logs for detailed error messages

### Rate Limiting Issues

- Resend has rate limits based on your plan
- Check Resend dashboard for current limits
- Bulk sends may be throttled - check server logs

## Next Steps

After manual testing:

1. Run automated test suite: `npm run test:email`
2. Review test results and fix any failures
3. Test email rendering in different email clients
4. Verify mobile responsiveness
5. Test unsubscribe functionality (if implemented)

## Resources

- [Resend API Documentation](https://resend.com/docs)
- [Resend Dashboard](https://resend.com/emails)
- Server logs: Check terminal where server is running
- Email preview: Use email service's HTML output

---

**Last Updated:** 2025-01-20
**Maintained by:** EarthSong Movement Development Team





