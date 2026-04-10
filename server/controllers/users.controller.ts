import type { Request, Response } from "express";
import { registerUserSchema, loginUserSchema } from "@shared/schema";
import { logger } from "../lib/logger";
import { emailService } from "../services/email.service.js";
import { storage } from "../storage";
import { authenticateUser } from "../auth";

function stripPassword<T extends { passwordHash?: string | null }>(user: T) {
  const { passwordHash: _p, ...rest } = user;
  return rest;
}

export class UsersController {
  async register(req: Request, res: Response) {
    try {
      const validatedData = registerUserSchema.parse(req.body);
      const email = validatedData.email.trim().toLowerCase();

      // Check if user already exists (Prisma — same source as prisma/seed.ts)
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists with this email" });
      }

      const user = await storage.createUser({
        name: validatedData.name,
        email,
        password: validatedData.password,
        bio: validatedData.bio,
      });
      
      // Set session
      req.session.userId = user.id;
      
      // Send welcome email (don't wait for it to complete)
      emailService.sendWelcomeEmail(user.email, user.name)
        .catch(error => logger.error("Failed to send welcome email", { userId: user.id, error }));
      
      // Don't return password hash
      res.json(stripPassword(user));
    } catch (error) {
      logger.error("Failed to register user", { email: req.body.email, error });
      res.status(400).json({ error: "Registration failed" });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const validatedData = loginUserSchema.parse(req.body);
      const email = validatedData.email.trim().toLowerCase();

      // Prisma + bcrypt — matches users created by Prisma seed and /api/login
      const user = await authenticateUser(email, validatedData.password);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Set session
      req.session.userId = user.id;

      res.json(stripPassword(user));
    } catch (error) {
      logger.error("Failed to login user", { email: req.body.email, error });
      res.status(400).json({ error: "Login failed" });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      req.session.destroy((err) => {
        if (err) {
          logger.error("Failed to destroy session", { error: err });
          return res.status(500).json({ error: "Logout failed" });
        }
        res.json({ message: "Logged out successfully" });
      });
    } catch (error) {
      logger.error("Failed to logout user", { error });
      res.status(500).json({ error: "Logout failed" });
    }
  }

  async getCurrentUser(req: Request, res: Response) {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUserById(req.session.userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      res.json(stripPassword(user));
    } catch (error) {
      logger.error("Failed to get current user", { userId: req.session.userId, error });
      res.status(500).json({ error: "Failed to get user info" });
    }
  }

  async getUserGreetings(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const greetings = await storage.getUserPlantGreetings(userId);
      res.json(greetings);
    } catch (error) {
      logger.error("Failed to get user greetings", { userId: req.params.userId, error });
      res.status(500).json({ error: "Failed to fetch user greetings" });
    }
  }
}

export const usersController = new UsersController();