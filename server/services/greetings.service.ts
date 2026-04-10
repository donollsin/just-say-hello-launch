import { db } from "../lib/db";
import { prisma } from "../lib/prisma"; // Use Prisma for map queries to avoid Drizzle SQL alias issues
import { logger } from "../lib/logger";
import { geocodePlace } from "../lib/geocode";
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
      let latitude: string | null = (data as any).latitude != null ? String((data as any).latitude) : null;
      let longitude: string | null = (data as any).longitude != null ? String((data as any).longitude) : null;
      const locationName = (data as any).locationName != null ? String((data as any).locationName).trim() : null;
      const isLocationShared = !!(data as any).isLocationShared;

      // City-only: geocode location name to coordinates for the map when not provided
      if (isLocationShared && locationName && !latitude && !longitude) {
        let geo: { lat: number; lon: number } | null = null;
        const lower = locationName.toLowerCase();
        // "Victoria BC" etc. can resolve to Victoria, Australia—try Canadian form first
        const looksCanadian = /\b(bc|on|ab|mb|sk|qc|ns|nb|pe|nl|yt|nt|nu)\b/.test(lower) || lower.includes("canada");
        if (looksCanadian && locationName.length < 40) {
          geo = await geocodePlace(`${locationName}, Canada`);
        }
        if (!geo) geo = await geocodePlace(locationName);
        if (!geo && locationName.length < 30) {
          geo = await geocodePlace(`${locationName}, Canada`);
        }
        if (geo) {
          latitude = String(geo.lat);
          longitude = String(geo.lon);
        }
      }

      // Use Prisma for creation to match the current database schema (camelCase columns)
      const greeting = await prisma.plantGreeting.create({
        data: {
          userId: (data as any).userId ?? null,
          day: data.day,
          plantNumber: data.plantNumber,
          plantName: data.plantName ?? null,
          photoPath: (data as any).photoPath ?? null,
          reflection: data.reflection ?? null,
          latitude,
          longitude,
          locationName: locationName ?? (data as any).locationName ?? null,
          isLocationShared: isLocationShared,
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
      // Returns public greetings with coordinates for the world map, ordered by newest first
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
      // Shape response for world-map client: numeric coords, flat userName/userBio
      return results.map((g) => {
        const lat = g.latitude != null ? Number(g.latitude) : null;
        const lng = g.longitude != null ? Number(g.longitude) : null;
        // Skip any with invalid coordinates (defensive)
        if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)) {
          return null;
        }
        return {
          id: g.id,
          latitude: lat,
          longitude: lng,
          plantName: g.plantName ?? `Plant ${g.plantNumber}`,
          locationName: g.locationName ?? null,
          day: g.day,
          reflection: g.reflection ?? null,
          userName: (g.creatorDisplayName?.trim() || g.user?.name) ?? "A plant friend",
          userBio: g.user?.bio ?? null,
          userId: g.userId ?? null,
          createdAt: g.createdAt.toISOString(),
        };
      }).filter((x) => x != null);
    } catch (error) {
      logger.error("Failed to fetch map data", { error });
      throw new Error("Failed to fetch map data");
    }
  }
}

export const greetingsService = new GreetingsService();