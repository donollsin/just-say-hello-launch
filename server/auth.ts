import session from 'express-session';
import type { RequestHandler } from 'express';
import connectPg from 'connect-pg-simple';
import MemoryStore from 'memorystore';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { storage } from './storage';
import type { Request, Response, NextFunction } from 'express';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
    isCreator?: boolean;
    creatorEmail?: string;
  }
}

const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week

/** One store + one middleware for the whole process (avoids split memory stores). */
let sessionStore: session.Store | undefined;
let sessionMiddleware: RequestHandler | undefined;

function getSessionStore(): session.Store {
  if (sessionStore) return sessionStore;

  const dbUrl = process.env.DATABASE_URL?.trim();
  if (dbUrl) {
    // Postgres-backed sessions: required for multi-worker hosts (e.g. Replit) so
    // login and /api/users/me hit the same session row.
    const pool = new pg.Pool({ connectionString: dbUrl });
    const PgSession = connectPg(session);
    sessionStore = new PgSession({
      pool,
      tableName: 'sessions',
      createTableIfMissing: false, // prisma migration owns this table
    });
  } else {
    const MemoryStoreSession = MemoryStore(session);
    sessionStore = new MemoryStoreSession({
      checkPeriod: sessionTtl,
    });
  }
  return sessionStore;
}

export function getSessionMiddleware(): RequestHandler {
  if (!sessionMiddleware) {
    sessionMiddleware = session({
      secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
      store: getSessionStore(),
      proxy: process.env.NODE_ENV === 'production',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' ? 'auto' : false,
        maxAge: sessionTtl,
        sameSite: 'lax',
      },
    });
  }
  return sessionMiddleware;
}

export async function authenticateUser(email: string, password: string) {
  const user = await storage.getUserByEmail(email);
  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  return isValid ? user : null;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

export function requireActiveMembership(req: Request, res: Response, next: NextFunction) {
  // For now, just require auth - can add subscription status check later
  return requireAuth(req, res, next);
}
