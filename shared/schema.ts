import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const plantGreetings = pgTable("plant_greetings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id), // Add user reference
  day: integer("day").notNull(),
  plantNumber: integer("plant_number").notNull(),
  photoPath: text("photo_path"),
  reflection: text("reflection"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  locationName: text("location_name"),
  isLocationShared: boolean("is_location_shared").default(false),
  isPublic: boolean("is_public").default(true), // All reflections appear on map
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Comments table for member-only commenting
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  greetingId: integer("greeting_id").references(() => plantGreetings.id),
  userId: integer("user_id").references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// EarthSong Circles - Member-only one-on-one connections
export const earthSongCircles = pgTable("earthsong_circles", {
  id: serial("id").primaryKey(),
  hostId: integer("host_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  availableSlots: jsonb("available_slots").notNull(), // Array of {date, time, duration} objects
  isActive: boolean("is_active").default(true),
  maxParticipants: integer("max_participants").default(1), // One-on-one = 1
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Bookings for EarthSong Circles
export const circleBookings = pgTable("circle_bookings", {
  id: serial("id").primaryKey(),
  circleId: integer("circle_id").references(() => earthSongCircles.id).notNull(),
  participantId: integer("participant_id").references(() => users.id).notNull(),
  selectedSlot: jsonb("selected_slot").notNull(), // The specific slot they booked
  status: varchar("status", { length: 20 }).default("confirmed"), // confirmed, cancelled
  contactInfo: text("contact_info"), // How they'll connect (email, zoom link, etc.)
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

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for membership system
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  bio: text("bio"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: varchar("subscription_status", { length: 50 }).default("inactive"),
  subscriptionPlan: varchar("subscription_plan", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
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

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertEarthSongCircleSchema = createInsertSchema(earthSongCircles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCircleBookingSchema = createInsertSchema(circleBookings).omit({
  id: true,
  createdAt: true,
});

export const registerUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  bio: z.string().optional(),
});

export const loginUserSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export type InsertPlantGreeting = z.infer<typeof insertPlantGreetingSchema>;
export type PlantGreeting = typeof plantGreetings.$inferSelect;
export type InsertChallengeProgress = z.infer<typeof insertChallengeProgressSchema>;
export type ChallengeProgress = typeof challengeProgress.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type RegisterUser = z.infer<typeof registerUserSchema>;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertEarthSongCircle = z.infer<typeof insertEarthSongCircleSchema>;
export type EarthSongCircle = typeof earthSongCircles.$inferSelect;
export type InsertCircleBooking = z.infer<typeof insertCircleBookingSchema>;
export type CircleBooking = typeof circleBookings.$inferSelect;
