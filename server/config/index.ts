export const config = {
  // Server Configuration
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database Configuration
  databaseUrl: process.env.DATABASE_URL,
  
  // Session Configuration
  sessionSecret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  sessionTtl: 7 * 24 * 60 * 60 * 1000, // 1 week
  
  // CORS Configuration
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:5000'],
  
  // Stripe Configuration
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY,
    publicKey: process.env.VITE_STRIPE_PUBLIC_KEY,
    priceIds: {
      monthly: process.env.STRIPE_PRICE_ID_MONTHLY,
      yearly: process.env.STRIPE_PRICE_ID_YEARLY,
    },
  },
  
  // External APIs
  openaiApiKey: process.env.OPENAI_API_KEY,
  slackBotToken: process.env.SLACK_BOT_TOKEN,
  
  // Production Settings
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
};

// Validate required environment variables
export function validateConfig() {
  const required = [
    'DATABASE_URL',
    'STRIPE_SECRET_KEY',
    'VITE_STRIPE_PUBLIC_KEY',
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}