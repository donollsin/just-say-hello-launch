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
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3001', 'http://localhost:3000', 'http://localhost:5000'],
  
  // External APIs
  openaiApiKey: process.env.OPENAI_API_KEY,
  slackBotToken: process.env.SLACK_BOT_TOKEN,
  
  // Production Settings
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
};

// Validate required environment variables
export function validateConfig() {
  const required = ['DATABASE_URL'];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}