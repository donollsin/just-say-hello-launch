import type { Request } from 'express';
import type { Session, SessionData } from 'express-session';

// Re-export shared types
export * from '../../shared/schema.js';

// Express-specific types
export interface AuthenticatedRequest extends Request {
  session: Session & SessionData & {
    userId?: number;
  };
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface HealthCheck {
  status: 'ok' | 'ready' | 'not ready';
  timestamp: string;
  uptime?: number;
  checks?: Record<string, boolean>;
}

// Error types
export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}