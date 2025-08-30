import type { Request, Response } from "express";
import { greetingsService } from "../services/greetings.service";
import { insertPlantGreetingSchema } from "@shared/schema";
import { logger } from "../lib/logger";

export class GreetingsController {
  async getAllGreetings(req: Request, res: Response) {
    try {
      const greetings = await greetingsService.getAllGreetings();
      res.json(greetings);
    } catch (error) {
      logger.error("Failed to get all greetings", { error });
      res.status(500).json({ error: "Failed to fetch greetings" });
    }
  }

  async getGreetingsByDay(req: Request, res: Response) {
    try {
      const day = parseInt(req.params.day);
      if (isNaN(day) || day < 1 || day > 5) {
        return res.status(400).json({ error: "Invalid day parameter" });
      }
      
      const greetings = await greetingsService.getGreetingsByDay(day);
      res.json(greetings);
    } catch (error) {
      logger.error("Failed to get greetings by day", { day: req.params.day, error });
      res.status(500).json({ error: "Failed to fetch greetings" });
    }
  }

  async createGreeting(req: Request, res: Response) {
    try {
      const validatedData = insertPlantGreetingSchema.parse(req.body);
      const greeting = await greetingsService.createGreeting(validatedData);
      res.json(greeting);
    } catch (error) {
      logger.error("Failed to create greeting", { body: req.body, error });
      res.status(400).json({ error: "Invalid greeting data" });
    }
  }

  async deleteGreeting(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid greeting ID" });
      }

      await greetingsService.deleteGreeting(id);
      res.json({ message: "Greeting deleted successfully" });
    } catch (error) {
      logger.error("Failed to delete greeting", { id: req.params.id, error });
      res.status(500).json({ error: "Failed to delete greeting" });
    }
  }

  async getMapData(req: Request, res: Response) {
    try {
      const mapData = await greetingsService.getMapData();
      res.json(mapData);
    } catch (error) {
      logger.error("Failed to get map data", { error });
      res.status(500).json({ error: "Failed to fetch map data" });
    }
  }
}

export const greetingsController = new GreetingsController();