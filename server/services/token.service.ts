import { createHmac, timingSafeEqual } from 'crypto';

// Validate that UNSUBSCRIBE_SECRET is set, especially in production
const UNSUBSCRIBE_SECRET = (() => {
  const secret = process.env.UNSUBSCRIBE_SECRET;
  
  if (!secret) {
    const isProduction = process.env.NODE_ENV === 'production';
    if (isProduction) {
      throw new Error('UNSUBSCRIBE_SECRET environment variable is required in production');
    }
    
    // In development, use a generated secret but warn about it
    console.warn('WARNING: UNSUBSCRIBE_SECRET not set. Using temporary development secret.');
    return 'dev-only-earthsong-unsubscribe-secret-' + Math.random().toString(36);
  }
  
  return secret;
})();

export class TokenService {
  /**
   * Generate a secure unsubscribe token for an email address
   * Token format: {contactId}.{timestamp}.{hmac}
   */
  static generateUnsubscribeToken(contactId: number, email: string): string {
    const timestamp = Math.floor(Date.now() / 1000); // Unix timestamp
    const payload = `${contactId}.${email}.${timestamp}`;
    const hmac = createHmac('sha256', UNSUBSCRIBE_SECRET)
      .update(payload)
      .digest('hex');
    
    return `${contactId}.${timestamp}.${hmac}`;
  }

  /**
   * Verify and parse an unsubscribe token
   * Returns { contactId, email, isValid } or null if invalid
   */
  static verifyUnsubscribeToken(token: string, email: string): { contactId: number; isValid: boolean } | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const [contactIdStr, timestampStr, receivedHmac] = parts;
      const contactId = parseInt(contactIdStr);
      const timestamp = parseInt(timestampStr);

      if (isNaN(contactId) || isNaN(timestamp)) {
        return null;
      }

      // Check if token is not older than 30 days (to prevent old tokens from working forever)
      const maxAge = 30 * 24 * 60 * 60; // 30 days in seconds
      const currentTime = Math.floor(Date.now() / 1000);
      if (currentTime - timestamp > maxAge) {
        return { contactId, isValid: false };
      }

      // Verify HMAC
      const payload = `${contactId}.${email}.${timestamp}`;
      const expectedHmac = createHmac('sha256', UNSUBSCRIBE_SECRET)
        .update(payload)
        .digest('hex');

      // Use timing-safe comparison to prevent timing attacks
      const isValid = timingSafeEqual(
        Buffer.from(receivedHmac, 'hex'),
        Buffer.from(expectedHmac, 'hex')
      );

      return { contactId, isValid };
    } catch (error) {
      console.error('Error verifying unsubscribe token:', error);
      return null;
    }
  }

  /**
   * Generate unsubscribe URL for email campaigns
   */
  static generateUnsubscribeUrl(contactId: number, email: string, baseUrl?: string): string {
    const token = this.generateUnsubscribeToken(contactId, email);
    const domain = baseUrl || process.env.REPLIT_DEV_DOMAIN || 'localhost:5000';
    const protocol = domain.includes('localhost') ? 'http' : 'https';
    
    return `${protocol}://${domain}/unsubscribe?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
  }
}