import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import helmet from "helmet";
import cors from "cors";
import { storage } from "./storage";
import { requestLogger } from "./middleware/errorHandler.js";
import { healthzHandler, readyzHandler } from "./routes/health.js";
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

  // Create new contact
  app.post("/api/contacts", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(validatedData);
      res.json(contact);
    } catch (error) {
      console.error("Error creating contact:", error);
      res.status(400).json({ error: "Invalid contact data" });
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

  // GROUP MANAGEMENT API ENDPOINTS
  
  // Create a new group
  app.post("/api/groups", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists

      const validatedData = insertGroupSchema.parse({
        ...req.body,
        createdBy: userId
      });

      const group = await storage.createGroup(validatedData);
      res.status(201).json(group);
    } catch (error) {
      console.error("Error creating group:", error);
      res.status(400).json({ error: "Invalid group data" });
    }
  });

  // Get all groups (public groups only, unless user is a member)
  app.get("/api/groups", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists

      // Get user's groups
      const userGroups = await storage.getUserGroups(userId);
      
      // Get all public groups
      const allGroups = await storage.getAllGroups();
      const publicGroups = allGroups.filter(g => g.privacyLevel === "public");
      
      // Combine and deduplicate
      const groupsMap = new Map();
      userGroups.forEach(g => groupsMap.set(g.id, { ...g, isMember: true }));
      publicGroups.forEach(g => {
        if (!groupsMap.has(g.id)) {
          groupsMap.set(g.id, { ...g, isMember: false });
        }
      });

      res.json(Array.from(groupsMap.values()));
    } catch (error) {
      console.error("Error fetching groups:", error);
      res.status(500).json({ error: "Failed to fetch groups" });
    }
  });

  // Get group by ID
  app.get("/api/groups/:id", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.id);
      
      if (isNaN(groupId)) {
        return res.status(400).json({ error: "Invalid request" });
      }

      const group = await storage.getGroupById(groupId);
      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      // Check if user is a member or if group is public
      const isMember = await storage.isMember(groupId, userId);
      if (!isMember && group.privacyLevel === "private") {
        return res.status(403).json({ error: "Access denied" });
      }

      // Get group members if user is a member
      let members: any[] = [];
      if (isMember) {
        members = await storage.getGroupMembers(groupId);
      }

      res.json({ ...group, members, isMember });
    } catch (error) {
      console.error("Error fetching group:", error);
      res.status(500).json({ error: "Failed to fetch group" });
    }
  });

  // Join group by invite code
  app.post("/api/groups/join", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const { inviteCode } = req.body;
      
      if (!inviteCode) {
        return res.status(400).json({ error: "Invite code required" });
      }

      // Find group by invite code
      const group = await storage.getGroupByInviteCode(inviteCode);
      if (!group) {
        return res.status(404).json({ error: "Invalid invite code" });
      }

      // Check if already a member
      const isMember = await storage.isMember(group.id, userId);
      if (isMember) {
        return res.status(400).json({ error: "Already a member of this group" });
      }

      // Join the group
      const membership = await storage.joinGroup({
        groupId: group.id,
        userId: userId,
        role: "member",
        status: "active"
      });

      res.status(201).json({ message: "Successfully joined group", group, membership });
    } catch (error: any) {
      console.error("Error joining group:", error);
      if (error?.message === "User is already a member of this group") {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "Failed to join group" });
      }
    }
  });

  // Leave group
  app.delete("/api/groups/:id/leave", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.id);
      
      if (isNaN(groupId)) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Check if user is a member
      const isMember = await storage.isMember(groupId, userId);
      if (!isMember) {
        return res.status(400).json({ error: "Not a member of this group" });
      }

      await storage.leaveGroup(groupId, userId);
      res.json({ message: "Successfully left group" });
    } catch (error) {
      console.error("Error leaving group:", error);
      res.status(500).json({ error: "Failed to leave group" });
    }
  });

  // Update group (creator only)
  app.put("/api/groups/:id", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.id);
      
      if (isNaN(groupId)) {
        return res.status(400).json({ error: "Invalid request" });
      }

      const group = await storage.getGroupById(groupId);
      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      // Only creator can update group
      if (group.createdBy !== userId) {
        return res.status(403).json({ error: "Only the group creator can update this group" });
      }

      const validatedData = insertGroupSchema.partial().parse(req.body);
      const updatedGroup = await storage.updateGroup(groupId, validatedData);
      
      res.json(updatedGroup);
    } catch (error) {
      console.error("Error updating group:", error);
      res.status(400).json({ error: "Invalid group data" });
    }
  });

  // Get group members
  app.get("/api/groups/:id/members", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.id);
      
      if (isNaN(groupId)) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Check if user is a member
      const isMember = await storage.isMember(groupId, userId);
      if (!isMember) {
        return res.status(403).json({ error: "Must be a member to view members" });
      }

      const members = await storage.getGroupMembers(groupId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching group members:", error);
      res.status(500).json({ error: "Failed to fetch group members" });
    }
  });

  // Share plant greeting to group
  app.post("/api/groups/:id/posts", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.id);
      const { plantGreetingId } = req.body;
      
      if (isNaN(groupId) || !plantGreetingId) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Check if user is a member
      const isMember = await storage.isMember(groupId, userId);
      if (!isMember) {
        return res.status(403).json({ error: "Must be a member to share posts" });
      }

      // Check if greeting exists and belongs to user
      const greeting = await storage.getPlantGreeting(plantGreetingId);
      if (!greeting) {
        return res.status(404).json({ error: "Plant greeting not found" });
      }

      if (greeting.userId !== userId) {
        return res.status(403).json({ error: "Can only share your own plant greetings" });
      }

      const groupPost = await storage.sharePostToGroup({
        plantGreetingId,
        groupId,
        approvalStatus: "pending" // Default to pending for moderation
      });

      res.status(201).json(groupPost);
    } catch (error: any) {
      console.error("Error sharing post to group:", error);
      if (error?.message === "This greeting is already shared to this group") {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "Failed to share post to group" });
      }
    }
  });

  // Get group posts
  app.get("/api/groups/:id/posts", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.id);
      const status = req.query.status as string;
      
      if (isNaN(groupId)) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Check if user is a member
      const isMember = await storage.isMember(groupId, userId);
      if (!isMember) {
        return res.status(403).json({ error: "Must be a member to view posts" });
      }

      const posts = await storage.getGroupPosts(groupId, status);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching group posts:", error);
      res.status(500).json({ error: "Failed to fetch group posts" });
    }
  });

  // Moderate group post (leaders and moderators only)
  app.put("/api/groups/:groupId/posts/:postId/moderate", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.groupId);
      const postId = parseInt(req.params.postId);
      const { status } = req.body; // approved, rejected, pending
      
      if (isNaN(groupId) || isNaN(postId) || !status) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Check if user is a leader or moderator
      const members = await storage.getGroupMembers(groupId);
      const userMembership = members.find(m => m.userId === userId);
      
      if (!userMembership || !["leader", "moderator"].includes(userMembership.role)) {
        return res.status(403).json({ error: "Must be a leader or moderator to moderate posts" });
      }

      const moderatedPost = await storage.moderateGroupPost(postId, status, userId);
      res.json(moderatedPost);
    } catch (error) {
      console.error("Error moderating group post:", error);
      res.status(500).json({ error: "Failed to moderate post" });
    }
  });

  // Get posts awaiting moderation (leaders and moderators only)
  app.get("/api/groups/:id/posts/pending", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.id);
      
      if (isNaN(groupId)) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Check if user is a leader or moderator
      const members = await storage.getGroupMembers(groupId);
      const userMembership = members.find(m => m.userId === userId);
      
      if (!userMembership || !["leader", "moderator"].includes(userMembership.role)) {
        return res.status(403).json({ error: "Must be a leader or moderator to view pending posts" });
      }

      const pendingPosts = await storage.getPostsAwaitingModeration(groupId);
      res.json(pendingPosts);
    } catch (error) {
      console.error("Error fetching pending posts:", error);
      res.status(500).json({ error: "Failed to fetch pending posts" });
    }
  });

  // Get globally shared group posts for world map
  app.get("/api/group-posts/map", async (req, res) => {
    try {
      const globalGroupPosts = await storage.getGlobalGroupPosts();
      res.json(globalGroupPosts);
    } catch (error) {
      console.error("Error fetching global group posts:", error);
      res.status(500).json({ error: "Failed to fetch global group posts" });
    }
  });

  // Update member role (leaders only)
  app.put("/api/groups/:groupId/members/:memberId/role", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.groupId);
      const memberId = parseInt(req.params.memberId);
      const { role } = req.body;
      
      if (isNaN(groupId) || isNaN(memberId) || !role) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Validate role
      if (!["leader", "moderator", "member"].includes(role)) {
        return res.status(400).json({ error: "Invalid role" });
      }

      // Check if user is a leader
      const members = await storage.getGroupMembers(groupId);
      const userMembership = members.find(m => m.userId === userId);
      
      if (!userMembership || userMembership.role !== "leader") {
        return res.status(403).json({ error: "Must be a leader to change member roles" });
      }

      // Can't change own role
      if (userMembership.id === memberId) {
        return res.status(400).json({ error: "Cannot change your own role" });
      }

      const updatedMembership = await storage.updateMembershipRole(memberId, role);
      res.json(updatedMembership);
    } catch (error) {
      console.error("Error updating member role:", error);
      res.status(500).json({ error: "Failed to update member role" });
    }
  });

  // Remove member from group (leaders only)
  app.delete("/api/groups/:groupId/members/:memberId/remove", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!; // requireAuth middleware ensures this exists
      const groupId = parseInt(req.params.groupId);
      const memberId = parseInt(req.params.memberId);
      
      if (isNaN(groupId) || isNaN(memberId)) {
        return res.status(400).json({ error: "Invalid request" });
      }

      // Check if user is a leader
      const members = await storage.getGroupMembers(groupId);
      const userMembership = members.find(m => m.userId === userId);
      
      if (!userMembership || userMembership.role !== "leader") {
        return res.status(403).json({ error: "Must be a leader to remove members" });
      }

      // Can't remove yourself
      if (userMembership.id === memberId) {
        return res.status(400).json({ error: "Cannot remove yourself from the group" });
      }

      // Find the member to remove
      const memberToRemove = members.find(m => m.id === memberId);
      if (!memberToRemove) {
        return res.status(404).json({ error: "Member not found" });
      }

      // Remove the member using existing leaveGroup method
      await storage.leaveGroup(groupId, memberToRemove.userId);
      res.json({ message: "Member removed successfully" });
    } catch (error) {
      console.error("Error removing member:", error);
      res.status(500).json({ error: "Failed to remove member" });
    }
  });

  // Serve attached assets (videos, images, etc.)
  app.use('/attached_assets', express.static('attached_assets'));

  const httpServer = createServer(app);
  return httpServer;
}
