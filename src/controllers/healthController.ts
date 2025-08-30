import type { Request, Response } from 'express';
import { storage } from '../../server/storage.js';

export class HealthController {
  static async liveness(req: Request, res: Response) {
    // Basic liveness check - server is running
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  }

  static async readiness(req: Request, res: Response) {
    try {
      // Readiness check - verify critical dependencies
      const checks = {
        database: false,
        timestamp: new Date().toISOString(),
      };
      
      // Test database connection
      try {
        await storage.getAllPlantGreetings();
        checks.database = true;
      } catch (error) {
        console.error('Database health check failed:', error);
      }
      
      const isReady = checks.database;
      
      res.status(isReady ? 200 : 503).json({
        status: isReady ? 'ready' : 'not ready',
        checks,
      });
    } catch (error) {
      res.status(503).json({
        status: 'not ready',
        error: 'Health check failed',
        timestamp: new Date().toISOString(),
      });
    }
  }
}