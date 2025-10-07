import { Router } from "express";
import greetingsRoutes from "./greetings.routes";
import usersRoutes from "./users.routes";
import groupsRoutes from "./groups.routes";
import { greetingsService } from "../services/greetings.service";
import { prisma } from "../lib/prisma";
import { storage } from "../lib/storage-prisma";

const router = Router();

// Mount route modules
router.use("/greetings", greetingsRoutes);
router.use("/users", usersRoutes);
router.use("/groups", groupsRoutes);

// Map data endpoint (combines greetings with user data)
router.get("/map-data", async (req, res) => {
  try {
    const mapData = await greetingsService.getMapData();
    res.json(mapData);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch map data" });
  }
});

// Group posts for map view: approved posts with sharedGlobally=true
router.get("/group-posts/map", async (req, res) => {
  try {
    const groupIdParam = req.query.groupId as string | undefined;
    if (groupIdParam) {
      const groupId = Number(groupIdParam);
      const posts = await storage.getGroupPosts(groupId);
      const items = posts
        .filter((p) => p.greeting.latitude !== null && p.greeting.longitude !== null)
        .map((p) => ({
          id: p.id,
          groupId: p.groupId,
          groupName: undefined,
          approvalStatus: p.approvalStatus,
          createdAt: p.createdAt,
          latitude: p.greeting.latitude ? Number(p.greeting.latitude as any) : null,
          longitude: p.greeting.longitude ? Number(p.greeting.longitude as any) : null,
          plantGreetingId: p.plantGreetingId,
          reflection: p.greeting.reflection ?? null,
          plantName: p.greeting.plantName ?? null,
          userName: p.userName,
        }));
      return res.json(items);
    }
    const global = await storage.getGlobalGroupPosts();
    // Ensure lat/lng are numbers
    const normalized = global
      .filter((g) => g.latitude !== null && g.longitude !== null)
      .map((g) => ({
        ...g,
        latitude: g.latitude ? Number(g.latitude as any) : null,
        longitude: g.longitude ? Number(g.longitude as any) : null,
      }));
    res.json(normalized);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch group map posts" });
  }
});

export default router;