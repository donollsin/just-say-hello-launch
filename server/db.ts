import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

// Make database connection optional for local development
let pool: any = null;
let db: any = null;

if (!process.env.DATABASE_URL) {
  console.log("ℹ️ No DATABASE_URL provided, running in offline mode");
} else {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    db = drizzle({ client: pool, schema });
    console.log("✅ Database connection initialized");
  } catch (error) {
    console.warn("⚠️ Database connection failed, running in offline mode:", error);
  }
}

export { pool, db };