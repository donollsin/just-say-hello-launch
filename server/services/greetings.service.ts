import { db } from "../lib/db";
import { logger } from "../lib/logger";
import { plantGreetings, users } from "@shared/schema";
import { eq, and, isNotNull, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";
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
      // Use raw SQL to avoid Drizzle relations issues
      const result = await db.execute(sql`
        SELECT 
          pg.id, pg.day, pg.plant_number, pg.plant_name, 
          pg.photo_path, pg.reflection, pg.latitude, pg.longitude, 
          pg.location_name, pg.user_id, pg.created_at,
          u.name as user_name, u.bio as user_bio
        FROM plant_greetings pg
        LEFT JOIN users u ON pg.user_id = u.id
        WHERE pg.latitude IS NOT NULL AND pg.longitude IS NOT NULL
        ORDER BY pg.created_at DESC
      `);
      
      return result.rows;
    } catch (error) {
      logger.error("Failed to fetch map data", { error });
      throw new Error("Failed to fetch map data");
    }
  }
}

export const greetingsService = new GreetingsService();