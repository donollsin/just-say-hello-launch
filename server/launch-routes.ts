/**
 * Public launch API routes only — plant hellos, map, membership contacts, comments.
 */
import type { Express } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { geocodePlace } from "./lib/geocode.js";
import { requireAuth } from "./auth";
import { emailService } from "./services/email.service.js";
import { insertPlantGreetingSchema, insertContactSchema } from "@shared/schema";

export function registerLaunchRoutes(app: Express): void {
  app.get("/api/greetings", async (_req, res) => {
    try {
      res.json(await storage.getAllPlantGreetings());
    } catch (error) {
      console.error("Error fetching greetings:", error);
      res.status(500).json({ error: "Failed to fetch greetings" });
    }
  });

  app.get("/api/greetings/day/:day", async (req, res) => {
    try {
      const day = parseInt(req.params.day);
      if (isNaN(day)) return res.status(400).json({ error: "Invalid day" });
      res.json(await storage.getPlantGreetingsByDay(day));
    } catch (error) {
      console.error("Error fetching greetings by day:", error);
      res.status(500).json({ error: "Failed to fetch greetings" });
    }
  });

  app.post("/api/greetings", async (req, res) => {
    try {
      let latitude: string | null = req.body.latitude != null ? String(req.body.latitude) : null;
      let longitude: string | null = req.body.longitude != null ? String(req.body.longitude) : null;
      const locationName = req.body.locationName != null ? String(req.body.locationName).trim() : null;
      const isLocationShared = !!req.body.isLocationShared;

      if (isLocationShared && locationName && !latitude && !longitude) {
        const geo = await geocodePlace(locationName);
        if (geo) {
          latitude = String(geo.lat);
          longitude = String(geo.lon);
        }
      }

      const normalized = {
        ...req.body,
        userId: req.session?.userId ?? req.body.userId ?? null,
        latitude,
        longitude,
        locationName: (locationName || req.body.locationName) ?? null,
      };

      const validatedData = insertPlantGreetingSchema.parse(normalized);
      const greeting = await storage.createPlantGreeting(validatedData as any);
      res.status(201).json(greeting);
    } catch (error) {
      console.error("Error creating greeting:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid greeting data", details: error.issues });
      }
      res.status(500).json({ error: "Failed to create greeting" });
    }
  });

  app.delete("/api/greetings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ error: "Invalid greeting ID" });
      await storage.deletePlantGreeting(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting greeting:", error);
      res.status(500).json({ error: "Failed to delete greeting" });
    }
  });

  app.get("/api/community-greetings", async (_req, res) => {
    try {
      res.json(await storage.getCommunityGreetings());
    } catch (error) {
      console.error("Error fetching community greetings:", error);
      res.status(500).json({ error: "Failed to fetch community greetings" });
    }
  });

  app.get("/api/plant-connections-count", async (_req, res) => {
    try {
      const count = await storage.getPlantGreetingsCount();
      res.json({ count });
    } catch (error) {
      console.error("Error fetching plant connections count:", error);
      res.status(500).json({ error: "Failed to fetch count" });
    }
  });

  app.get("/api/map-data", async (_req, res) => {
    try {
      const greetings = await storage.getCommunityGreetingsWithUsers();
      const mapData = greetings
        .filter((g) => g.latitude !== null && g.longitude !== null)
        .map((greeting) => ({
          id: greeting.id,
          latitude: parseFloat(String(greeting.latitude)),
          longitude: parseFloat(String(greeting.longitude)),
          plantName: greeting.plantName,
          locationName: greeting.locationName,
          day: greeting.day,
          reflection: greeting.reflection,
          userName: greeting.userName || "A plant friend",
          userBio: greeting.userBio,
          userId: greeting.userId,
          createdAt: greeting.createdAt,
        }));
      res.json(mapData);
    } catch (error) {
      console.error("Error fetching map data:", error);
      res.status(500).json({ error: "Failed to fetch map data" });
    }
  });

  app.post("/api/contacts", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const normalizedEmail = validatedData.email.toLowerCase();

      const ensureCommunityIdentity = async () => {
        let lightweightUser = await storage.getUserByEmail(normalizedEmail);
        if (!lightweightUser) {
          lightweightUser = await storage.createUser({
            email: normalizedEmail,
            password: `community-entry-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            name: validatedData.name?.trim() || "Community Member",
            bio: "Lightweight community preview identity",
          });
        }
        req.session.userId = lightweightUser.id;
        await new Promise<void>((resolve, reject) => {
          req.session.save((err) => (err ? reject(err) : resolve()));
        });
        return lightweightUser;
      };

      let existing = await storage.getContactByEmail(normalizedEmail);

      if (existing) {
        const mergedTags = Array.from(new Set([...(existing.tags || []), ...(validatedData.tags || [])]));
        const contact = await storage.updateContact(existing.id, {
          name: validatedData.name || existing.name,
          tags: mergedTags.length > 0 ? mergedTags : undefined,
          status: validatedData.status || existing.status,
          notes: validatedData.notes || existing.notes,
        });
        await ensureCommunityIdentity();
        return res.json({ ...contact, wasUpdated: true });
      }

      try {
        const contact = await storage.createContact({ ...validatedData, email: normalizedEmail });
        await ensureCommunityIdentity();
        res.json({ ...contact, wasUpdated: false });
      } catch (createError: any) {
        if (createError.code === "P2002") {
          existing = await storage.getContactByEmail(normalizedEmail);
          if (existing) {
            const mergedTags = Array.from(new Set([...(existing.tags || []), ...(validatedData.tags || [])]));
            const contact = await storage.updateContact(existing.id, {
              name: validatedData.name || existing.name,
              tags: mergedTags.length > 0 ? mergedTags : undefined,
              status: validatedData.status || existing.status,
              notes: validatedData.notes || existing.notes,
            });
            await ensureCommunityIdentity();
            return res.json({ ...contact, wasUpdated: true });
          }
        }
        throw createError;
      }
    } catch (error: any) {
      console.error("Error creating/updating contact:", error);
      if (error.code === "P2002") {
        return res.status(409).json({ error: "A contact with this email already exists" });
      }
      res.status(400).json({ error: error.message || "Invalid contact data" });
    }
  });

  app.get("/api/comments/:greetingId", async (req, res) => {
    try {
      const greetingId = parseInt(req.params.greetingId);
      res.json(await storage.getCommentsByGreeting(greetingId));
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post("/api/comments", requireAuth, async (req, res) => {
    try {
      const { greetingId, content } = req.body;
      if (!greetingId || !content) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const userId = req.session.userId!;
      const greeting = await storage.getPlantGreeting(parseInt(greetingId));
      if (!greeting) return res.status(404).json({ error: "Plant greeting not found" });

      const [greetingAuthor, commenter] = await Promise.all([
        greeting.userId ? storage.getUserById(greeting.userId) : null,
        storage.getUserById(userId),
      ]);

      const comment = await storage.createComment({
        greetingId: parseInt(greetingId),
        userId,
        content: content.trim(),
      });

      if (greetingAuthor && commenter && greetingAuthor.id !== commenter.id) {
        emailService
          .sendCommentNotificationEmail(
            greetingAuthor.email,
            greetingAuthor.name,
            commenter.name,
            greeting.reflection || "plant greeting",
            content.trim(),
          )
          .catch((err) => console.error("Failed to send comment notification email:", err));
      }

      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });
}
