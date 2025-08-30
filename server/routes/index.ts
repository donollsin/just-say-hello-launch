import { Router } from "express";
import greetingsRoutes from "./greetings.routes";
import usersRoutes from "./users.routes";
import { greetingsService } from "../services/greetings.service";

const router = Router();

// Mount route modules
router.use("/greetings", greetingsRoutes);
router.use("/users", usersRoutes);

// Map data endpoint (combines greetings with user data)
router.get("/map-data", async (req, res) => {
  try {
    const mapData = await greetingsService.getMapData();
    res.json(mapData);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch map data" });
  }
});

export default router;