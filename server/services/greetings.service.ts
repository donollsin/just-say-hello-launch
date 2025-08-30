import { db } from "../lib/db";
import { logger } from "../lib/logger";
import { plantGreetings } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { InsertPlantGreeting, PlantGreeting } from "@shared/schema";

export class GreetingsService {
  async getAllGreetings(): Promise<PlantGreeting[]> {
    try {
      return await db.query.plantGreetings.findMany({
        orderBy: (greetings, { desc }) => [desc(greetings.createdAt)]
      });
    } catch (error) {
      logger.error("Failed to fetch all greetings", { error });
      throw new Error("Failed to fetch greetings");
    }
  }

  async getGreetingsByDay(day: number): Promise<PlantGreeting[]> {
    try {
      return await db.query.plantGreetings.findMany({
        where: (greetings, { eq }) => eq(greetings.day, day),
        orderBy: (greetings, { desc }) => [desc(greetings.createdAt)]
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

  async getMapData(): Promise<any[]> {
    try {
      // This joins plant greetings with user data for the map
      return await db.query.plantGreetings.findMany({
        where: (greetings, { and, isNotNull }) => and(
          isNotNull(greetings.latitude),
          isNotNull(greetings.longitude)
        ),
        with: {
          user: {
            columns: {
              name: true,
              bio: true,
              id: true
            }
          }
        },
        orderBy: (greetings, { desc }) => [desc(greetings.createdAt)]
      });
    } catch (error) {
      logger.error("Failed to fetch map data", { error });
      throw new Error("Failed to fetch map data");
    }
  }
}

export const greetingsService = new GreetingsService();