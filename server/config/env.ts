import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  STRIPE_SECRET_KEY: z.string().min(1, "STRIPE_SECRET_KEY is required").optional(),
  VITE_STRIPE_PUBLIC_KEY: z.string().optional(),
  SESSION_SECRET: z.string().default("development-secret"),
  PORT: z.string().transform(Number).default("5000"),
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
      STRIPE_SECRET_KEY: undefined,
      VITE_STRIPE_PUBLIC_KEY: undefined,
      SESSION_SECRET: "development-secret",
      PORT: 5000,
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