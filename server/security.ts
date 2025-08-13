import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import slowDown from 'express-slow-down';
import ExpressBrute from 'express-brute';
import RedisStore from 'express-brute-redis';
import Redis from 'ioredis';
import { body, validationResult, param } from 'express-validator';
import type { Express, Request, Response, NextFunction } from 'express';

// Type declarations for missing types
declare module 'express-serve-static-core' {
  interface Request {
    brute?: {
      msUntilNext?: number;
      reset?: (callback: () => void) => void;
    };
  }
}

// Redis client for rate limiting (fallback to memory if no Redis)
let redis: Redis | null = null;
try {
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL);
  }
} catch (error) {
  console.warn('Redis not available, using memory store for rate limiting');
}

// Brute force protection store
const store = redis 
  ? new RedisStore({
      client: redis,
      prefix: 'bf:',
    })
  : undefined;

// Brute force protection for authentication endpoints
export const authBruteForce = new ExpressBrute(store, {
  freeRetries: 5, // Allow 5 attempts
  minWait: 5 * 60 * 1000, // 5 minutes
  maxWait: 60 * 60 * 1000, // 1 hour
  lifetime: 60 * 60, // 1 hour lifetime
  failCallback: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Too many failed attempts. Please try again later.',
      retryAfter: Math.round(req.brute?.msUntilNext ?? 300000 / 1000)
    });
  }
});

// Brute force protection for payment endpoints
export const paymentBruteForce = new ExpressBrute(store, {
  freeRetries: 3, // Allow 3 payment attempts
  minWait: 10 * 60 * 1000, // 10 minutes
  maxWait: 2 * 60 * 60 * 1000, // 2 hours
  lifetime: 24 * 60 * 60, // 24 hours
  failCallback: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Too many payment attempts. Please contact support.',
      retryAfter: Math.round(req.brute?.msUntilNext ?? 600000 / 1000)
    });
  }
});

// General API rate limiting
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: 15 * 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for static assets
    return req.path.startsWith('/assets/') || req.path.startsWith('/public/');
  }
});

// Strict rate limiting for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 auth requests per windowMs
  message: {
    error: 'Too many authentication attempts, please try again later.',
    retryAfter: 15 * 60
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Payment endpoint rate limiting
export const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 payment requests per hour
  message: {
    error: 'Too many payment attempts, please try again later.',
    retryAfter: 60 * 60
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Slow down repeated requests
export const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15 minutes
  delayAfter: 50, // Allow 50 requests per 15 minutes at full speed
  delayMs: (hits) => hits * 100, // Add 100ms delay for each request after delayAfter
  maxDelayMs: 5000, // Maximum delay of 5 seconds
});

// Input validation schemas
export const validateRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name must be 2-50 characters and contain only letters, spaces, hyphens, and apostrophes'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .isLength({ max: 100 })
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must be 8-128 characters with uppercase, lowercase, number, and special character'),
];

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 1, max: 128 })
    .withMessage('Password is required'),
];

export const validateGreeting = [
  body('day')
    .isInt({ min: 1, max: 5 })
    .withMessage('Day must be between 1 and 5'),
  body('plantNumber')
    .isInt({ min: 1, max: 10 })
    .withMessage('Plant number must be between 1 and 10'),
  body('reflection')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Reflection must be 1-2000 characters'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Location must be less than 200 characters'),
];

export const validateComment = [
  body('greetingId')
    .isInt({ min: 1 })
    .withMessage('Valid greeting ID is required'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be 1-1000 characters'),
];

export const validatePaymentAmount = [
  body('amount')
    .isFloat({ min: 1, max: 10000 })
    .withMessage('Amount must be between $1 and $10,000'),
];

// Validation error handler
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Bot detection middleware
export const botDetection = (req: Request, res: Response, next: NextFunction) => {
  const userAgent = req.get('User-Agent') || '';
  const suspiciousBots = [
    'scrapy',
    'crawl',
    'spider',
    'bot',
    'wget',
    'curl',
    'python-requests',
    'postman',
    'insomnia'
  ];
  
  // Check for suspicious user agents
  const isSuspiciousBot = suspiciousBots.some(bot => 
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );
  
  // Check for missing common headers
  const hasReferer = req.get('Referer');
  const hasAccept = req.get('Accept');
  const hasAcceptLanguage = req.get('Accept-Language');
  
  // Allow legitimate API calls from known clients
  const isLegitimateAPI = req.path.startsWith('/api/') && 
    (req.get('Content-Type')?.includes('application/json') || 
     req.get('Accept')?.includes('application/json'));
  
  if (isSuspiciousBot && !isLegitimateAPI) {
    console.warn(`Suspicious bot detected: ${userAgent} from IP: ${req.ip}`);
    return res.status(403).json({
      error: 'Access denied. Automated requests are not allowed.'
    });
  }
  
  // Check for honeypot fields (if present in forms)
  if (req.body && req.body.honeypot) {
    console.warn(`Honeypot triggered from IP: ${req.ip}`);
    return res.status(403).json({
      error: 'Access denied.'
    });
  }
  
  next();
};

// Security headers and general protection
export const setupSecurity = (app: Express) => {
  // Helmet for security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https://api.stripe.com"],
        frameSrc: ["'self'", "https://js.stripe.com", "https://hooks.stripe.com"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false, // Disable for Stripe integration
  }));

  // Apply general rate limiting to all requests
  app.use(apiLimiter);
  
  // Apply speed limiting
  app.use(speedLimiter);
  
  // Bot detection on all routes
  app.use(botDetection);
  
  console.log('Security middleware configured successfully');
};

// IP-based request tracking for anomaly detection
const requestTracking = new Map<string, { count: number, lastRequest: number, suspicious: boolean }>();

export const anomalyDetection = (req: Request, res: Response, next: NextFunction) => {
  const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
  const now = Date.now();
  
  const tracking = requestTracking.get(clientIP) || { count: 0, lastRequest: 0, suspicious: false };
  
  // Reset counter every hour
  if (now - tracking.lastRequest > 60 * 60 * 1000) {
    tracking.count = 0;
    tracking.suspicious = false;
  }
  
  tracking.count++;
  tracking.lastRequest = now;
  
  // Flag as suspicious if more than 1000 requests per hour from single IP
  if (tracking.count > 1000) {
    tracking.suspicious = true;
    console.warn(`Suspicious activity detected from IP: ${clientIP} (${tracking.count} requests)`);
    
    return res.status(429).json({
      error: 'Unusual activity detected. Please contact support if you believe this is an error.',
      clientIP: clientIP.substring(0, 8) + '...' // Partial IP for debugging
    });
  }
  
  requestTracking.set(clientIP, tracking);
  
  // Clean up old entries every 1000 requests
  if (requestTracking.size > 1000) {
    const oldEntries = Array.from(requestTracking.entries())
      .filter(([_, data]) => now - data.lastRequest > 2 * 60 * 60 * 1000);
    oldEntries.forEach(([ip]) => requestTracking.delete(ip));
  }
  
  next();
};

// Financial transaction security
export const financialSecurity = (req: Request, res: Response, next: NextFunction) => {
  // Ensure HTTPS for financial transactions in production
  if (process.env.NODE_ENV === 'production' && !req.secure && req.get('X-Forwarded-Proto') !== 'https') {
    return res.status(403).json({
      error: 'HTTPS required for financial transactions'
    });
  }
  
  // Validate request origin for payment endpoints
  const allowedOrigins = [
    process.env.ALLOWED_ORIGIN,
    'https://js.stripe.com',
    'https://checkout.stripe.com'
  ].filter(Boolean);
  
  const origin = req.get('Origin');
  if (origin && !allowedOrigins.includes(origin)) {
    console.warn(`Unauthorized payment origin: ${origin} from IP: ${req.ip}`);
    return res.status(403).json({
      error: 'Unauthorized payment origin'
    });
  }
  
  next();
};