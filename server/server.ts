import express, { type Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { logger } from "./lib/logger";
import { env } from "./config/env";
import { testConnection } from "./lib/db";
import { getSessionMiddleware } from "./auth";
import { healthzHandler, readyzHandler } from "./routes/health";
import apiRoutes from "./routes/index";
import { registerLaunchRoutes } from "./launch-routes";
export { errorHandler, notFoundHandler } from "./middleware/error";

export function createApp(): express.Application {
  const app = express();

  // So secure cookies and req.protocol match the client when behind a reverse proxy (Replit, etc.)
  if (env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
  }

  // Security middleware - Helmet for security headers
  app.use(helmet({
    contentSecurityPolicy: env.NODE_ENV === 'production' ? {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https:"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https:"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https:", "wss:", "ws:"],
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'", "https:", "blob:"],
        frameSrc: ["'self'", "https:"],
      },
    } : false, // Disable CSP in development to avoid Vite conflicts
    crossOriginEmbedderPolicy: false,
    hsts: env.NODE_ENV === 'production',
  }));

  // CORS configuration
  app.use(cors({
    origin: env.NODE_ENV === 'production' 
      ? (process.env.CORS_ORIGIN?.split(",") || process.env.CORS_ORIGINS?.split(",") || false)
      : (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
          // Development: allow localhost and Replit origins
          if (!origin) return callback(null, true);
          if (origin?.includes('localhost') || origin?.includes('replit') || origin?.includes('127.0.0.1')) {
            return callback(null, true);
          }
          return callback(null, true);
        },
    credentials: true,
    optionsSuccessStatus: 200,
  }));

  // Body parsing middleware
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false }));

  // Request logging with Morgan
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  // Session middleware
  app.use(getSessionMiddleware());

  // Health check endpoints
  app.get('/healthz', healthzHandler);
  app.get('/readyz', readyzHandler);

  // API routes
  app.use('/api', apiRoutes);

  // Launch API routes (greetings, map, contacts, comments)
  registerLaunchRoutes(app);

  return app;
}

export async function initializeApp(): Promise<express.Application> {
  // Test database connection
  const dbConnected = await testConnection();
  if (!dbConnected) {
    logger.error("Failed to connect to database");
    process.exit(1);
  }

  logger.info("Application initialized successfully");
  return createApp();
}