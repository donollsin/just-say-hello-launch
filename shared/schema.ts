import { pgTable, text, serial, integer, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const plantGreetings = pgTable("plant_greetings", {
  id: serial("id").primaryKey(),
  day: integer("day").notNull(),
  plantNumber: integer("plant_number").notNull(),
  photoPath: text("photo_path"),
  reflection: text("reflection"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  locationName: text("location_name"),
  isLocationShared: boolean("is_location_shared").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const challengeProgress = pgTable("challenge_progress", {
  id: serial("id").primaryKey(),
  currentDay: integer("current_day").notNull().default(1),
  plantsGreeted: integer("plants_greeted").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  remindersEnabled: boolean("reminders_enabled").notNull().default(true),
  soundsEnabled: boolean("sounds_enabled").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPlantGreetingSchema = createInsertSchema(plantGreetings).omit({
  id: true,
  createdAt: true,
});

export const insertChallengeProgressSchema = createInsertSchema(challengeProgress).omit({
  id: true,
  updatedAt: true,
});

export type InsertPlantGreeting = z.infer<typeof insertPlantGreetingSchema>;
export type PlantGreeting = typeof plantGreetings.$inferSelect;
export type InsertChallengeProgress = z.infer<typeof insertChallengeProgressSchema>;
export type ChallengeProgress = typeof challengeProgress.$inferSelect;
