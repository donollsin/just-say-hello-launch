# EarthSong Security Implementation

## Overview

This document outlines the comprehensive security measures implemented to protect against bots, malicious attacks, and secure financial transactions in the EarthSong plant communication platform.

## Security Features Implemented

### 1. Bot Protection & Automated Attack Prevention

#### Rate Limiting
- **General API**: 100 requests per 15 minutes per IP
- **Authentication endpoints**: 10 requests per 15 minutes per IP  
- **Payment endpoints**: 5 requests per hour per IP
- **Speed limiting**: Progressive delays after 50 requests (100ms per request, max 5s delay)

#### Brute Force Protection
- **Authentication**: 5 failed attempts → 5-60 minute lockout
- **Payment attempts**: 3 failed attempts → 10 minutes to 2 hours lockout
- Uses Redis store when available, falls back to memory

#### Bot Detection
- User-Agent analysis for suspicious patterns (scrapy, crawl, spider, bot, wget, curl, etc.)
- Missing browser headers detection (Referer, Accept, Accept-Language)
- Honeypot field protection (forms with hidden 'honeypot' fields)
- Automated requests without proper JSON headers blocked

#### Anomaly Detection
- IP-based request tracking (>1000 requests/hour flagged)
- Automatic cleanup of tracking data
- Real-time suspicious activity logging

### 2. Authentication Security

#### Password Security
- **Minimum requirements**: 8-128 characters
- **Complexity**: Uppercase, lowercase, number, special character (@$!%*?&)
- **Common password checking**: Blocks 'password', '123456', 'qwerty', etc.
- **Secure hashing**: bcrypt with 12 salt rounds (higher than default)
- **Timing attack prevention**: Always runs bcrypt on failed login attempts

#### Session Security
- **Secure cookies**: HttpOnly, Secure (in production), SameSite=strict
- **Session rotation**: Rolling sessions reset expiration on activity
- **PostgreSQL session store**: Persistent, secure session storage
- **Auto-generated secrets**: 64-byte random session secrets if not provided

### 3. Financial Transaction Security

#### Payment Protection
- **HTTPS enforcement**: Required for all financial transactions in production
- **Origin validation**: Checks request origin against allowed domains
- **Stripe integration**: Latest API version with secure practices
- **Rate limiting**: Aggressive limits on payment endpoints
- **Brute force protection**: Specific protection for payment attempts

#### Input Validation
- **Amount validation**: $1-$10,000 range limits
- **Email normalization**: Automatic email cleaning and validation
- **SQL injection prevention**: Parameterized queries via Drizzle ORM
- **XSS prevention**: Input sanitization and output encoding

### 4. Infrastructure Security

#### HTTP Security Headers (via Helmet)
- **Content Security Policy**: Restricts resource loading
- **X-Frame-Options**: Prevents clickjacking
- **X-Content-Type-Options**: Prevents MIME sniffing
- **Referrer-Policy**: Controls referrer information
- **Permissions-Policy**: Restricts browser features

#### Request Security
- **Body size limits**: 10MB max for JSON/form data
- **Proxy trust**: Properly configured for Replit infrastructure
- **Error handling**: Secure error messages without sensitive data exposure

### 5. Validation & Sanitization

#### User Input Validation
- **Registration**: Name format, email validation, password strength
- **Plant greetings**: Day/plant number ranges, content length limits
- **Comments**: Content length and format validation
- **Locations**: Length limits and sanitization

#### Database Security
- **Schema validation**: Zod schemas for all database operations
- **Parameterized queries**: Prevents SQL injection via Drizzle ORM
- **Type safety**: TypeScript ensures data integrity

## Security Monitoring

### Logging & Alerts
- **Failed authentication attempts**: Logged with IP addresses
- **Suspicious bot activity**: User-Agent and behavior logging
- **Payment anomalies**: Failed payment attempts tracked
- **Rate limit violations**: IP-based violation tracking

### Error Handling
- **Generic error messages**: No sensitive information leaked
- **Validation feedback**: Clear user guidance without security details
- **Graceful degradation**: Fallbacks for security feature failures

## Environment Requirements

### Required Environment Variables
```
SESSION_SECRET=<64-character-random-string>
STRIPE_SECRET_KEY=<stripe-secret-key>
VITE_STRIPE_PUBLIC_KEY=<stripe-public-key>
DATABASE_URL=<postgresql-connection-string>
```

### Optional Environment Variables
```
REDIS_URL=<redis-connection-string>  # For enhanced rate limiting
ALLOWED_ORIGIN=<your-domain>         # For payment origin validation
```

## Security Best Practices Implemented

1. **Defense in Depth**: Multiple layers of protection
2. **Fail Secure**: Security features fail to deny access
3. **Least Privilege**: Minimal required permissions
4. **Security by Design**: Built-in from the start
5. **Regular Updates**: Latest security package versions
6. **Monitoring**: Comprehensive logging and alerting

## Attack Vectors Addressed

### 1. Automated Attacks
- ✅ Bot scraping and crawling
- ✅ Brute force password attacks
- ✅ Rate limiting bypass attempts
- ✅ Distributed denial of service (DDoS)

### 2. Authentication Attacks
- ✅ Weak password exploitation
- ✅ Session hijacking
- ✅ Timing attacks
- ✅ Credential stuffing

### 3. Financial Attacks
- ✅ Payment fraud attempts
- ✅ Card testing attacks
- ✅ Transaction manipulation
- ✅ Unauthorized payment access

### 4. Injection Attacks
- ✅ SQL injection
- ✅ Cross-site scripting (XSS)
- ✅ Command injection
- ✅ NoSQL injection

### 5. Infrastructure Attacks
- ✅ Clickjacking
- ✅ MIME sniffing
- ✅ Protocol downgrade
- ✅ Cross-origin attacks

## Testing Recommendations

### Manual Testing
1. Try multiple failed login attempts (should be blocked after 5)
2. Attempt rapid API requests (should be rate limited)
3. Test with suspicious User-Agent strings (should be blocked)
4. Verify HTTPS redirect on payment pages
5. Test form validation with invalid inputs

### Automated Testing
1. Use security scanning tools (OWASP ZAP, Burp Suite)
2. Load testing with realistic traffic patterns
3. Penetration testing of authentication flows
4. Payment security testing with Stripe test cards

## Maintenance

### Regular Updates
- Security package updates monthly
- Review rate limiting thresholds quarterly
- Audit logs for attack patterns monthly
- Update password policies as needed

### Monitoring
- Check rate limiting effectiveness
- Monitor brute force attack patterns
- Review payment security logs
- Analyze bot detection accuracy

## Implementation Status

✅ **Complete**: All security features implemented and active
✅ **Tested**: Basic functionality verified
✅ **Monitored**: Logging and alerting in place
✅ **Documented**: Comprehensive documentation provided

The EarthSong platform now has enterprise-grade security protection against automated attacks, bot access, and financial fraud while maintaining a smooth user experience for legitimate users.