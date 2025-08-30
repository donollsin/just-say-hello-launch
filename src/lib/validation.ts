import { z } from 'zod';

// Common validation schemas
export const idSchema = z.coerce.number().int().positive();
export const emailSchema = z.string().email();
export const passwordSchema = z.string().min(8);

// Request validation utility
export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const message = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
      throw new Error(`Validation failed: ${message}`);
    }
    throw error;
  }
}

// Common response utilities
export function successResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    ...(message && { message }),
  };
}

export function errorResponse(message: string, details?: any) {
  return {
    success: false,
    error: message,
    ...(details && { details }),
  };
}