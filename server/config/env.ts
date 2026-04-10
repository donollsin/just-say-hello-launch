import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  SESSION_SECRET: z.string().default("development-secret"),
  PORT: z.string().transform(Number).default("3001"),
  EMAIL_FROM: z.string().default("hello@donollsin.com"),
  EMAIL_REPLY_TO: z.string().default("don@donollsin.com"),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.warn("⚠️ Environment validation warnings:", error);
    // Return defaults for development
      return {
        NODE_ENV: "development" as const,
        DATABASE_URL: process.env.DATABASE_URL || "",
        SESSION_SECRET: "development-secret",
        PORT: 3001,
        EMAIL_FROM: process.env.EMAIL_FROM || "hello@donollsin.com",
        EMAIL_REPLY_TO: process.env.EMAIL_REPLY_TO || "don@donollsin.com",
      };
  }
}

// Export a function that validates env when called, not at import time
let _env: Env | null = null;
export function getEnv(): Env {
  if (!_env) {
    _env = validateEnv();
  }
  return _env;
}

// For backward compatibility, export env as a getter
export const env = new Proxy({} as Env, {
  get(target, prop) {
    return getEnv()[prop as keyof Env];
  }
});