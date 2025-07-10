import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPlantGreetingSchema, insertChallengeProgressSchema } from "@shared/schema";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-04-30.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Plant Greetings API
  app.get("/api/greetings", async (req, res) => {
    try {
      const greetings = await storage.getAllPlantGreetings();
      res.json(greetings);
    } catch (error) {
      console.error("Error fetching greetings:", error);
      res.status(500).json({ error: "Failed to fetch greetings" });
    }
  });

  app.get("/api/greetings/day/:day", async (req, res) => {
    try {
      const day = parseInt(req.params.day);
      if (isNaN(day) || day < 1 || day > 5) {
        return res.status(400).json({ error: "Invalid day parameter" });
      }
      const greetings = await storage.getPlantGreetingsByDay(day);
      res.json(greetings);
    } catch (error) {
      console.error("Error fetching greetings by day:", error);
      res.status(500).json({ error: "Failed to fetch greetings" });
    }
  });

  app.post("/api/greetings", async (req, res) => {
    try {
      const validatedData = insertPlantGreetingSchema.parse(req.body);
      const greeting = await storage.createPlantGreeting(validatedData);
      res.json(greeting);
    } catch (error) {
      console.error("Error creating greeting:", error);
      res.status(400).json({ error: "Invalid greeting data" });
    }
  });

  app.delete("/api/greetings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid greeting ID" });
      }
      await storage.deletePlantGreeting(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting greeting:", error);
      res.status(500).json({ error: "Failed to delete greeting" });
    }
  });

  // Community greetings with location data
  app.get("/api/community-greetings", async (req, res) => {
    try {
      const greetings = await storage.getCommunityGreetings();
      res.json(greetings);
    } catch (error) {
      console.error("Error fetching community greetings:", error);
      res.status(500).json({ error: "Failed to fetch community greetings" });
    }
  });

  // Challenge Progress API
  app.get("/api/progress", async (req, res) => {
    try {
      const progress = await storage.getChallengeProgress();
      res.json(progress || {
        currentDay: 1,
        plantsGreeted: 0,
        isCompleted: false,
        remindersEnabled: true,
        soundsEnabled: false
      });
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const validatedData = insertChallengeProgressSchema.parse(req.body);
      const progress = await storage.updateChallengeProgress(validatedData);
      res.json(progress);
    } catch (error) {
      console.error("Error updating progress:", error);
      res.status(400).json({ error: "Invalid progress data" });
    }
  });

  app.delete("/api/progress", async (req, res) => {
    try {
      await storage.resetChallengeProgress();
      res.json({ success: true });
    } catch (error) {
      console.error("Error resetting progress:", error);
      res.status(500).json({ error: "Failed to reset progress" });
    }
  });

  // Donation payment intent endpoint
  app.post("/api/create-donation-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      if (!amount || amount < 50) {
        return res.status(400).json({ error: "Invalid donation amount" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount),
        currency: "usd",
        metadata: {
          type: "donation",
          app: "plant-greetings"
        }
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating donation intent:", error);
      res.status(500).json({ error: "Failed to create donation intent" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
