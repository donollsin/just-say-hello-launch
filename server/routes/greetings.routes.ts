import { Router } from "express";
import { greetingsController } from "../controllers/greetings.controller";

const router = Router();

// Plant Greetings API routes
router.get("/", greetingsController.getAllGreetings);
router.get("/day/:day", greetingsController.getGreetingsByDay);
router.post("/", greetingsController.createGreeting);
router.delete("/:id", greetingsController.deleteGreeting);

export default router;