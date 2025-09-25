import { db } from "../lib/db";
import { logger } from "../lib/logger";
import bcrypt from "bcryptjs";
import type { InsertUser, User } from "@shared/schema";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

export class UsersService {
  async createUser(
    userData: Omit<InsertUser, "passwordHash"> & { password: string }
  ): Promise<User> {
    try {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const { password, ...userDataWithoutPassword } = userData;
      
      const [user] = await db.insert(users).values({
        ...userDataWithoutPassword,
        passwordHash: hashedPassword,
      }).returning();

      logger.info("Created new user", { userId: user.id, email: user.email });
      return user;
    } catch (error) {
      logger.error("Failed to create user", { email: userData.email, error });
      throw new Error("Failed to create user");
    }
  }

  async findUserByEmail(email: string): Promise<User | null> {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.email, email)
      });
      return user || null;
    } catch (error) {
      logger.error("Failed to find user by email", { email, error });
      throw new Error("Failed to find user");
    }
  }

  async findUserById(id: number): Promise<User | null> {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.id, id)
      });
      return user || null;
    } catch (error) {
      logger.error("Failed to find user by ID", { id, error });
      throw new Error("Failed to find user");
    }
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, user.passwordHash);
    } catch (error) {
      logger.error("Failed to validate password", { userId: user.id, error });
      return false;
    }
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User> {
    try {
      const [user] = await db.update(users)
        .set(userData)
        .where(eq(users.id, id))
        .returning();

      logger.info("Updated user", { userId: id });
      return user;
    } catch (error) {
      logger.error("Failed to update user", { id, error });
      throw new Error("Failed to update user");
    }
  }

  async getUserGreetings(userId: number): Promise<any[]> {
    try {
      return await db.query.plantGreetings.findMany({
        where: (greetings, { eq }) => eq(greetings.userId, userId),
        orderBy: (greetings, { desc }) => [desc(greetings.createdAt)]
      });
    } catch (error) {
      logger.error("Failed to fetch user greetings", { userId, error });
      throw new Error("Failed to fetch user greetings");
    }
  }
}

export const usersService = new UsersService();