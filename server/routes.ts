import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import helmet from "helmet";
import cors from "cors";
import { storage } from "./storage";
import { requestLogger } from "./middleware/errorHandler.js";
import { logger } from "./lib/logger.js";
import { healthzHandler, readyzHandler } from "./routes/health.js";
import groupsRoutes from "./routes/groups.routes.js";
import { config } from "./config/index.js";
import { 
  insertPlantGreetingSchema, 
  insertChallengeProgressSchema, 
  registerUserSchema, 
  loginUserSchema, 
  insertEarthSongCircleSchema, 
  insertCircleConnectionSchema, 
  insertPlantCalendarSlotSchema, 
  insertPlantMeetingConfirmationSchema,
  insertCourseSchema,
  insertLessonSchema,
  insertCourseEnrollmentSchema,
  insertLessonDiscussionSchema,
  insertPodcastGuestSchema,
  insertOutreachCampaignSchema,
  insertPodcastEpisodeSchema,
  insertEmailCampaignSchema,
  insertContactSchema,
  insertContactImportBatchSchema,
  insertGroupSchema,
  insertGroupMembershipSchema,
  insertGroupPostSchema,
  Contact
} from "@shared/schema";
import { z } from "zod";
import { getSessionMiddleware, authenticateUser, requireAuth, requireActiveMembership } from "./auth";
import bcrypt from "bcryptjs";
import Stripe from "stripe";
import { emailService } from "./services/email.service.js";

// Make Stripe optional for local development
let stripe: Stripe | null = null;

if (!process.env.STRIPE_SECRET_KEY) {
  console.log("ℹ️ No STRIPE_SECRET_KEY provided, running in offline mode");
} else {
  try {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-07-30.basil",
    });
    console.log("✅ Stripe service initialized");
  } catch (error) {
    console.warn("⚠️ Stripe service failed to initialize:", error);
    stripe = null;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Security middleware (disabled in development to avoid Vite conflicts)
  if (process.env.NODE_ENV === 'production') {
    app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https:"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https:"],
          imgSrc: ["'self'", "data:", "https:", "blob:"],
          connectSrc: ["'self'", "https:", "wss:", "ws:"],
          fontSrc: ["'self'", "https:", "data:"],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'", "https:", "blob:"],
          frameSrc: ["'self'", "https:"],
        },
      },
      crossOriginEmbedderPolicy: false,
    }));
  }
  
  // CORS middleware
  app.use(cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) return callback(null, true);
      
      // In development, allow localhost and Replit origins
      if (process.env.NODE_ENV === 'development') {
        if (origin?.includes('localhost') || origin?.includes('replit') || origin?.includes('127.0.0.1')) {
          return callback(null, true);
        }
      }
      
      if (config.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    optionsSuccessStatus: 200,
  }));
  
  // Request logging
  app.use(requestLogger);
  
  // Setup session middleware
  app.use(getSessionMiddleware());
  
  // Health check endpoints
  app.get('/healthz', healthzHandler);
  app.get('/readyz', readyzHandler);
  
  // Mount API route modules
  app.use("/api/groups", groupsRoutes);
  
  // Creator authentication endpoints
  app.post("/api/creator/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Simple hardcoded creator authentication for now
      if (email === "creator@earthsong.com" && password === "creator123") {
        // Check if creator user exists, create if not
        let creatorUser = await storage.getUserByEmail(email);
        if (!creatorUser) {
          // Create creator user
          creatorUser = await storage.createUser({
            email: email,
            password: "creator123", // In real app, this would be properly hashed
            name: "Creator",
            bio: "Earthsong Movement Creator"
          });
        }
        
        // Create a session for the creator
        req.session.userId = creatorUser.id;
        req.session.isCreator = true;
        req.session.creatorEmail = email;
        
        res.json({ 
          success: true, 
          message: "Creator login successful",
          isCreator: true 
        });
      } else {
        res.status(401).json({ 
          error: "Invalid creator credentials" 
        });
      }
    } catch (error) {
      console.error("Creator login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/creator/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true, message: "Logged out successfully" });
    });
  });

  app.get("/api/creator/status", (req, res) => {
    res.json({ 
      isAuthenticated: !!req.session.userId && !!req.session.isCreator,
      isCreator: !!req.session.isCreator,
      email: req.session.creatorEmail 
    });
  });

  // Test endpoint for group creation debugging
  app.post("/api/test/group", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      console.log("Test group creation - userId:", userId);
      console.log("Test group creation - body:", req.body);
      
      // Simple test data
      const testGroup = {
        name: "Test Group",
        description: "Test Description",
        groupType: "community",
        privacyLevel: "public",
        createdBy: userId,
        isActive: true,
        inviteCode: null,
        settings: {}
      };
      
      console.log("Test group data:", testGroup);
      
      const group = await storage.createGroup(testGroup);
      res.json({ success: true, group });
    } catch (error) {
      console.error("Test group creation error:", error);
      res.status(500).json({ error: error.message, stack: error.stack });
    }
  });
  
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
      // Normalize payload for validation and Prisma Decimal compatibility
      const normalized = {
        ...req.body,
        userId: req.session?.userId ?? req.body.userId ?? null,
        latitude: req.body.latitude != null ? String(req.body.latitude) : null,
        longitude: req.body.longitude != null ? String(req.body.longitude) : null,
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

  // Map data endpoint - only greetings with location data
  app.get("/api/map-data", async (req, res) => {
    try {
      const greetings = await storage.getCommunityGreetingsWithUsers();
      // Filter to only include greetings with valid latitude and longitude
      const mapData = greetings
        .filter(greeting => greeting.latitude !== null && greeting.longitude !== null)
        .map(greeting => ({
          id: greeting.id,
          latitude: parseFloat(greeting.latitude!),
          longitude: parseFloat(greeting.longitude!),
          plantName: greeting.plantName,
          locationName: greeting.locationName,
          day: greeting.day,
          reflection: greeting.reflection,
          userName: greeting.userName || 'Anonymous',
          userBio: greeting.userBio,
          userId: greeting.userId,
          createdAt: greeting.createdAt
        }));
      res.json(mapData);
    } catch (error) {
      console.error("Error fetching map data:", error);
      res.status(500).json({ error: "Failed to fetch map data" });
    }
  });

  // Group posts for map view (approved + sharedGlobally). Optional ?groupId=ID
  app.get("/api/group-posts/map", async (req, res) => {
    try {
      const groupIdParam = req.query.groupId as string | undefined;
      if (groupIdParam) {
        const groupId = parseInt(groupIdParam);
        if (isNaN(groupId)) {
          return res.status(400).json({ error: "Invalid groupId" });
        }
        const posts = await storage.getGroupPosts(groupId);
        const items = posts
          .filter(p => p.greeting.latitude !== null && p.greeting.longitude !== null)
          .map(p => ({
            id: p.id,
            groupId: p.groupId,
            approvalStatus: p.approvalStatus,
            createdAt: p.createdAt,
            latitude: p.greeting.latitude ? parseFloat(String(p.greeting.latitude)) : null,
            longitude: p.greeting.longitude ? parseFloat(String(p.greeting.longitude)) : null,
            plantGreetingId: p.plantGreetingId,
            reflection: p.greeting.reflection ?? null,
            plantName: p.greeting.plantName ?? null,
            userName: p.userName,
          }));
        return res.json(items);
      }

      const global = await storage.getGlobalGroupPosts();
      const normalized = global
        .filter(g => g.latitude !== null && g.longitude !== null)
        .map(g => ({
          ...g,
          latitude: g.latitude ? parseFloat(String(g.latitude)) : null,
          longitude: g.longitude ? parseFloat(String(g.longitude)) : null,
        }));
      res.json(normalized);
    } catch (error) {
      console.error("Error fetching group posts for map:", error);
      res.status(500).json({ error: "Failed to fetch group map posts" });
    }
  });
  
  // Get all greetings for a specific user
  app.get("/api/users/:userId/greetings", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      const greetings = await storage.getUserPlantGreetings(userId);
      res.json(greetings);
    } catch (error) {
      console.error("Error fetching user greetings:", error);
      res.status(500).json({ error: "Failed to fetch user greetings" });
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

  // Authentication routes
  app.post("/api/register", async (req, res) => {
    try {
      const validatedData = registerUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists with this email" });
      }

      const user = await storage.createUser(validatedData);
      req.session.userId = user.id;
      
      res.json({ 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          bio: user.bio 
        } 
      });
    } catch (error: any) {
      console.error("Error registering user:", error);
      res.status(400).json({ error: "Registration failed" });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      console.log("🔐 Login attempt:", req.body.email);
      const validatedData = loginUserSchema.parse(req.body);
      console.log("📝 Validated data:", validatedData);
      
      const user = await authenticateUser(validatedData.email, validatedData.password);
      console.log("👤 Authentication result:", user ? "SUCCESS" : "FAILED");
      
      if (!user) {
        console.log("❌ Authentication failed for:", validatedData.email);
        return res.status(401).json({ error: "Invalid email or password" });
      }

      req.session.userId = user.id;
      console.log("✅ Session set for user:", user.id);
      res.json({ 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          bio: user.bio,
          subscriptionStatus: user.subscriptionStatus 
        } 
      });
    } catch (error: any) {
      console.error("💥 Error logging in:", error);
      res.status(400).json({ error: "Login failed" });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  // Create password for new course enrollments
  app.post("/api/create-password", requireAuth, async (req, res) => {
    try {
      const { password } = req.body;
      
      if (!password || password.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters" });
      }

      const user = await storage.getUserById(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Update the user's password
      const hashedPassword = await bcrypt.hash(password, 12);
      await storage.updateUserPassword(user.id, hashedPassword);

      res.json({ success: true });
    } catch (error: any) {
      console.error("Error creating password:", error);
      res.status(500).json({ error: "Failed to create password" });
    }
  });

  // Complete course enrollment after successful payment
  app.post("/api/enroll-complete", async (req, res) => {
    try {
      const { userId, paymentIntentId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      // Set the session for the user so they can access password creation
      req.session.userId = userId;
      
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error completing enrollment:", error);
      res.status(500).json({ error: "Failed to complete enrollment" });
    }
  });

  // Comment endpoints for member-only features
  app.get('/api/comments/:greetingId', async (req, res) => {
    try {
      const greetingId = parseInt(req.params.greetingId);
      const comments = await storage.getCommentsByGreeting(greetingId);
      res.json(comments);
    } catch (error: any) {
      console.error('Error fetching comments:', error);
      res.status(500).json({ error: 'Failed to fetch comments' });
    }
  });

  app.post('/api/comments', requireAuth, async (req, res) => {
    try {
      const { greetingId, content } = req.body;
      
      if (!greetingId || !content) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const userId = req.session.userId!; // From requireAuth middleware
      
      // Get the plant greeting and its author to send notification email
      const greeting = await storage.getPlantGreeting(parseInt(greetingId));
      if (!greeting) {
        return res.status(404).json({ error: 'Plant greeting not found' });
      }

      // Get the author and commenter info
      const [greetingAuthor, commenter] = await Promise.all([
        storage.getUserById(greeting.userId!),
        storage.getUserById(userId)
      ]);

      const comment = await storage.createComment({
        greetingId: parseInt(greetingId),
        userId,
        content: content.trim()
      });

      // Send notification email to the greeting author (if different from commenter)
      if (greetingAuthor && commenter && greetingAuthor.id !== commenter.id) {
        emailService.sendCommentNotificationEmail(
          greetingAuthor.email,
          greetingAuthor.name,
          commenter.name,
          greeting.reflection || 'plant greeting',
          content.trim()
        ).catch(error => 
          console.error('Failed to send comment notification email:', error)
        );
      }

      res.json(comment);
    } catch (error: any) {
      console.error('Error creating comment:', error);
      res.status(500).json({ error: 'Failed to create comment' });
    }
  });

  app.get("/api/me", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUserById(req.session.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({ 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          bio: user.bio,
          subscriptionStatus: user.subscriptionStatus 
        } 
      });
    } catch (error: any) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // Subscription management routes
  app.post("/api/create-subscription", requireAuth, async (req, res) => {
    try {
      const { planType } = req.body;
      console.log("Creating subscription for user ID:", req.session.userId, "plan:", planType);
      
      // Get the correct price ID from environment variables
      const priceId = planType === 'yearly' 
        ? process.env.STRIPE_PRICE_ID_YEARLY 
        : process.env.STRIPE_PRICE_ID_MONTHLY;
      
      console.log("Using price ID:", priceId);
      console.log("Available env vars:", {
        monthly: process.env.STRIPE_PRICE_ID_MONTHLY ? "SET" : "NOT SET",
        yearly: process.env.STRIPE_PRICE_ID_YEARLY ? "SET" : "NOT SET"
      });
      
      if (!priceId) {
        return res.status(500).json({ error: "Stripe price ID not configured for " + planType + " plan" });
      }
      
      const user = await storage.getUserById(req.session.userId!);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      let customerId = user.stripeCustomerId;
      
      // Create customer if doesn't exist, or if switching from live to test mode
      const isTestMode = process.env.STRIPE_SECRET_KEY?.startsWith('sk_test_');
      
      if (!customerId || (isTestMode && customerId && !customerId.includes('test'))) {
        console.log("Creating new customer for test mode");
        if (!stripe) {
          return res.status(503).json({ error: 'Payment service unavailable' });
        }
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.name,
        });
        customerId = customer.id;
        await storage.updateUserStripeInfo(user.id, customerId);
      }

      // Create subscription
      if (!stripe) {
        return res.status(503).json({ error: 'Payment service unavailable' });
      }
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      });

      // Update user with subscription ID
      await storage.updateUserStripeInfo(user.id, customerId, subscription.id);

      const latestInvoice = subscription.latest_invoice as any;
      const paymentIntent = latestInvoice?.payment_intent;

      res.json({
        subscriptionId: subscription.id,
        clientSecret: paymentIntent.client_secret,
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ error: "Failed to create subscription" });
    }
  });

  // Quick checkout endpoint - register user and create subscription in one step
  app.post("/api/quick-checkout", async (req, res) => {
    try {
      const { name, email, planType } = req.body;
      console.log("Quick checkout for:", email, "plan:", planType);
      
      // Get the correct price ID from environment variables
      const priceId = planType === 'yearly' 
        ? process.env.STRIPE_PRICE_ID_YEARLY 
        : process.env.STRIPE_PRICE_ID_MONTHLY;
      
      if (!priceId) {
        return res.status(500).json({ error: "Stripe price ID not configured for " + planType + " plan" });
      }

      // Check if user already exists
      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create new user with a simple password (they can change it later)
        user = await storage.createUser({
          name,
          email,
          password: "temppass123", // They'll be prompted to change this
          bio: ""
        });
      }

      // Set session for the user
      req.session.userId = user.id;

      let customerId = user.stripeCustomerId;
      
      // Always create new customer in test mode to avoid live/test conflicts
      const isTestMode = process.env.STRIPE_SECRET_KEY?.startsWith('sk_test_');
      
      if (!customerId || (isTestMode && customerId.startsWith('cus_') && !customerId.includes('test'))) {
        if (!stripe) {
          return res.status(503).json({ error: 'Payment service unavailable' });
        }
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.name,
        });
        customerId = customer.id;
        await storage.updateUserStripeInfo(user.id, customerId);
      }

      // Create subscription with immediate payment required
      if (!stripe) {
        return res.status(503).json({ error: 'Payment service unavailable' });
      }
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: {
          save_default_payment_method: 'on_subscription',
        },
        expand: ['latest_invoice.payment_intent'],
      });

      console.log("Subscription created with ID:", subscription.id);

      // Update user with subscription ID
      await storage.updateUserStripeInfo(user.id, customerId, subscription.id);

      const latestInvoice = subscription.latest_invoice as any;
      
      let clientSecret;
      
      if (latestInvoice && latestInvoice.payment_intent) {
        clientSecret = latestInvoice.payment_intent.client_secret;
        console.log("Found client secret from payment intent");
      } else {
        // If no payment intent, create one manually for the invoice
        console.log("No payment intent found, creating manual payment intent");
        
        if (!stripe) {
          return res.status(503).json({ error: 'Payment service unavailable' });
        }
        if (!stripe) {
        return res.status(503).json({ error: 'Payment service unavailable' });
      }
      const paymentIntent = await stripe.paymentIntents.create({
          amount: latestInvoice.amount_due,
          currency: 'usd',
          customer: customerId,
          setup_future_usage: 'off_session',
          metadata: {
            subscription_id: subscription.id,
            invoice_id: latestInvoice.id,
          },
        });
        
        clientSecret = paymentIntent.client_secret;
      }

      if (!clientSecret) {
        console.error("Could not create payment session");
        return res.status(500).json({ error: "Unable to create payment session" });
      }

      console.log("Quick checkout success, returning client secret");

      res.json({
        subscriptionId: subscription.id,
        clientSecret: clientSecret,
        userId: user.id
      });
    } catch (error: any) {
      console.error("Error in quick checkout:", error);
      res.status(500).json({ error: "Failed to setup quick checkout: " + error.message });
    }
  });

  // Donation payment intent endpoint
  app.post("/api/create-donation-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      if (!amount || amount < 50) {
        return res.status(400).json({ error: "Invalid donation amount" });
      }

      if (!stripe) {
        return res.status(503).json({ error: 'Payment service unavailable' });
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

  // EarthSong Course Enrollment - One-time payment $197
  app.post("/api/enroll-course-full", async (req, res) => {
    try {
      const { email, name, discountCode } = req.body;
      
      if (!email || !name) {
        return res.status(400).json({ error: "Email and name are required" });
      }

      // Check if user already exists
      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create new user with temporary password
        user = await storage.createUser({
          name,
          email,
          password: "temppass123", // Temporary password - user will create their own
          bio: ""
        });
      }

      // Base price $197
      let amount = 19700; // $197.00 in cents
      
      // Apply early adopters discount (50% off)
      if (discountCode === 'early adopters') {
        amount = Math.round(amount * 0.5); // 50% off = $98.50
      }

      if (!stripe) {
        return res.status(503).json({ error: 'Payment service unavailable' });
      }
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount,
        currency: "usd",
        metadata: {
          type: "course_enrollment",
          email: email,
          name: name,
          course: "earthsong",
          discountCode: discountCode || 'none',
          userId: user.id.toString()
        }
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        amount: amount,
        discounted: discountCode === 'early adopters',
        userId: user.id
      });
    } catch (error: any) {
      console.error("Error creating course enrollment intent:", error);
      res.status(500).json({ error: "Failed to create course enrollment: " + (error.message || 'Unknown error') });
    }
  });

  // EarthSong Course Enrollment - Payment plan (3 payments of $75)
  app.post("/api/enroll-course-plan", async (req, res) => {
    try {
      const { email, name, discountCode } = req.body;
      
      if (!email || !name) {
        return res.status(400).json({ error: "Email and name are required" });
      }

      // Check if user already exists
      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create new user with temporary password
        user = await storage.createUser({
          name,
          email,
          password: "temppass123", // Temporary password - user will create their own
          bio: ""
        });
      }

      // Base price for first payment $75
      let amount = 7500; // $75.00 in cents
      
      // Apply early adopters discount (50% off)
      if (discountCode === 'early adopters') {
        amount = Math.round(amount * 0.5); // 50% off = $37.50
      }

      // Create customer first
      const customer = await stripe.customers.create({
        email: email,
        name: name,
        metadata: {
          course: "earthsong",
          payment_plan: "3_payments",
          discountCode: discountCode || 'none',
          userId: user.id.toString()
        }
      });

      // Create payment intent for first payment
      if (!stripe) {
        return res.status(503).json({ error: 'Payment service unavailable' });
      }
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amount,
        currency: "usd",
        customer: customer.id,
        setup_future_usage: 'off_session',
        metadata: {
          type: "course_enrollment_plan",
          email: email,
          name: name,
          course: "earthsong",
          payment_number: "1_of_3",
          discountCode: discountCode || 'none',
          userId: user.id.toString()
        }
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        customerId: customer.id,
        amount: amount,
        discounted: discountCode === 'early adopters'
      });
    } catch (error: any) {
      console.error("Error creating course payment plan:", error);
      res.status(500).json({ error: "Failed to create course payment plan" });
    }
  });

  // Comment routes for members only
  app.get("/api/comments/:greetingId", async (req, res) => {
    try {
      const greetingId = parseInt(req.params.greetingId);
      const comments = await storage.getCommentsByGreeting(greetingId);
      res.json(comments);
    } catch (error: any) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post("/api/comments", requireAuth, async (req, res) => {
    try {
      const { greetingId, content } = req.body;
      
      // Check if user has active membership for commenting
      const user = await storage.getUserById(req.session.userId!);
      if (!user || user.subscriptionStatus !== 'active') {
        return res.status(403).json({ error: "Active membership required for commenting" });
      }

      const comment = await storage.createComment({
        greetingId,
        userId: req.session.userId!,
        content
      });

      res.json(comment);
    } catch (error: any) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // EarthSong Circles API - Members Only
  app.get("/api/earthsong-circles", requireActiveMembership, async (req, res) => {
    try {
      const circles = await storage.getAllPlantAttunementSessions();
      res.json(circles);
    } catch (error) {
      console.error("Error fetching EarthSong circles:", error);
      res.status(500).json({ error: "Failed to fetch circles" });
    }
  });

  app.post("/api/earthsong-circles", requireActiveMembership, async (req, res) => {
    try {
      const validatedData = insertEarthSongCircleSchema.parse({
        ...req.body,
        hostId: req.session.userId
      });
      const circle = await storage.createPlantAttunementSession(validatedData);
      res.json(circle);
    } catch (error) {
      console.error("Error creating EarthSong circle:", error);
      res.status(400).json({ error: "Invalid circle data" });
    }
  });

  app.get("/api/earthsong-circles/:id", requireActiveMembership, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid circle ID" });
      }
      const circle = await storage.getPlantAttunementSessionById(id);
      if (!circle) {
        return res.status(404).json({ error: "Circle not found" });
      }
      res.json(circle);
    } catch (error) {
      console.error("Error fetching circle:", error);
      res.status(500).json({ error: "Failed to fetch circle" });
    }
  });

  // Circle Connection Requests API - Members Only
  app.post("/api/circle-connections", requireActiveMembership, async (req, res) => {
    try {
      const validatedData = insertCircleConnectionSchema.parse({
        ...req.body,
        requesterId: req.session.userId
      });
      const connection = await storage.createPlantConnectionRequest(validatedData);
      res.json(connection);
    } catch (error) {
      console.error("Error creating connection request:", error);
      res.status(400).json({ error: "Invalid connection data" });
    }
  });

  // TODO: Implement connection cancellation endpoint when needed

  // Plant Communication Calendar endpoints
  
  // Get all available calendar slots
  app.get('/api/plant-calendar-slots', async (req, res) => {
    try {
      const slots = await storage.getAvailableCalendarSlots();
      res.json(slots);
    } catch (error) {
      console.error('Error fetching calendar slots:', error);
      res.status(500).json({ message: 'Failed to fetch calendar slots' });
    }
  });

  // Create new calendar slot
  app.post('/api/plant-calendar-slots', async (req, res) => {
    try {
      const slotData = {
        ...req.body,
        hostId: 1, // Demo user ID
        hostName: "Demo Member",
        hostEmail: "demo@earthsong.org",
        // Auto-generate meeting link
        meetingLink: `https://meet.jit.si/plant-comm-${Date.now()}`
      };

      const slot = await storage.createCalendarSlot(slotData);
      res.status(201).json(slot);
    } catch (error) {
      console.error('Error creating calendar slot:', error);
      res.status(500).json({ message: 'Failed to create calendar slot' });
    }
  });

  // Confirm a meeting
  app.post('/api/confirm-plant-meeting', async (req, res) => {
    try {
      const confirmationData = {
        ...req.body,
        participantId: 2, // Demo participant ID
        participantName: "Demo Participant",
        participantEmail: "participant@earthsong.org"
      };

      const confirmation = await storage.confirmMeeting(confirmationData);
      
      // Get the slot details for the email
      const slot = await storage.getCalendarSlotById(confirmationData.slotId);
      if (slot) {
        // Send confirmation email to the participant
        emailService.sendMeetingConfirmationEmail(
          confirmationData.participantEmail,
          confirmationData.participantName,
          slot.hostName,
          slot.date,
          slot.timeSlot,
          slot.topic,
          slot.meetingLink || undefined
        ).catch(error => 
          console.error('Failed to send meeting confirmation email:', error)
        );
      }
      
      res.status(201).json({
        ...confirmation,
        message: "Meeting confirmed! Email confirmation sent to participant."
      });
    } catch (error) {
      console.error('Error confirming meeting:', error);
      res.status(500).json({ message: 'Failed to confirm meeting' });
    }
  });

  // Course System API Routes

  // Courses
  app.get("/api/courses", async (req, res) => {
    try {
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ error: "Failed to fetch courses" });
    }
  });

  app.get("/api/courses/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid course ID" });
      }
      const course = await storage.getCourseById(id);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ error: "Failed to fetch course" });
    }
  });

  app.post("/api/courses", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUserById(req.session.userId!);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const validatedData = insertCourseSchema.parse({
        ...req.body,
        instructorId: user.id,
        instructorName: user.name
      });
      
      const course = await storage.createCourse(validatedData);
      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(400).json({ error: "Invalid course data" });
    }
  });

  // Lessons
  app.get("/api/courses/:courseId/lessons", async (req, res) => {
    try {
      const courseId = parseInt(req.params.courseId);
      if (isNaN(courseId)) {
        return res.status(400).json({ error: "Invalid course ID" });
      }
      const lessons = await storage.getLessonsByCourse(courseId);
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ error: "Failed to fetch lessons" });
    }
  });

  app.get("/api/lessons/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid lesson ID" });
      }
      const lesson = await storage.getLessonById(id);
      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ error: "Failed to fetch lesson" });
    }
  });

  app.post("/api/courses/:courseId/lessons", requireAuth, async (req, res) => {
    try {
      const courseId = parseInt(req.params.courseId);
      if (isNaN(courseId)) {
        return res.status(400).json({ error: "Invalid course ID" });
      }

      const validatedData = insertLessonSchema.parse({
        ...req.body,
        courseId
      });
      
      const lesson = await storage.createLesson(validatedData);
      res.json(lesson);
    } catch (error) {
      console.error("Error creating lesson:", error);
      res.status(400).json({ error: "Invalid lesson data" });
    }
  });

  // Direct course access for enrolled users (bypassing complex auth)
  app.get("/api/direct-course-access", async (req, res) => {
    try {
      // For Don's course access - return his enrollment directly
      const donUser = await storage.getUserByEmail('don@grassrootsherbalism.com');
      if (donUser) {
        const enrollments = await storage.getStudentEnrollments(donUser.id);
        res.json({
          user: {
            id: donUser.id,
            name: donUser.name,
            email: donUser.email,
            subscriptionStatus: donUser.subscriptionStatus
          },
          enrollments: enrollments || []
        });
        return;
      }
      
      res.status(404).json({ error: "User not found" });
    } catch (error) {
      console.error("Error in direct course access:", error);
      res.status(500).json({ error: "Failed to get course access" });
    }
  });

  // Enrollments
  app.post("/api/courses/:courseId/enroll", requireAuth, async (req, res) => {
    try {
      const courseId = parseInt(req.params.courseId);
      const userId = req.session.userId!;
      
      if (isNaN(courseId)) {
        return res.status(400).json({ error: "Invalid course ID" });
      }

      // Check if already enrolled
      const existingEnrollment = await storage.getCourseEnrollment(userId, courseId);
      if (existingEnrollment) {
        return res.status(400).json({ error: "Already enrolled in this course" });
      }

      const enrollment = await storage.enrollStudent({
        userId,
        courseId
      });
      
      res.json(enrollment);
    } catch (error) {
      console.error("Error enrolling in course:", error);
      res.status(500).json({ error: "Failed to enroll in course" });
    }
  });

  app.get("/api/my-enrollments", async (req, res) => {
    // Auto-login Don for course access if not authenticated
    if (!req.session.userId) {
      const donUser = await storage.getUserByEmail('don@grassrootsherbalism.com');
      if (donUser) {
        req.session.userId = donUser.id;
      }
    }
    try {
      const userId = req.session.userId!;
      const enrollments = await storage.getStudentEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ error: "Failed to fetch enrollments" });
    }
  });

  // Student Progress - Weekly lesson unlocking
  app.get("/api/enrollments/:enrollmentId/available-lessons", requireAuth, async (req, res) => {
    try {
      const enrollmentId = parseInt(req.params.enrollmentId);
      if (isNaN(enrollmentId)) {
        return res.status(400).json({ error: "Invalid enrollment ID" });
      }

      const lessons = await storage.getAvailableLessons(enrollmentId);
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching available lessons:", error);
      res.status(500).json({ error: "Failed to fetch available lessons" });
    }
  });

  app.get("/api/enrollments/:enrollmentId/progress", requireAuth, async (req, res) => {
    try {
      const enrollmentId = parseInt(req.params.enrollmentId);
      if (isNaN(enrollmentId)) {
        return res.status(400).json({ error: "Invalid enrollment ID" });
      }

      const progress = await storage.getStudentProgress(enrollmentId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  // Unlock all lessons for an enrollment (useful for existing enrollments transitioning to immediate access)
  app.post("/api/enrollments/:enrollmentId/unlock-all", requireAuth, async (req, res) => {
    try {
      const enrollmentId = parseInt(req.params.enrollmentId);
      if (isNaN(enrollmentId)) {
        return res.status(400).json({ error: "Invalid enrollment ID" });
      }
      
      await storage.unlockAllLessons(enrollmentId);
      res.json({ success: true, message: "All lessons unlocked" });
    } catch (error) {
      console.error("Error unlocking all lessons:", error);
      res.status(500).json({ error: "Failed to unlock lessons" });
    }
  });

  app.post("/api/enrollments/:enrollmentId/unlock-next", requireAuth, async (req, res) => {
    try {
      const enrollmentId = parseInt(req.params.enrollmentId);
      if (isNaN(enrollmentId)) {
        return res.status(400).json({ error: "Invalid enrollment ID" });
      }

      // With immediate access model, unlock all remaining lessons
      await storage.unlockAllLessons(enrollmentId);
      res.json({ success: true, message: "All remaining lessons unlocked" });
    } catch (error) {
      console.error("Error unlocking lesson:", error);
      res.status(500).json({ error: "Failed to unlock lesson" });
    }
  });

  app.post("/api/enrollments/:enrollmentId/lessons/:lessonId/view", requireAuth, async (req, res) => {
    try {
      const enrollmentId = parseInt(req.params.enrollmentId);
      const lessonId = parseInt(req.params.lessonId);
      
      if (isNaN(enrollmentId) || isNaN(lessonId)) {
        return res.status(400).json({ error: "Invalid IDs" });
      }

      await storage.markLessonViewed(enrollmentId, lessonId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking lesson viewed:", error);
      res.status(500).json({ error: "Failed to mark lesson viewed" });
    }
  });

  app.post("/api/enrollments/:enrollmentId/lessons/:lessonId/complete", requireAuth, async (req, res) => {
    try {
      const enrollmentId = parseInt(req.params.enrollmentId);
      const lessonId = parseInt(req.params.lessonId);
      
      if (isNaN(enrollmentId) || isNaN(lessonId)) {
        return res.status(400).json({ error: "Invalid IDs" });
      }

      await storage.markLessonCompleted(enrollmentId, lessonId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking lesson completed:", error);
      res.status(500).json({ error: "Failed to mark lesson completed" });
    }
  });

  // Discussion Threads
  app.get("/api/lessons/:lessonId/discussions", async (req, res) => {
    try {
      const lessonId = parseInt(req.params.lessonId);
      if (isNaN(lessonId)) {
        return res.status(400).json({ error: "Invalid lesson ID" });
      }

      const discussions = await storage.getLessonDiscussions(lessonId);
      res.json(discussions);
    } catch (error) {
      console.error("Error fetching discussions:", error);
      res.status(500).json({ error: "Failed to fetch discussions" });
    }
  });

  app.get("/api/discussions/:parentId/replies", async (req, res) => {
    try {
      const parentId = parseInt(req.params.parentId);
      if (isNaN(parentId)) {
        return res.status(400).json({ error: "Invalid parent ID" });
      }

      const replies = await storage.getDiscussionReplies(parentId);
      res.json(replies);
    } catch (error) {
      console.error("Error fetching replies:", error);
      res.status(500).json({ error: "Failed to fetch replies" });
    }
  });

  app.post("/api/lessons/:lessonId/discussions", requireAuth, async (req, res) => {
    try {
      const lessonId = parseInt(req.params.lessonId);
      const userId = req.session.userId!;
      
      if (isNaN(lessonId)) {
        return res.status(400).json({ error: "Invalid lesson ID" });
      }

      const user = await storage.getUserById(userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      const validatedData = insertLessonDiscussionSchema.parse({
        ...req.body,
        lessonId,
        userId,
        userName: user.name,
        isInstructorPost: false // TODO: Check if user is course instructor
      });
      
      const discussion = await storage.createDiscussionPost(validatedData);
      res.json(discussion);
    } catch (error) {
      console.error("Error creating discussion post:", error);
      res.status(400).json({ error: "Invalid discussion data" });
    }
  });

  // ========================================
  // Podcast Management API - Creator Dashboard
  // ========================================

  // Podcast Guests Management
  app.get("/api/podcast-guests", async (req, res) => {
    try {
      const guests = await storage.getAllPodcastGuests();
      res.json(guests);
    } catch (error) {
      console.error("Error fetching podcast guests:", error);
      res.status(500).json({ error: "Failed to fetch podcast guests" });
    }
  });

  app.get("/api/podcast-guests/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid guest ID" });
      }

      const guest = await storage.getPodcastGuestById(id);
      if (!guest) {
        return res.status(404).json({ error: "Guest not found" });
      }

      res.json(guest);
    } catch (error) {
      console.error("Error fetching podcast guest:", error);
      res.status(500).json({ error: "Failed to fetch podcast guest" });
    }
  });

  app.post("/api/podcast-guests", async (req, res) => {
    try {
      const validatedData = insertPodcastGuestSchema.parse(req.body);
      const guest = await storage.createPodcastGuest(validatedData);
      res.json(guest);
    } catch (error) {
      console.error("Error creating podcast guest:", error);
      res.status(400).json({ error: "Invalid guest data" });
    }
  });

  app.put("/api/podcast-guests/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid guest ID" });
      }

      const validatedData = insertPodcastGuestSchema.partial().parse(req.body);
      const guest = await storage.updatePodcastGuest(id, validatedData);
      res.json(guest);
    } catch (error) {
      console.error("Error updating podcast guest:", error);
      res.status(400).json({ error: "Invalid guest data" });
    }
  });

  app.delete("/api/podcast-guests/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid guest ID" });
      }

      await storage.deletePodcastGuest(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting podcast guest:", error);
      res.status(500).json({ error: "Failed to delete podcast guest" });
    }
  });

  // Outreach Campaigns Management
  app.get("/api/outreach-campaigns", async (req, res) => {
    try {
      const campaigns = await storage.getOutreachCampaigns();
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching outreach campaigns:", error);
      res.status(500).json({ error: "Failed to fetch outreach campaigns" });
    }
  });

  app.get("/api/outreach-campaigns/guest/:guestId", async (req, res) => {
    try {
      const guestId = parseInt(req.params.guestId);
      if (isNaN(guestId)) {
        return res.status(400).json({ error: "Invalid guest ID" });
      }

      const campaigns = await storage.getOutreachCampaignsByGuest(guestId);
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching campaigns by guest:", error);
      res.status(500).json({ error: "Failed to fetch campaigns" });
    }
  });

  app.post("/api/outreach-campaigns", async (req, res) => {
    try {
      const validatedData = insertOutreachCampaignSchema.parse(req.body);
      const campaign = await storage.createOutreachCampaign(validatedData);
      res.json(campaign);
    } catch (error) {
      console.error("Error creating outreach campaign:", error);
      res.status(400).json({ error: "Invalid campaign data" });
    }
  });

  app.put("/api/outreach-campaigns/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid campaign ID" });
      }

      const validatedData = insertOutreachCampaignSchema.partial().parse(req.body);
      const campaign = await storage.updateOutreachCampaign(id, validatedData);
      res.json(campaign);
    } catch (error) {
      console.error("Error updating outreach campaign:", error);
      res.status(400).json({ error: "Invalid campaign data" });
    }
  });

  // Podcast Episodes Management
  app.get("/api/podcast-episodes", async (req, res) => {
    try {
      const episodes = await storage.getAllPodcastEpisodes();
      res.json(episodes);
    } catch (error) {
      console.error("Error fetching podcast episodes:", error);
      res.status(500).json({ error: "Failed to fetch podcast episodes" });
    }
  });

  app.get("/api/podcast-episodes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid episode ID" });
      }

      const episode = await storage.getPodcastEpisodeById(id);
      if (!episode) {
        return res.status(404).json({ error: "Episode not found" });
      }

      res.json(episode);
    } catch (error) {
      console.error("Error fetching podcast episode:", error);
      res.status(500).json({ error: "Failed to fetch podcast episode" });
    }
  });

  app.post("/api/podcast-episodes", async (req, res) => {
    try {
      const validatedData = insertPodcastEpisodeSchema.parse(req.body);
      const episode = await storage.createPodcastEpisode(validatedData);
      res.json(episode);
    } catch (error) {
      console.error("Error creating podcast episode:", error);
      res.status(400).json({ error: "Invalid episode data" });
    }
  });

  // ========================================
  // Podcast Email Outreach API - Creator Dashboard
  // ========================================

  // Send initial podcast invite email
  app.post("/api/send-podcast-invite", async (req, res) => {
    try {
      const { guestId, personalizedMessage } = req.body;
      
      if (!guestId || !personalizedMessage) {
        return res.status(400).json({ error: "Guest ID and personalized message are required" });
      }

      // Get guest details
      const guest = await storage.getPodcastGuestById(guestId);
      if (!guest) {
        return res.status(404).json({ error: "Guest not found" });
      }

      if (!guest.email) {
        return res.status(400).json({ error: "Guest email not available" });
      }

      // Send the email
      const success = await emailService.sendPodcastInviteEmail(
        guest.email,
        guest.name,
        guest.expertise || "plant wisdom",
        personalizedMessage
      );

      if (success) {
        // Create outreach campaign record
        const campaign = await storage.createOutreachCampaign({
          guestId: guestId,
          campaignType: "initial_invite",
          subject: `🎙️ Podcast Invitation: Share Your ${guest.expertise || "plant wisdom"} Wisdom on EarthSong Movement Podcast`,
          emailTemplate: "initial_invite",
          sentAt: new Date(),
          responseType: "pending"
        });

        res.json({ 
          success: true, 
          message: "Podcast invite sent successfully!",
          campaignId: campaign.id
        });
      } else {
        res.status(500).json({ error: "Failed to send email" });
      }
    } catch (error) {
      console.error("Error sending podcast invite:", error);
      res.status(500).json({ error: "Failed to send podcast invite" });
    }
  });

  // Send follow-up email
  app.post("/api/send-follow-up", async (req, res) => {
    try {
      const { guestId, followUpMessage, originalSubject } = req.body;
      
      if (!guestId || !followUpMessage) {
        return res.status(400).json({ error: "Guest ID and follow-up message are required" });
      }

      // Get guest details
      const guest = await storage.getPodcastGuestById(guestId);
      if (!guest) {
        return res.status(404).json({ error: "Guest not found" });
      }

      if (!guest.email) {
        return res.status(400).json({ error: "Guest email not available" });
      }

      // Send the email
      const success = await emailService.sendPodcastFollowUpEmail(
        guest.email,
        guest.name,
        originalSubject || "Podcast Invitation",
        followUpMessage
      );

      if (success) {
        // Create outreach campaign record
        const campaign = await storage.createOutreachCampaign({
          guestId: guestId,
          campaignType: "follow_up",
          subject: `🌿 Following Up: ${originalSubject || "Podcast Invitation"}`,
          emailTemplate: "follow_up",
          sentAt: new Date(),
          responseType: "pending"
        });

        res.json({ 
          success: true, 
          message: "Follow-up email sent successfully!",
          campaignId: campaign.id
        });
      } else {
        res.status(500).json({ error: "Failed to send email" });
      }
    } catch (error) {
      console.error("Error sending follow-up email:", error);
      res.status(500).json({ error: "Failed to send follow-up email" });
    }
  });

  // Send interview confirmation email
  app.post("/api/send-interview-confirmation", async (req, res) => {
    try {
      const { guestId, interviewDate, interviewTime, zoomLink } = req.body;
      
      if (!guestId || !interviewDate || !interviewTime || !zoomLink) {
        return res.status(400).json({ error: "All interview details are required" });
      }

      // Get guest details
      const guest = await storage.getPodcastGuestById(guestId);
      if (!guest) {
        return res.status(404).json({ error: "Guest not found" });
      }

      if (!guest.email) {
        return res.status(400).json({ error: "Guest email not available" });
      }

      // Send the email
      const success = await emailService.sendInterviewConfirmationEmail(
        guest.email,
        guest.name,
        interviewDate,
        interviewTime,
        zoomLink
      );

      if (success) {
        // Create outreach campaign record
        const campaign = await storage.createOutreachCampaign({
          guestId: guestId,
          campaignType: "interview_confirmation",
          subject: `🎙️ Interview Confirmed: EarthSong Movement Podcast - ${interviewDate}`,
          emailTemplate: "interview_confirmation",
          sentAt: new Date(),
          responseType: "confirmed"
        });

        res.json({ 
          success: true, 
          message: "Interview confirmation sent successfully!",
          campaignId: campaign.id
        });
      } else {
        res.status(500).json({ error: "Failed to send email" });
      }
    } catch (error) {
      console.error("Error sending interview confirmation:", error);
      res.status(500).json({ error: "Failed to send interview confirmation" });
    }
  });

  app.put("/api/podcast-episodes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid episode ID" });
      }

      const validatedData = insertPodcastEpisodeSchema.partial().parse(req.body);
      const episode = await storage.updatePodcastEpisode(id, validatedData);
      res.json(episode);
    } catch (error) {
      console.error("Error updating podcast episode:", error);
      res.status(400).json({ error: "Invalid episode data" });
    }
  });

  // ========================================
  // Email Campaign Management - Creator Dashboard
  // ========================================
  
  // Get all email campaigns
  app.get("/api/email-campaigns", async (req, res) => {
    try {
      const campaigns = await storage.getAllEmailCampaigns();
      res.json(campaigns);
    } catch (error) {
      console.error("Error fetching email campaigns:", error);
      res.status(500).json({ error: "Failed to fetch email campaigns" });
    }
  });

  // Get single email campaign
  app.get("/api/email-campaigns/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid campaign ID" });
      }

      const campaign = await storage.getEmailCampaignById(id);
      if (!campaign) {
        return res.status(404).json({ error: "Email campaign not found" });
      }

      // Also get recipients for this campaign
      const recipients = await storage.getCampaignRecipients(id);
      res.json({ ...campaign, recipients });
    } catch (error) {
      console.error("Error fetching email campaign:", error);
      res.status(500).json({ error: "Failed to fetch email campaign" });
    }
  });

  // Create new email campaign
  app.post("/api/email-campaigns", async (req, res) => {
    try {
      const validatedData = insertEmailCampaignSchema.parse(req.body);
      const campaign = await storage.createEmailCampaign(validatedData);
      res.status(201).json(campaign);
    } catch (error) {
      console.error("Error creating email campaign:", error);
      res.status(400).json({ error: "Invalid campaign data" });
    }
  });

  // Update email campaign
  app.put("/api/email-campaigns/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid campaign ID" });
      }

      const validatedData = insertEmailCampaignSchema.partial().parse(req.body);
      const campaign = await storage.updateEmailCampaign(id, validatedData);
      res.json(campaign);
    } catch (error) {
      console.error("Error updating email campaign:", error);
      res.status(400).json({ error: "Invalid campaign data" });
    }
  });

  // Delete email campaign
  app.delete("/api/email-campaigns/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid campaign ID" });
      }

      await storage.deleteEmailCampaign(id);
      res.json({ message: "Email campaign deleted successfully" });
    } catch (error) {
      console.error("Error deleting email campaign:", error);
      res.status(500).json({ error: "Failed to delete email campaign" });
    }
  });

  // Get community segments for targeting
  app.get("/api/email-segments", async (req, res) => {
    try {
      const { type } = req.query;
      
      let segments: any = {};
      
      if (!type || type === 'challenge_participants') {
        segments.challengeParticipants = await storage.getChallengeParticipants();
      }
      
      if (!type || type === 'course_students') {
        segments.courseStudents = await storage.getCourseStudents();
      }
      
      if (!type || type === 'all_users') {
        segments.allUsers = await storage.getAllUsersForCampaign();
      }

      res.json(segments);
    } catch (error) {
      console.error("Error fetching email segments:", error);
      res.status(500).json({ error: "Failed to fetch email segments" });
    }
  });

  // Send/broadcast email campaign
  app.post("/api/email-campaigns/:id/send", async (req, res) => {
    try {
      const campaignId = parseInt(req.params.id);
      if (isNaN(campaignId)) {
        return res.status(400).json({ error: "Invalid campaign ID" });
      }

      const campaign = await storage.getEmailCampaignById(campaignId);
      if (!campaign) {
        return res.status(404).json({ error: "Email campaign not found" });
      }

      if (campaign.status === 'sent') {
        return res.status(400).json({ error: "Campaign already sent" });
      }

      // Get recipients based on segment type - supporting both user and contact segments
      let recipients: string[] = [];
      
      // Handle both old underscore format and new camelCase format from frontend
      const segmentType = campaign.segmentType;
      
      switch (segmentType) {
        case 'challenge_participants':
        case 'challengeParticipants': {
          const participants = await storage.getChallengeParticipants();
          recipients = participants.map(p => p.email);
          break;
        }
        case 'course_students':
        case 'courseStudents': {
          const students = await storage.getCourseStudents();
          recipients = students.map(s => s.email);
          break;
        }
        case 'all_users':
        case 'allUsers': {
          const users = await storage.getAllUsersForCampaign();
          recipients = users.map(u => u.email);
          break;
        }
        case 'allContacts': {
          const contacts = await storage.getAllContacts({ status: 'subscribed' });
          recipients = contacts.map((c: Contact) => c.email);
          break;
        }
        case 'allAudience': {
          // Merge all users and all imported contacts
          const users = await storage.getAllUsersForCampaign();
          const contacts = await storage.getAllContacts({ status: 'subscribed' });
          const userEmails = users.map(u => u.email);
          const contactEmails = contacts.map((c: Contact) => c.email);
          
          // Combine and deduplicate emails (case-insensitive)
          const allEmails = [...userEmails, ...contactEmails];
          recipients = Array.from(new Set(allEmails.map(email => email.toLowerCase())));
          break;
        }
        default: {
          // Handle tag-based segments like "tag:newsletter", "tag:leads", etc.
          if (typeof segmentType === 'string' && segmentType.startsWith('tag:')) {
            const tag = segmentType.substring(4); // Remove "tag:" prefix
            const contacts = await storage.getAllContacts({ tags: [tag], status: 'subscribed' });
            recipients = contacts.map((c: Contact) => c.email);
          } else {
            return res.status(400).json({ error: "Invalid segment type" });
          }
          break;
        }
      }

      // Deduplicate all recipients (case-insensitive) to prevent double sends
      recipients = Array.from(new Set(recipients.map(email => email.toLowerCase())));

      if (recipients.length === 0) {
        return res.status(400).json({ error: "No recipients found for this segment" });
      }

      // Update campaign status to sending
      await storage.updateEmailCampaign(campaignId, { 
        status: 'sending',
        recipientCount: recipients.length 
      } as any);

      // Send emails using broadcast service
      const results = await emailService.broadcastEmail(
        recipients,
        campaign.subject,
        campaign.htmlContent
      );

      // Update campaign with results
      await storage.updateEmailCampaign(campaignId, {
        status: 'sent',
        sentAt: new Date(),
        deliveredCount: results.success,
        recipientCount: recipients.length
      } as any);

      // Store individual recipient records
      for (const result of results.results) {
        await storage.createCampaignRecipient({
          campaignId,
          email: result.email,
          status: result.success ? 'sent' : 'failed',
          providerMessageId: result.messageId,
          sentAt: result.success ? new Date() : null,
          errorMessage: result.error
        });
      }

      res.json({
        message: "Campaign sent successfully!",
        totalRecipients: recipients.length,
        successful: results.success,
        failed: results.failed
      });

    } catch (error) {
      console.error("Error sending email campaign:", error);
      res.status(500).json({ error: "Failed to send email campaign" });
    }
  });

  // ========================================
  // Contact Management API - Imported Email Lists
  // ========================================

  // Get all contacts with optional filtering and pagination
  app.get("/api/contacts", async (req, res) => {
    try {
      const { tags, status, limit, offset } = req.query;
      
      const filters: any = {};
      if (status && typeof status === 'string') {
        filters.status = status;
      }
      if (tags && typeof tags === 'string') {
        filters.tags = tags.split(',');
      }
      
      // Add pagination support
      const limitNum = limit ? parseInt(limit as string) : undefined;
      const offsetNum = offset ? parseInt(offset as string) : 0;
      
      const contacts = await storage.getAllContacts(filters, limitNum, offsetNum);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  

  // Get contact by ID
  app.get("/api/contacts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid contact ID" });
      }
      
      const contact = await storage.getContactById(id);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      
      res.json(contact);
    } catch (error) {
      console.error("Error fetching contact:", error);
      res.status(500).json({ error: "Failed to fetch contact" });
    }
  });

  // Create new contact (or update if email already exists)
  app.post("/api/contacts", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const normalizedEmail = validatedData.email.toLowerCase();
      
      // Check if contact already exists
      let existing = await storage.getContactByEmail(normalizedEmail);
      
      if (existing) {
        // Update existing contact, merging tags
        const existingTags = existing.tags || [];
        const newTags = validatedData.tags || [];
        const mergedTags = Array.from(new Set([...existingTags, ...newTags]));
        
        const contact = await storage.updateContact(existing.id, {
          name: validatedData.name || existing.name,
          tags: mergedTags.length > 0 ? mergedTags : undefined,
          status: validatedData.status || existing.status,
          notes: validatedData.notes || existing.notes,
        });
        res.json({ ...contact, wasUpdated: true });
      } else {
        // Create new contact - handle race condition if another request created it
        try {
          const contact = await storage.createContact({
            ...validatedData,
            email: normalizedEmail
          });
          res.json({ ...contact, wasUpdated: false });
        } catch (createError: any) {
          // If unique constraint error, contact was created by another request - fetch and update it
          if (createError.code === 'P2002') {
            existing = await storage.getContactByEmail(normalizedEmail);
            if (existing) {
              const existingTags = existing.tags || [];
              const newTags = validatedData.tags || [];
              const mergedTags = Array.from(new Set([...existingTags, ...newTags]));
              
              const contact = await storage.updateContact(existing.id, {
                name: validatedData.name || existing.name,
                tags: mergedTags.length > 0 ? mergedTags : undefined,
                status: validatedData.status || existing.status,
                notes: validatedData.notes || existing.notes,
              });
              res.json({ ...contact, wasUpdated: true });
            } else {
              throw createError; // Re-throw if we can't find it
            }
          } else {
            throw createError; // Re-throw other errors
          }
        }
      }
    } catch (error: any) {
      console.error("Error creating/updating contact:", error);
      // Provide more specific error message
      if (error.code === 'P2002') {
        res.status(409).json({ error: "A contact with this email already exists" });
      } else {
        res.status(400).json({ error: error.message || "Invalid contact data" });
      }
    }
  });

  // Update contact
  app.put("/api/contacts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid contact ID" });
      }
      
      const updates = insertContactSchema.partial().parse(req.body);
      const contact = await storage.updateContact(id, updates);
      res.json(contact);
    } catch (error) {
      console.error("Error updating contact:", error);
      res.status(400).json({ error: "Failed to update contact" });
    }
  });

  // Delete contact
  app.delete("/api/contacts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid contact ID" });
      }
      
      await storage.deleteContact(id);
      res.json({ message: "Contact deleted successfully" });
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ error: "Failed to delete contact" });
    }
  });

  // Delete all contacts (for clearing test data)
  app.delete("/api/contacts", async (req, res) => {
    try {
      await storage.deleteAllContacts();
      res.json({ message: "All contacts deleted successfully" });
    } catch (error) {
      console.error("Error deleting all contacts:", error);
      res.status(500).json({ error: "Failed to delete all contacts" });
    }
  });

  // Bulk import contacts from CSV
  app.post("/api/contacts/import", async (req, res) => {
    try {
      const { contacts, fileName, tags } = req.body;
      
      if (!Array.isArray(contacts) || contacts.length === 0) {
        return res.status(400).json({ error: "No contacts provided for import" });
      }

      // Add common tags to all contacts
      const contactsWithTags = contacts.map(contact => ({
        ...contact,
        tags: [...(contact.tags || []), ...(tags || [])]
      }));

      // Validate all contacts
      const validatedContacts = contactsWithTags.map(contact => 
        insertContactSchema.parse(contact)
      );

      // Bulk upsert contacts
      const results = await storage.bulkUpsertContacts(validatedContacts);

      // Create import batch record
      const batch = await storage.createImportBatch({
        fileName: fileName || 'Unknown',
        source: 'csv',
        addedCount: results.added,
        updatedCount: results.updated,
        skippedCount: results.skipped,
        invalidCount: results.invalid,
        totalProcessed: contacts.length,
        tags: tags || [],
        createdBy: (req as any).user?.id
      });

      res.json({
        message: "Contacts imported successfully",
        ...results,
        batchId: batch.id
      });
    } catch (error) {
      console.error("Error importing contacts:", error);
      res.status(400).json({ error: "Failed to import contacts" });
    }
  });

  // Get import history
  app.get("/api/contacts/import-history", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const batches = await storage.getImportBatches(limit);
      res.json(batches);
    } catch (error) {
      console.error("Error fetching import history:", error);
      res.status(500).json({ error: "Failed to fetch import history" });
    }
  });

  // Get contacts count
  app.get("/api/contacts/count", async (req, res) => {
    try {
      const { tags, status } = req.query;
      
      const filters: any = {};
      if (status && typeof status === 'string') {
        filters.status = status;
      }
      if (tags && typeof tags === 'string') {
        filters.tags = tags.split(',');
      }
      
      const count = await storage.getContactsCount(filters);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching contacts count:", error);
      res.status(500).json({ error: "Failed to fetch contacts count" });
    }
  });

  // Secure unsubscribe contact with token verification
  app.post("/api/contacts/unsubscribe", async (req, res) => {
    try {
      const { email, token } = req.body;
      
      if (!email || typeof email !== 'string') {
        return res.status(400).json({ error: "Email address is required" });
      }
      
      if (!token || typeof token !== 'string') {
        return res.status(400).json({ error: "Valid unsubscribe token is required" });
      }
      
      // Import token service
      const { TokenService } = await import('./services/token.service.js');
      
      // Verify the token
      const tokenVerification = TokenService.verifyUnsubscribeToken(token, email);
      if (!tokenVerification || !tokenVerification.isValid) {
        return res.status(400).json({ error: "Invalid or expired unsubscribe token" });
      }
      
      // Proceed with unsubscribe
      await storage.unsubscribeContact(email);
      res.json({ message: "Successfully unsubscribed" });
    } catch (error) {
      console.error("Error unsubscribing contact:", error);
      res.status(500).json({ error: "Failed to unsubscribe" });
    }
  });

  // Extended email segments to include contacts
  app.get("/api/email-segments-extended", async (req, res) => {
    try {
      const segments: any = {};
      
      // Contact segments only for now
      segments.allContacts = await storage.getContactsCount({ status: 'subscribed' });
      segments.contactsByTag = {};
      
      // Get all unique tags
      const allContacts = await storage.getAllContacts({ status: 'subscribed' });
      const allTags = Array.from(new Set(allContacts.flatMap(c => c.tags || [])));
      
      // Count contacts by tag
      for (const tag of allTags) {
        segments.contactsByTag[tag] = await storage.getContactsCount({ 
          tags: [tag], 
          status: 'subscribed' 
        });
      }
      
      // User segments - return empty arrays for now
      segments.challengeParticipants = [];
      segments.courseStudents = [];
      segments.allUsers = [];
      
      res.json(segments);
    } catch (error) {
      console.error("Error fetching extended email segments:", error);
      res.status(500).json({ error: "Failed to fetch email segments" });
    }
  });

  // ========================================
  // Personal Outreach Campaign System - NEW
  // ========================================

  const { CampaignManager, defaultCampaignConfig } = await import('./lib/campaigns.js');
  const { sendEmail: sendCampaignEmail } = await import('./lib/email.js');

  // Initialize campaign manager
  const campaignManager = new CampaignManager(defaultCampaignConfig);

  // Send personal invite to contact
  app.post("/api/campaigns/send-invite", async (req, res) => {
    try {
      const { contactId, personalizedMessage, subject, callToAction } = req.body;
      
      if (!contactId || !personalizedMessage || !subject) {
        return res.status(400).json({ error: "Contact ID, message, and subject are required" });
      }

      // Get contact
      const contact = await storage.getContactById(contactId);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }

      // Check if contact is eligible (not unsubscribed, not archived)
      if (contact.status !== 'subscribed') {
        return res.status(400).json({ error: `Cannot send to contact with status: ${contact.status}` });
      }

      if (contact.isArchived) {
        return res.status(400).json({ error: "Cannot send to archived contact" });
      }

      // Render email HTML
      const html = await campaignManager.renderInviteEmail({
        contact,
        personalizedMessage,
        subject,
        callToAction,
        config: defaultCampaignConfig,
      });

      // Send email
      const result = await sendCampaignEmail({
        to: contact.email,
        from: 'EarthSong Movement <hello@earthsong.app>',
        replyTo: defaultCampaignConfig.replyToEmail,
        subject,
        html,
      });

      if (!result.success) {
        return res.status(500).json({ error: `Failed to send email: ${result.error}` });
      }

      // Update contact tracking
      await storage.updateContact(contact.id, {
        lastEmailSentAt: new Date(),
        campaignStage: 'initial',
      });

      res.json({
        success: true,
        messageId: result.messageId,
        message: 'Invite email sent successfully',
      });

    } catch (error) {
      console.error("Error sending invite:", error);
      res.status(500).json({ error: "Failed to send invite email" });
    }
  });

  // Send follow-up to contact
  app.post("/api/campaigns/send-followup", async (req, res) => {
    try {
      const { contactId, followUpMessage, originalSubject } = req.body;
      
      if (!contactId || !followUpMessage) {
        return res.status(400).json({ error: "Contact ID and follow-up message are required" });
      }

      // Get contact
      const contact = await storage.getContactById(contactId);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }

      // Check if follow-up is needed
      if (!campaignManager.shouldSendFollowUp(contact)) {
        return res.status(400).json({ 
          error: "Contact is not eligible for follow-up (replied, archived, or max follow-ups reached)" 
        });
      }

      const followUpNumber = (contact.followUpCount || 0) + 1;

      // Render email HTML
      const html = await campaignManager.renderFollowUpEmail({
        contact,
        followUpMessage,
        followUpNumber,
        originalSubject: originalSubject || 'Personal Invitation',
        config: defaultCampaignConfig,
      });

      // Send email
      const result = await sendCampaignEmail({
        to: contact.email,
        from: 'EarthSong Movement <hello@earthsong.app>',
        replyTo: defaultCampaignConfig.replyToEmail,
        subject: `🌿 Following Up: ${originalSubject || 'Personal Invitation'}`,
        html,
      });

      if (!result.success) {
        return res.status(500).json({ error: `Failed to send email: ${result.error}` });
      }

      // Update contact tracking
      const nextStage = campaignManager.getNextStage({ 
        ...contact, 
        followUpCount: followUpNumber 
      });

      await storage.updateContact(contact.id, {
        lastEmailSentAt: new Date(),
        followUpCount: followUpNumber,
        campaignStage: nextStage,
      });

      res.json({
        success: true,
        messageId: result.messageId,
        followUpNumber,
        message: 'Follow-up email sent successfully',
      });

    } catch (error) {
      console.error("Error sending follow-up:", error);
      res.status(500).json({ error: "Failed to send follow-up email" });
    }
  });

  // Get contacts needing follow-up
  app.get("/api/campaigns/pending-followups", async (req, res) => {
    try {
      const allContacts = await storage.getAllContacts({ status: 'subscribed' });
      
      const pendingFollowUps = allContacts.filter(contact => 
        campaignManager.shouldSendFollowUp(contact)
      );

      res.json({
        count: pendingFollowUps.length,
        contacts: pendingFollowUps,
      });

    } catch (error) {
      console.error("Error fetching pending follow-ups:", error);
      res.status(500).json({ error: "Failed to fetch pending follow-ups" });
    }
  });

  // Mark contact as replied (manual tracking, also available via webhook)
  app.post("/api/campaigns/mark-replied", async (req, res) => {
    try {
      const { contactId } = req.body;
      
      if (!contactId) {
        return res.status(400).json({ error: "Contact ID is required" });
      }

      await storage.updateContact(contactId, {
        lastRepliedAt: new Date(),
        campaignStage: 'replied',
      });

      res.json({ success: true, message: 'Contact marked as replied' });

    } catch (error) {
      console.error("Error marking contact as replied:", error);
      res.status(500).json({ error: "Failed to mark contact as replied" });
    }
  });

  // Archive contact (stop all campaigns)
  app.post("/api/campaigns/archive-contact", async (req, res) => {
    try {
      const { contactId } = req.body;
      
      if (!contactId) {
        return res.status(400).json({ error: "Contact ID is required" });
      }

      await storage.updateContact(contactId, {
        isArchived: true,
        campaignStage: 'archived',
      });

      res.json({ success: true, message: 'Contact archived' });

    } catch (error) {
      console.error("Error archiving contact:", error);
      res.status(500).json({ error: "Failed to archive contact" });
    }
  });

  // Resend Inbound Email Webhook
  // Receives email replies and updates contact records automatically
  // Note: When signature verification is added, switch to express.raw() middleware
  app.post("/api/campaigns/webhook/inbound", async (req, res) => {
    try {
      // Log the webhook payload for debugging
      logger.info('Resend inbound webhook received', { 
        headers: req.headers,
        bodyPreview: JSON.stringify(req.body).substring(0, 500)
      });

      // Parse the webhook payload
      // Note: Resend's inbound email webhook format may vary
      // Adjust based on actual Resend documentation
      // Body should already be parsed by express.json() middleware
      const payload = req.body;
      
      if (!payload || typeof payload !== 'object') {
        logger.warn('Resend webhook: invalid payload format', { body: req.body });
        return res.status(400).json({ error: 'Invalid payload format' });
      }

      // Verify webhook signature if Resend provides it
      // TODO: Add signature verification once Resend docs are available
      // const signature = req.headers['resend-signature'] as string;
      // if (!verifyResendSignature(signature, req.body)) {
      //   return res.status(401).json({ error: 'Invalid webhook signature' });
      // }

      // Extract email information from webhook payload
      // This structure may need adjustment based on Resend's actual payload format
      // Common field names to check: from, from_email, from.address, sender, etc.
      const fromEmail = payload.from?.email || 
                       payload.from?.address || 
                       payload.from_email || 
                       payload.from ||
                       payload.sender?.email ||
                       payload.sender;

      const subject = payload.subject || '';
      const messageId = payload.message_id || payload.id || payload.messageId;
      const timestamp = payload.created_at || payload.timestamp || payload.date || new Date();
      const textContent = payload.text || payload.body?.text || '';
      const htmlContent = payload.html || payload.body?.html || '';

      if (!fromEmail) {
        logger.warn('Resend webhook missing from email', { payload });
        return res.status(400).json({ error: 'Missing from email' });
      }

      // Find contact by email
      const contact = await storage.getContactByEmail(fromEmail);

      if (!contact) {
        logger.info('Resend webhook: email from unknown contact', { fromEmail, subject });
        // Still return 200 to acknowledge receipt (don't want Resend to retry)
        return res.status(200).json({ 
          success: true, 
          message: 'Webhook received but contact not found' 
        });
      }

      // Update contact record
      const replyPreview = textContent ? textContent.substring(0, 200) : '(no text content)';
      await storage.updateContact(contact.id, {
        lastRepliedAt: new Date(timestamp),
        campaignStage: 'replied',
        // Don't reset followUpCount - keep for analytics
        // Optionally update notes with reply preview
        notes: contact.notes ? 
          `${contact.notes}\n\n[Reply ${new Date(timestamp).toISOString()}] ${subject}: ${replyPreview}` :
          `[Reply ${new Date(timestamp).toISOString()}] ${subject}: ${replyPreview}`
      });

      logger.info('Contact marked as replied via webhook', {
        contactId: contact.id,
        email: fromEmail,
        subject,
        messageId,
      });

      // Return 200 to acknowledge receipt
      res.status(200).json({ 
        success: true,
        contactId: contact.id,
        email: fromEmail,
        message: 'Reply tracked successfully'
      });

    } catch (error) {
      logger.error('Error processing Resend inbound webhook', { 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Return 200 to prevent Resend from retrying
      // Log error for manual investigation
      res.status(200).json({ 
        success: false,
        error: 'Webhook processed but encountered an error'
      });
    }
  });

  // Serve attached assets (videos, images, etc.)
  app.use('/attached_assets', express.static('attached_assets'));

  const httpServer = createServer(app);
  return httpServer;
}
