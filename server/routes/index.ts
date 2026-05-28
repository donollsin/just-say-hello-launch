import { Router } from "express";
import usersRoutes from "./users.routes";
import groupsRoutes from "./groups.routes";

const router = Router();

// User auth routes (/api/users/me, register, login, etc.)
router.use("/users", usersRoutes);

// Groups feature routes — also registered in routes.ts; kept here for modular imports.
router.use("/groups", groupsRoutes);

// Greetings, map-data, and group-posts/map live in routes.ts (registerRoutes).
// Do not duplicate them here — apiRoutes mounts before registerRoutes and would shadow
// the working Prisma handlers with older Drizzle-based controller code.

export default router;
