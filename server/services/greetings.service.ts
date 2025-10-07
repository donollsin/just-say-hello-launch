import { db } from "../lib/db";
import { prisma } from "../lib/prisma"; // Use Prisma for map queries to avoid Drizzle SQL alias issues
import { logger } from "../lib/logger";
import { plantGreetings, users } from "@shared/schema";
import { eq, and, isNotNull, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";
import type { InsertPlantGreeting, PlantGreeting } from "@shared/schema";

export class GreetingsService {
  async getAllGreetings(): Promise<PlantGreeting[]> {
    try {
      // Use index on created_at for optimal performance
      return await db.query.plantGreetings.findMany({
        orderBy: (greetings, { desc }) => [desc(greetings.createdAt)],
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              bio: true
            }
          }
        }
      });
    } catch (error) {
      logger.error("Failed to fetch all greetings", { error });
      throw new Error("Failed to fetch greetings");
    }
  }

  async getGreetingsByDay(day: number): Promise<PlantGreeting[]> {
    try {
      // Optimized query using indexed columns
      return await db.query.plantGreetings.findMany({
        where: (greetings, { eq }) => eq(greetings.day, day),
        orderBy: (greetings, { desc }) => [desc(greetings.createdAt)],
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              bio: true
            }
          },
          comments: {
            orderBy: (comments, { asc }) => [asc(comments.createdAt)],
            with: {
              user: {
                columns: {
                  id: true,
                  name: true
                }
              }
            }
          }
        }
      });
    } catch (error) {
      logger.error("Failed to fetch greetings by day", { day, error });
      throw new Error("Failed to fetch greetings");
    }
  }

  async createGreeting(data: InsertPlantGreeting): Promise<PlantGreeting> {
    try {
      // Use Prisma for creation to match the current database schema (camelCase columns)
      const greeting = await prisma.plantGreeting.create({
        data: {
          userId: (data as any).userId ?? null,
          day: data.day,
          plantNumber: data.plantNumber,
          plantName: data.plantName ?? null,
          photoPath: (data as any).photoPath ?? null,
          reflection: data.reflection ?? null,
          // Prisma Decimal accepts string or number; normalize to string if provided
          latitude: (data as any).latitude != null ? String((data as any).latitude) : null,
          longitude: (data as any).longitude != null ? String((data as any).longitude) : null,
          locationName: (data as any).locationName ?? null,
          isLocationShared: (data as any).isLocationShared ?? true,
          isPublic: (data as any).isPublic ?? true,
        },
      });
      logger.info("Created new plant greeting", { greetingId: greeting.id });
      return greeting as unknown as PlantGreeting;
    } catch (error) {
      logger.error("Failed to create greeting", { data, error });
      throw new Error("Failed to create greeting");
    }
  }

  async deleteGreeting(id: number): Promise<void> {
    try {
      await db.delete(plantGreetings).where(eq(plantGreetings.id, id));
      logger.info("Deleted plant greeting", { greetingId: id });
    } catch (error) {
      logger.error("Failed to delete greeting", { id, error });
      throw new Error("Failed to delete greeting");
    }
  }

  async getUserGreetings(userId: number): Promise<PlantGreeting[]> {
    try {
      // Optimized query using user_id index
      return await db.query.plantGreetings.findMany({
        where: (greetings, { eq }) => eq(greetings.userId, userId),
        orderBy: (greetings, { desc }) => [desc(greetings.createdAt)],
        with: {
          comments: {
            orderBy: (comments, { asc }) => [asc(comments.createdAt)],
            with: {
              user: {
                columns: {
                  id: true,
                  name: true
                }
              }
            }
          }
        }
      });
    } catch (error) {
      logger.error("Failed to fetch user greetings", { userId, error });
      throw new Error("Failed to fetch user greetings");
    }
  }

  async getMapData(): Promise<any[]> {
    try {
      // Re-implemented with Prisma to ensure correct column mapping and avoid alias-related SQL issues
      // NOTE: This returns public greetings that have coordinates, ordered by newest first
      const results = await prisma.plantGreeting.findMany({
        where: {
          isLocationShared: true,
          latitude: { not: null },
          longitude: { not: null },
        },
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              bio: true,
            },
          },
        },
      });
      // Normalize Decimal fields for JSON serialization
      return results.map((g) => ({
        ...g,
        latitude: g.latitude ? Number(g.latitude) : null,
        longitude: g.longitude ? Number(g.longitude) : null,
      }));
    } catch (error) {
      logger.error("Failed to fetch map data", { error });
      throw new Error("Failed to fetch map data");
    }
  }
}

export const greetingsService = new GreetingsService();