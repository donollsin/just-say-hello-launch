import express, { type Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import { logger } from "./lib/logger";
import { env } from "./config/env";
import { testConnection } from "./lib/db";
import { getSessionMiddleware } from "./auth";
import { healthzHandler, readyzHandler } from "./routes/health";
import { requestLogger } from "./middleware/errorHandler";
import apiRoutes from "./routes/index";

export function createApp(): express.Application {
  const app = express();

  // Basic middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Request timing and logging middleware
  app.use((req, res, next) => {
    const start = Date.now();
    const path = req.path;
    let capturedJsonResponse: Record<string, any> | undefined = undefined;

    const originalResJson = res.json;
    res.json = function (bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };

    res.on("finish", () => {
      const duration = Date.now() - start;
      if (path.startsWith("/api")) {
        let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
        if (capturedJsonResponse) {
          logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
        }

        if (logLine.length > 80) {
          logLine = logLine.slice(0, 79) + "…";
        }

        console.log(logLine);
      }
    });

    next();
  });

  // Security middleware (disabled in development to avoid Vite conflicts)
  if (env.NODE_ENV === 'production') {
    app.use(helmet({
      contentSecurityPolicy: {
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
      },
      crossOriginEmbedderPolicy: false,
    }));
  }
  
  // CORS middleware
  app.use(cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) return callback(null, true);
      
      // In development, allow localhost and Replit origins
      if (env.NODE_ENV === 'development') {
        if (origin?.includes('localhost') || origin?.includes('replit') || origin?.includes('127.0.0.1')) {
          return callback(null, true);
        }
      }
      
      // You can add specific origins here for production
      return callback(null, true); // For now, allow all origins
    },
    credentials: true,
    optionsSuccessStatus: 200,
  }));
  
  // Request logging
  app.use(requestLogger);
  
  // Setup session middleware
  app.use(getSessionMiddleware());
  
  // Health check endpoints
  app.get('/healthz', healthzHandler);
  app.get('/readyz', readyzHandler);

  // API routes
  app.use('/api', apiRoutes);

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