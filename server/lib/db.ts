import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@shared/schema";
import { env } from "../config/env";

// Create the database connection
const sql = neon(env.DATABASE_URL);
export const db = drizzle(sql, { schema });

// Connection helper for testing
export async function testConnection() {
  try {
    await sql`SELECT 1`;
    console.log("✅ Database connection successful");
    return true;
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    return false;
  }
}