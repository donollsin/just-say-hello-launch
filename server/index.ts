// Load environment variables first, before any other imports
import "./load-env";

import { createServer } from "http";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { initializeApp } from "./server";
import { setupVite, serveStatic } from "./vite";

async function startServer() {
  try {
    // Initialize application
    const app = await initializeApp();
    
    // Create HTTP server
    // createServer expects a request listener; pass the express app function
    const server = createServer(app as unknown as (req: any, res: any) => void);

    // Setup Vite in development or serve static files in production
    if (env.NODE_ENV === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // Error handlers must be added AFTER Vite setup
    if (env.NODE_ENV === "production") {
      const { errorHandler, notFoundHandler } = await import("./middleware/error.js");
      app.use(notFoundHandler);
      app.use(errorHandler);
    } else {
      // Development error handler - simpler version to avoid conflicts with Vite
      app.use((err: any, _req: any, res: any, _next: any) => {
        const status = err.status || err.statusCode || 500;
        const message = err.message || "Internal Server Error";
        res.status(status).json({ message });
        throw err;
      });
    }

    // Start listening
    server.listen(env.PORT, "0.0.0.0", () => {
      logger.info(`🌿 EarthSong server running on port ${env.PORT}`);
    });

  } catch (error) {
    logger.error("Failed to start server", { error });
    process.exit(1);
  }
}

// Start the server
startServer();