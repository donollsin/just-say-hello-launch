import { Router } from "express";
import { usersController } from "../controllers/users.controller";

const router = Router();

// Authentication routes
router.post("/register", usersController.register);
router.post("/login", usersController.login);
router.post("/logout", usersController.logout);

// User data routes
router.get("/me", usersController.getCurrentUser);
router.get("/:userId/greetings", usersController.getUserGreetings);

export default router;