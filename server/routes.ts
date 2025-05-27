import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // This app uses local storage for persistence, so no backend routes needed
  // All data is stored in the browser's localStorage
  
  // Future enhancement could add:
  // - Photo storage endpoints
  // - Sharing functionality
  // - Push notification services
  
  const httpServer = createServer(app);
  return httpServer;
}
