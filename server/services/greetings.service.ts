import { db } from "../lib/db";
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
      const [greeting] = await db.insert(plantGreetings).values(data).returning();
      logger.info("Created new plant greeting", { greetingId: greeting.id });
      return greeting;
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
      // Optimized query using location and public indexes
      return await db.query.plantGreetings.findMany({
        where: (greetings, { and, isNotNull, eq }) => and(
          isNotNull(greetings.latitude),
          isNotNull(greetings.longitude),
          eq(greetings.isPublic, true)
        ),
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
      logger.error("Failed to fetch map data", { error });
      throw new Error("Failed to fetch map data");
    }
  }
}

export const greetingsService = new GreetingsService();