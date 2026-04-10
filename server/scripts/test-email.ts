#!/usr/bin/env tsx
/**
 * Email System Testing Script
 * 
 * Comprehensive testing for all email functionality including:
 * - Email service templates
 * - Campaign manager
 * - Email sending (lib/email.ts)
 * - API endpoints
 */

import "../load-env.js";
import { emailService } from "../services/email.service.js";
import { CampaignManager, defaultCampaignConfig } from "../lib/campaigns.js";
import { sendEmail, sendBulkEmails } from "../lib/email.js";
import type { Contact } from "../../shared/schema.js";

// Test configuration
const TEST_EMAIL = process.env.TEST_EMAIL || "test@example.com";
const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3001";
const HAS_RESEND_KEY = !!process.env.RESEND_API_KEY;

interface TestResult {
  name: string;
  success: boolean;
  error?: string;
  messageId?: string;
  details?: any;
}

interface TestSuite {
  name: string;
  results: TestResult[];
}

const results: TestSuite[] = [];

// Helper to log test results
function logTest(suiteName: string, testName: string, success: boolean, error?: string, details?: any) {
  let suite = results.find(s => s.name === suiteName);
  if (!suite) {
    suite = { name: suiteName, results: [] };
    results.push(suite);
  }
  suite.results.push({
    name: testName,
    success,
    error,
    details
  });
  
  const icon = success ? "✅" : "❌";
  const mode = HAS_RESEND_KEY ? "LIVE" : "OFFLINE";
  console.log(`${icon} [${mode}] ${suiteName} - ${testName}${error ? `: ${error}` : ""}`);
}

// Helper to create test contact
function createTestContact(overrides?: Partial<Contact>): Contact {
  return {
    id: 1,
    email: TEST_EMAIL,
    name: "Test User",
    tags: [],
    status: "subscribed",
    isArchived: false,
    lastEmailSentAt: null,
    lastEmailOpenedAt: null,
    lastRepliedAt: null,
    followUpCount: 0,
    campaignStage: "initial",
    createdAt: new Date(),
    updatedAt: new Date(),
    notes: null,
    ...overrides
  };
}

// ============================================================================
// TEST SUITE 1: Email Service Templates
// ============================================================================

async function testEmailServiceTemplates() {
  console.log("\n📧 Testing Email Service Templates...\n");

  // Test 1: Welcome Email
  try {
    const result = await emailService.sendWelcomeEmail(TEST_EMAIL, "Test User");
    logTest("Email Service Templates", "Welcome Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Welcome Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 2: Password Reset Email
  try {
    const resetToken = "test-reset-token-12345";
    const result = await emailService.sendPasswordResetEmail(TEST_EMAIL, "Test User", resetToken);
    logTest("Email Service Templates", "Password Reset Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Password Reset Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 3: Payment Confirmation Email
  try {
    const result = await emailService.sendPaymentConfirmationEmail(
      TEST_EMAIL,
      "Test User",
      "$19.99",
      "Monthly Membership"
    );
    logTest("Email Service Templates", "Payment Confirmation Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Payment Confirmation Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 4: Comment Notification Email
  try {
    const result = await emailService.sendCommentNotificationEmail(
      TEST_EMAIL,
      "Test User",
      "Commenter Name",
      "I greeted a beautiful oak tree today!",
      "That's amazing! I love connecting with oaks too."
    );
    logTest("Email Service Templates", "Comment Notification Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Comment Notification Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 5: Meeting Confirmation Email
  try {
    const result = await emailService.sendMeetingConfirmationEmail(
      TEST_EMAIL,
      "Test User",
      "Host Name",
      "2025-01-15",
      "2:00 PM - 3:00 PM",
      "Plant Communication Session",
      "https://zoom.us/j/123456789"
    );
    logTest("Email Service Templates", "Meeting Confirmation Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Meeting Confirmation Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 6: Lesson Unlock Email
  try {
    const result = await emailService.sendLessonUnlockEmail(
      TEST_EMAIL,
      "Test User",
      "Introduction to Plant Consciousness",
      1,
      "The EarthSong Course"
    );
    logTest("Email Service Templates", "Lesson Unlock Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Lesson Unlock Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 7: Course Completion Email
  try {
    const result = await emailService.sendCourseCompletionEmail(
      TEST_EMAIL,
      "Test User",
      "The EarthSong Course"
    );
    logTest("Email Service Templates", "Course Completion Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Course Completion Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 8: Podcast Invite Email
  try {
    const result = await emailService.sendPodcastInviteEmail(
      TEST_EMAIL,
      "Guest Name",
      "Plant Communication",
      "Your work in plant consciousness has deeply inspired me and our community.",
      "Don Richards",
      "EarthSong Movement Podcast"
    );
    logTest("Email Service Templates", "Podcast Invite Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Podcast Invite Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 9: Podcast Follow-Up Email
  try {
    const result = await emailService.sendPodcastFollowUpEmail(
      TEST_EMAIL,
      "Guest Name",
      "Podcast Invitation",
      "Just wanted to gently follow up on my previous invitation...",
      "Don Richards"
    );
    logTest("Email Service Templates", "Podcast Follow-Up Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Podcast Follow-Up Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 10: Interview Confirmation Email
  try {
    const result = await emailService.sendInterviewConfirmationEmail(
      TEST_EMAIL,
      "Guest Name",
      "January 20, 2025",
      "10:00 AM PST",
      "https://zoom.us/j/987654321",
      "Don Richards",
      "EarthSong Movement Podcast"
    );
    logTest("Email Service Templates", "Interview Confirmation Email", result);
  } catch (error) {
    logTest("Email Service Templates", "Interview Confirmation Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 11: Broadcast Email
  try {
    const recipients = [TEST_EMAIL];
    const htmlContent = "<h1>Test Broadcast</h1><p>This is a test broadcast email.</p>";
    const result = await emailService.broadcastEmail(
      recipients,
      "Test Broadcast Email",
      htmlContent
    );
    logTest("Email Service Templates", "Broadcast Email", result.success > 0, undefined, {
      success: result.success,
      failed: result.failed
    });
  } catch (error) {
    logTest("Email Service Templates", "Broadcast Email", false, error instanceof Error ? error.message : "Unknown error");
  }
}

// ============================================================================
// TEST SUITE 2: Campaign Manager
// ============================================================================

async function testCampaignManager() {
  console.log("\n📬 Testing Campaign Manager...\n");

  const manager = new CampaignManager(defaultCampaignConfig);

  // Test 1: Render Invite Email
  try {
    const contact = createTestContact();
    const html = await manager.renderInviteEmail({
      contact,
      personalizedMessage: "Your work inspires me...",
      subject: "Let's Collaborate",
      callToAction: "Connect with me",
      config: defaultCampaignConfig
    });
    const hasContent = html && html.length > 0 && html.includes("Let's Collaborate");
    logTest("Campaign Manager", "Render Invite Email", hasContent, undefined, {
      htmlLength: html.length
    });
  } catch (error) {
    logTest("Campaign Manager", "Render Invite Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 2: Render Follow-Up Email
  try {
    const contact = createTestContact();
    const html = await manager.renderFollowUpEmail({
      contact,
      followUpMessage: "Just following up...",
      followUpNumber: 1,
      originalSubject: "Original Subject",
      config: defaultCampaignConfig
    });
    const hasContent = html && html.length > 0;
    logTest("Campaign Manager", "Render Follow-Up Email", hasContent, undefined, {
      htmlLength: html.length
    });
  } catch (error) {
    logTest("Campaign Manager", "Render Follow-Up Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 3: Should Send Follow-Up (eligible)
  try {
    const contact = createTestContact({
      lastEmailSentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      followUpCount: 0
    });
    const shouldSend = manager.shouldSendFollowUp(contact);
    logTest("Campaign Manager", "Should Send Follow-Up (eligible)", shouldSend === true);
  } catch (error) {
    logTest("Campaign Manager", "Should Send Follow-Up (eligible)", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 4: Should Send Follow-Up (not eligible - too soon)
  try {
    const contact = createTestContact({
      lastEmailSentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      followUpCount: 0
    });
    const shouldSend = manager.shouldSendFollowUp(contact);
    logTest("Campaign Manager", "Should Send Follow-Up (too soon)", shouldSend === false);
  } catch (error) {
    logTest("Campaign Manager", "Should Send Follow-Up (too soon)", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 5: Should Send Follow-Up (not eligible - max follow-ups)
  try {
    const contact = createTestContact({
      lastEmailSentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
      followUpCount: 2 // Max follow-ups reached
    });
    const shouldSend = manager.shouldSendFollowUp(contact);
    logTest("Campaign Manager", "Should Send Follow-Up (max reached)", shouldSend === false);
  } catch (error) {
    logTest("Campaign Manager", "Should Send Follow-Up (max reached)", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 6: Should Send Follow-Up (not eligible - archived)
  try {
    const contact = createTestContact({
      lastEmailSentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      isArchived: true
    });
    const shouldSend = manager.shouldSendFollowUp(contact);
    logTest("Campaign Manager", "Should Send Follow-Up (archived)", shouldSend === false);
  } catch (error) {
    logTest("Campaign Manager", "Should Send Follow-Up (archived)", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 7: Get Next Stage
  try {
    const contact = createTestContact({ followUpCount: 0 });
    const stage = manager.getNextStage(contact);
    logTest("Campaign Manager", "Get Next Stage (initial)", stage === "initial");
  } catch (error) {
    logTest("Campaign Manager", "Get Next Stage (initial)", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 8: Get Next Stage (follow-up 1)
  try {
    const contact = createTestContact({ followUpCount: 1 });
    const stage = manager.getNextStage(contact);
    logTest("Campaign Manager", "Get Next Stage (follow_up_1)", stage === "follow_up_1");
  } catch (error) {
    logTest("Campaign Manager", "Get Next Stage (follow_up_1)", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 9: Get Next Stage (replied)
  try {
    const contact = createTestContact({ lastRepliedAt: new Date() });
    const stage = manager.getNextStage(contact);
    logTest("Campaign Manager", "Get Next Stage (replied)", stage === "replied");
  } catch (error) {
    logTest("Campaign Manager", "Get Next Stage (replied)", false, error instanceof Error ? error.message : "Unknown error");
  }
}

// ============================================================================
// TEST SUITE 3: Email Service (lib/email.ts)
// ============================================================================

async function testEmailService() {
  console.log("\n📮 Testing Email Service (lib/email.ts)...\n");

  // Test 1: Send Individual Email
  try {
    const result = await sendEmail({
      to: TEST_EMAIL,
      from: `EarthSong Movement <${process.env.EMAIL_FROM || "hello@donollsin.com"}>`,
      replyTo: process.env.EMAIL_REPLY_TO || "don@donollsin.com",
      subject: "Test Email from lib/email.ts",
      html: "<h1>Test</h1><p>This is a test email.</p>"
    });
    logTest("Email Service (lib/email.ts)", "Send Individual Email", result.success, result.error, {
      messageId: result.messageId
    });
  } catch (error) {
    logTest("Email Service (lib/email.ts)", "Send Individual Email", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 2: Send Bulk Emails
  try {
    const emails = [
      {
        to: TEST_EMAIL,
        from: `EarthSong Movement <${process.env.EMAIL_FROM || "hello@donollsin.com"}>`,
        replyTo: process.env.EMAIL_REPLY_TO || "don@donollsin.com",
        subject: "Bulk Test Email 1",
        html: "<p>Bulk test 1</p>"
      },
      {
        to: TEST_EMAIL,
        from: `EarthSong Movement <${process.env.EMAIL_FROM || "hello@donollsin.com"}>`,
        replyTo: process.env.EMAIL_REPLY_TO || "don@donollsin.com",
        subject: "Bulk Test Email 2",
        html: "<p>Bulk test 2</p>"
      }
    ];
    const result = await sendBulkEmails(emails);
    logTest("Email Service (lib/email.ts)", "Send Bulk Emails", result.success > 0, undefined, {
      success: result.success,
      failed: result.failed
    });
  } catch (error) {
    logTest("Email Service (lib/email.ts)", "Send Bulk Emails", false, error instanceof Error ? error.message : "Unknown error");
  }
}

// ============================================================================
// TEST SUITE 4: API Endpoints
// ============================================================================

async function testAPIEndpoints() {
  console.log("\n🌐 Testing API Endpoints...\n");

  // Test 1: GET /api/email-campaigns
  try {
    const response = await fetch(`${API_BASE_URL}/api/email-campaigns`);
    const success = response.ok || response.status === 401 || response.status === 403; // Allow auth errors
    logTest("API Endpoints", "GET /api/email-campaigns", success, undefined, {
      status: response.status
    });
  } catch (error) {
    logTest("API Endpoints", "GET /api/email-campaigns", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 2: GET /api/email-segments
  try {
    const response = await fetch(`${API_BASE_URL}/api/email-segments`);
    const success = response.ok || response.status === 401 || response.status === 403;
    logTest("API Endpoints", "GET /api/email-segments", success, undefined, {
      status: response.status
    });
  } catch (error) {
    logTest("API Endpoints", "GET /api/email-segments", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Test 3: POST /api/email-campaigns (create)
  try {
    const response = await fetch(`${API_BASE_URL}/api/email-campaigns`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Campaign",
        subject: "Test Subject",
        htmlContent: "<h1>Test</h1>",
        segmentType: "all_users"
      })
    });
    const success = response.ok || response.status === 401 || response.status === 403 || response.status === 400;
    const data = await response.json().catch(() => null);
    logTest("API Endpoints", "POST /api/email-campaigns", success, undefined, {
      status: response.status,
      campaignId: data?.id
    });
  } catch (error) {
    logTest("API Endpoints", "POST /api/email-campaigns", false, error instanceof Error ? error.message : "Unknown error");
  }

  // Note: Other endpoints require authentication or existing data, so we test connectivity only
  logTest("API Endpoints", "Note", true, "Some endpoints may require authentication. Check status codes above.");
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

async function runAllTests() {
  console.log("=".repeat(60));
  console.log("🧪 Email System Testing Suite");
  console.log("=".repeat(60));
  console.log(`\nTest Email: ${TEST_EMAIL}`);
  console.log(`API Base URL: ${API_BASE_URL}`);
  console.log(`Mode: ${HAS_RESEND_KEY ? "LIVE (with Resend API)" : "OFFLINE (simulation mode)"}`);
  console.log("\nStarting tests...\n");

  try {
    await testEmailServiceTemplates();
    await new Promise(resolve => setTimeout(resolve, 1000)); // Rate limiting

    await testCampaignManager();
    await new Promise(resolve => setTimeout(resolve, 500));

    await testEmailService();
    await new Promise(resolve => setTimeout(resolve, 500));

    await testAPIEndpoints();
  } catch (error) {
    console.error("\n❌ Fatal error running tests:", error);
  }

  // Generate summary report
  console.log("\n" + "=".repeat(60));
  console.log("📊 TEST SUMMARY");
  console.log("=".repeat(60));

  let totalTests = 0;
  let passedTests = 0;

  for (const suite of results) {
    console.log(`\n📦 ${suite.name}:`);
    for (const test of suite.results) {
      totalTests++;
      if (test.success) passedTests++;
      const icon = test.success ? "✅" : "❌";
      console.log(`  ${icon} ${test.name}${test.error ? ` - ${test.error}` : ""}`);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests}`);
  console.log(`Failed: ${totalTests - passedTests}`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  console.log("=".repeat(60));

  if (!HAS_RESEND_KEY) {
    console.log("\n⚠️  Running in OFFLINE mode (no RESEND_API_KEY).");
    console.log("   Emails were simulated. Set RESEND_API_KEY to test real email delivery.");
  } else {
    console.log("\n✅ Tests completed with real Resend API.");
    console.log(`   Check your inbox at ${TEST_EMAIL} to verify email delivery.`);
  }

  console.log("\n");
  
  // Exit with appropriate code
  process.exit(passedTests === totalTests ? 0 : 1);
}

// Run tests
runAllTests().catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});



