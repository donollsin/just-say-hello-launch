import { 
  PlantGreeting, 
  ChallengeProgress, 
  InsertPlantGreeting, 
  InsertChallengeProgress, 
  User, 
  InsertUser, 
  Comment, 
  InsertComment,
  EarthSongCircle,
  InsertEarthSongCircle,
  CircleBooking,
  InsertCircleBooking
} from "@shared/schema";
import { db } from "./db";
import { plantGreetings, challengeProgress, users, comments, earthSongCircles, circleBookings } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Plant Greetings
  getPlantGreeting(id: number): Promise<PlantGreeting | undefined>;
  createPlantGreeting(greeting: InsertPlantGreeting): Promise<PlantGreeting>;
  getPlantGreetingsByDay(day: number): Promise<PlantGreeting[]>;
  getAllPlantGreetings(): Promise<PlantGreeting[]>;
  deletePlantGreeting(id: number): Promise<void>;
  getCommunityGreetings(): Promise<PlantGreeting[]>;
  
  // Challenge Progress
  getChallengeProgress(): Promise<ChallengeProgress | undefined>;
  updateChallengeProgress(progress: InsertChallengeProgress): Promise<ChallengeProgress>;
  resetChallengeProgress(): Promise<void>;

  // User Management
  getUserById(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(userData: { name: string; email: string; password: string; bio?: string }): Promise<User>;
  updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;
  updateUserSubscriptionStatus(userId: number, status: string, plan?: string): Promise<User>;

  // Comments (Member-only feature)
  getCommentsByGreeting(greetingId: number): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // EarthSong Circles (Member-only feature)
  getAllEarthSongCircles(): Promise<EarthSongCircle[]>;
  getEarthSongCircleById(id: number): Promise<EarthSongCircle | undefined>;
  createEarthSongCircle(circle: InsertEarthSongCircle): Promise<EarthSongCircle>;
  updateEarthSongCircle(id: number, updates: Partial<InsertEarthSongCircle>): Promise<EarthSongCircle>;
  
  // Circle Bookings
  getCircleBookings(circleId: number): Promise<CircleBooking[]>;
  getUserBookings(userId: number): Promise<CircleBooking[]>;
  createCircleBooking(booking: InsertCircleBooking): Promise<CircleBooking>;
  cancelCircleBooking(bookingId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPlantGreeting(id: number): Promise<PlantGreeting | undefined> {
    const [greeting] = await db.select().from(plantGreetings).where(eq(plantGreetings.id, id));
    return greeting || undefined;
  }

  async createPlantGreeting(insertGreeting: InsertPlantGreeting): Promise<PlantGreeting> {
    const [greeting] = await db
      .insert(plantGreetings)
      .values(insertGreeting)
      .returning();
    return greeting;
  }

  async getPlantGreetingsByDay(day: number): Promise<PlantGreeting[]> {
    return await db.select().from(plantGreetings).where(eq(plantGreetings.day, day));
  }

  async getAllPlantGreetings(): Promise<PlantGreeting[]> {
    return await db.select().from(plantGreetings);
  }

  async deletePlantGreeting(id: number): Promise<void> {
    await db.delete(plantGreetings).where(eq(plantGreetings.id, id));
  }

  async getChallengeProgress(): Promise<ChallengeProgress | undefined> {
    const [progress] = await db.select().from(challengeProgress).limit(1);
    return progress || undefined;
  }

  async updateChallengeProgress(insertProgress: InsertChallengeProgress): Promise<ChallengeProgress> {
    // First try to get existing progress
    const existing = await this.getChallengeProgress();
    
    if (existing) {
      // Update existing record
      const [updated] = await db
        .update(challengeProgress)
        .set({ ...insertProgress, updatedAt: new Date() })
        .where(eq(challengeProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new record
      const [created] = await db
        .insert(challengeProgress)
        .values(insertProgress)
        .returning();
      return created;
    }
  }

  async resetChallengeProgress(): Promise<void> {
    await db.delete(challengeProgress);
    await db.delete(plantGreetings);
  }

  async getCommunityGreetings(): Promise<PlantGreeting[]> {
    return await db
      .select()
      .from(plantGreetings)
      .where(eq(plantGreetings.isLocationShared, true))
      .orderBy(plantGreetings.createdAt);
  }

  // User Management Methods
  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(userData: { name: string; email: string; password: string; bio?: string }): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const [user] = await db
      .insert(users)
      .values({
        name: userData.name,
        email: userData.email,
        passwordHash: hashedPassword,
        bio: userData.bio,
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId,
        ...(stripeSubscriptionId && { stripeSubscriptionId }),
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserSubscriptionStatus(userId: number, status: string, plan?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        subscriptionStatus: status,
        ...(plan && { subscriptionPlan: plan }),
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Comment methods for member-only features
  async getCommentsByGreeting(greetingId: number): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.greetingId, greetingId));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values(insertComment)
      .returning();
    return comment;
  }

  // EarthSong Circles methods
  async getAllEarthSongCircles(): Promise<EarthSongCircle[]> {
    return await db.select().from(earthSongCircles).where(eq(earthSongCircles.isActive, true));
  }

  async getEarthSongCircleById(id: number): Promise<EarthSongCircle | undefined> {
    const [circle] = await db.select().from(earthSongCircles).where(eq(earthSongCircles.id, id));
    return circle || undefined;
  }

  async createEarthSongCircle(insertCircle: InsertEarthSongCircle): Promise<EarthSongCircle> {
    const [circle] = await db
      .insert(earthSongCircles)
      .values(insertCircle)
      .returning();
    return circle;
  }

  async updateEarthSongCircle(id: number, updates: Partial<InsertEarthSongCircle>): Promise<EarthSongCircle> {
    const [circle] = await db
      .update(earthSongCircles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(earthSongCircles.id, id))
      .returning();
    return circle;
  }

  // Circle Bookings methods
  async getCircleBookings(circleId: number): Promise<CircleBooking[]> {
    return await db.select().from(circleBookings).where(eq(circleBookings.circleId, circleId));
  }

  async getUserBookings(userId: number): Promise<CircleBooking[]> {
    return await db.select().from(circleBookings).where(eq(circleBookings.participantId, userId));
  }

  async createCircleBooking(insertBooking: InsertCircleBooking): Promise<CircleBooking> {
    const [booking] = await db
      .insert(circleBookings)
      .values(insertBooking)
      .returning();
    return booking;
  }

  async cancelCircleBooking(bookingId: number): Promise<void> {
    await db
      .update(circleBookings)
      .set({ status: "cancelled" })
      .where(eq(circleBookings.id, bookingId));
  }
}

export const storage = new DatabaseStorage();
