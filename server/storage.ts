import { PlantGreeting, ChallengeProgress, InsertPlantGreeting, InsertChallengeProgress } from "@shared/schema";
import { db } from "./db";
import { plantGreetings, challengeProgress } from "@shared/schema";
import { eq } from "drizzle-orm";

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
}

export const storage = new DatabaseStorage();
