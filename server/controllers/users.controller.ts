import type { Request, Response } from "express";
import { usersService } from "../services/users.service";
import { registerUserSchema, loginUserSchema } from "@shared/schema";
import { logger } from "../lib/logger";
import { emailService } from "../services/email.service.js";

export class UsersController {
  async register(req: Request, res: Response) {
    try {
      const validatedData = registerUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await usersService.findUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists with this email" });
      }

      const user = await usersService.createUser(validatedData);
      
      // Set session
      req.session.userId = user.id;
      
      // Send welcome email (don't wait for it to complete)
      emailService.sendWelcomeEmail(user.email, user.name)
        .catch(error => logger.error("Failed to send welcome email", { userId: user.id, error }));
      
      // Don't return password hash
      const { passwordHash, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      logger.error("Failed to register user", { email: req.body.email, error });
      res.status(400).json({ error: "Registration failed" });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const validatedData = loginUserSchema.parse(req.body);
      
      const user = await usersService.findUserByEmail(validatedData.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await usersService.validatePassword(user, validatedData.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Set session
      req.session.userId = user.id;
      
      // Don't return password hash
      const { passwordHash, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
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

      const user = await usersService.findUserById(req.session.userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      // Don't return password hash
      const { passwordHash, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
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

      const greetings = await usersService.getUserGreetings(userId);
      res.json(greetings);
    } catch (error) {
      logger.error("Failed to get user greetings", { userId: req.params.userId, error });
      res.status(500).json({ error: "Failed to fetch user greetings" });
    }
  }
}

export const usersController = new UsersController();