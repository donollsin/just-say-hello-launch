#!/usr/bin/env tsx
/**
 * Check Email Configuration
 * 
 * Shows current email configuration and helps verify setup
 */

import "../load-env.js";
import { env } from "../config/env.js";

console.log("=".repeat(60));
console.log("📧 Email Configuration Check");
console.log("=".repeat(60));
console.log("");

console.log("Current Email Settings:");
console.log(`  From: ${env.EMAIL_FROM}`);
console.log(`  Reply-To: ${env.EMAIL_REPLY_TO}`);
console.log("");

console.log("Resend API Key:");
console.log(`  Status: ${process.env.RESEND_API_KEY ? "✅ Set" : "❌ Not set"}`);
if (process.env.RESEND_API_KEY) {
  const keyPreview = process.env.RESEND_API_KEY.substring(0, 10) + "...";
  console.log(`  Preview: ${keyPreview}`);
}
console.log("");

console.log("Domain Verification:");
const fromDomain = env.EMAIL_FROM.split("@")[1];
console.log(`  Domain: ${fromDomain}`);

if (fromDomain === "resend.dev") {
  console.log("  Status: ✅ Using Resend test domain (no verification needed)");
} else {
  console.log("  Status: ⚠️  Custom domain - must be verified in Resend");
  console.log("");
  console.log("  To verify:");
  console.log("  1. Go to https://resend.com/domains");
  console.log("  2. Add and verify your domain");
  console.log("  3. Add the DNS records Resend provides");
}

console.log("");
console.log("=".repeat(60));
console.log("");

// Check if domain looks like a subdomain
if (fromDomain && fromDomain.includes(".") && fromDomain !== "resend.dev") {
  const parts = fromDomain.split(".");
  if (parts.length > 2) {
    console.log("💡 Tip: You're using a subdomain - make sure to verify");
    console.log("   the subdomain (e.g., mail.donollsin.com) not the root");
    console.log("   domain (donollsin.com) in Resend.");
  }
}

console.log("");



