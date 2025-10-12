import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar, index, uniqueIndex, jsonb, date } from "drizzle-orm/pg-core";
import { relations } from 'drizzle-orm';
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const plantGreetings = pgTable("plant_greetings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  day: integer("day").notNull(),
  plantNumber: integer("plant_number").notNull(),
  plantName: text("plant_name"), // Name/type of plant user is working with
  photoPath: text("photo_path"),
  reflection: text("reflection"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  locationName: text("location_name"),
  isLocationShared: boolean("is_location_shared").default(false),
  isPublic: boolean("is_public").default(true), // All reflections appear on map
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  // Performance indexes for common queries
  index("idx_plant_greetings_user_id").on(table.userId),
  index("idx_plant_greetings_created_at").on(table.createdAt),
  index("idx_plant_greetings_is_public").on(table.isPublic),
  index("idx_plant_greetings_location").on(table.latitude, table.longitude),
  index("idx_plant_greetings_user_day").on(table.userId, table.day),
]);

// Comments table for member-only commenting
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  greetingId: integer("greeting_id").references(() => plantGreetings.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  // Indexes for comment queries
  index("idx_comments_greeting_id").on(table.greetingId),
  index("idx_comments_user_id").on(table.userId),
  index("idx_comments_created_at").on(table.createdAt),
]);

// EarthSong Circles - Plant Attunement & Communication Sessions
export const earthSongCircles = pgTable("earthsong_circles", {
  id: serial("id").primaryKey(),
  hostId: integer("host_id").references(() => users.id).notNull(),
  hostName: text("host_name").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  focusArea: varchar("focus_area", { length: 100 }).notNull(), // Plant Communication, Tree Attunement, etc.
  availableDate: date("available_date").notNull(),
  availableTime: varchar("available_time", { length: 50 }).notNull(), // "2:00 PM - 3:00 PM EST"
  meetingType: varchar("meeting_type", { length: 20 }).default("video_call"), // video_call, phone, in_person
  contactEmail: varchar("contact_email", { length: 255 }).notNull(),
  maxParticipants: integer("max_participants").default(1), // Usually one-on-one
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Simple connection requests for plant attunement sessions
export const circleConnections = pgTable("circle_connections", {
  id: serial("id").primaryKey(),
  circleId: integer("circle_id").references(() => earthSongCircles.id).notNull(),
  requesterId: integer("requester_id").references(() => users.id).notNull(),
  requesterName: text("requester_name").notNull(),
  requesterEmail: varchar("requester_email", { length: 255 }).notNull(),
  personalMessage: text("personal_message"), // Optional message about their plant connection interest
  status: varchar("status", { length: 20 }).default("pending"), // pending, accepted, completed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const challengeProgress = pgTable("challenge_progress", {
  id: serial("id").primaryKey(),
  currentDay: integer("current_day").notNull().default(1),
  plantsGreeted: integer("plants_greeted").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  remindersEnabled: boolean("reminders_enabled").notNull().default(true),
  soundsEnabled: boolean("sounds_enabled").notNull().default(false),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for membership system
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  bio: text("bio"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: varchar("subscription_status", { length: 50 }).default("inactive"),
  subscriptionPlan: varchar("subscription_plan", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  // Performance indexes
  index("idx_users_email").on(table.email),
  index("idx_users_stripe_customer_id").on(table.stripeCustomerId),
  index("idx_users_subscription_status").on(table.subscriptionStatus),
  index("idx_users_created_at").on(table.createdAt),
]);

export const insertPlantGreetingSchema = createInsertSchema(plantGreetings).omit({
  id: true,
  createdAt: true,
});

export const insertChallengeProgressSchema = createInsertSchema(challengeProgress).omit({
  id: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertEarthSongCircleSchema = createInsertSchema(earthSongCircles).omit({
  id: true,
  createdAt: true,
});

export const insertCircleConnectionSchema = createInsertSchema(circleConnections).omit({
  id: true,
  createdAt: true,
});

// Plant Communication Calendar Availability
export const plantCalendarSlots = pgTable("plant_calendar_slots", {
  id: serial("id").primaryKey(),
  hostId: integer("host_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  hostName: varchar("host_name", { length: 255 }).notNull(),
  hostEmail: varchar("host_email", { length: 255 }).notNull(),
  date: varchar("date", { length: 20 }).notNull(), // YYYY-MM-DD format
  timeSlot: varchar("time_slot", { length: 50 }).notNull(), // e.g., "2:00 PM - 3:00 PM EST"
  topic: varchar("topic", { length: 255 }).notNull(),
  description: text("description"),
  maxParticipants: integer("max_participants").default(1), // Usually 1-on-1
  currentParticipants: integer("current_participants").default(0),
  isAvailable: boolean("is_available").default(true),
  meetingLink: varchar("meeting_link", { length: 500 }), // Zoom, Google Meet, etc.
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => [
  // Indexes for calendar queries
  index("idx_calendar_slots_host_id").on(table.hostId),
  index("idx_calendar_slots_date").on(table.date),
  index("idx_calendar_slots_available").on(table.isAvailable),
  index("idx_calendar_slots_date_available").on(table.date, table.isAvailable),
]);

export const insertPlantCalendarSlotSchema = createInsertSchema(plantCalendarSlots).omit({
  id: true,
  currentParticipants: true,
  createdAt: true,
  updatedAt: true
});

// Plant Communication Meeting Confirmations
export const plantMeetingConfirmations = pgTable("plant_meeting_confirmations", {
  id: serial("id").primaryKey(),
  slotId: integer("slot_id").references(() => plantCalendarSlots.id, { onDelete: "cascade" }).notNull(),
  participantId: integer("participant_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  participantName: varchar("participant_name", { length: 255 }).notNull(),
  participantEmail: varchar("participant_email", { length: 255 }).notNull(),
  personalMessage: text("personal_message"),
  status: varchar("status", { length: 50 }).default("confirmed"), // confirmed, cancelled
  confirmedAt: timestamp("confirmed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => [
  // Indexes for meeting confirmations
  index("idx_meeting_confirmations_slot_id").on(table.slotId),
  index("idx_meeting_confirmations_participant_id").on(table.participantId),
  index("idx_meeting_confirmations_status").on(table.status),
]);

export const insertPlantMeetingConfirmationSchema = createInsertSchema(plantMeetingConfirmations).omit({
  id: true,
  confirmedAt: true,
  createdAt: true
});

// Group Map Feature Tables
export const groups = pgTable("groups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  groupType: varchar("group_type", { length: 50 }).notNull().default("community"), // classroom, community, herbal_study, scouts
  privacyLevel: varchar("privacy_level", { length: 20 }).notNull().default("private"), // private, public
  inviteCode: varchar("invite_code", { length: 10 }).unique(), // Simple 6-10 character code for joining
  createdBy: integer("created_by").references(() => users.id, { onDelete: "cascade" }).notNull(),
  settings: jsonb("settings").default({}), // Auto-approve members, content guidelines, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  // Performance indexes for group queries
  index("idx_groups_created_by").on(table.createdBy),
  index("idx_groups_invite_code").on(table.inviteCode),
  index("idx_groups_group_type").on(table.groupType),
  index("idx_groups_privacy_level").on(table.privacyLevel),
  index("idx_groups_is_active").on(table.isActive),
]);

export const groupMemberships = pgTable("group_memberships", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => groups.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("member"), // leader, moderator, member
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, pending, inactive
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  invitedBy: integer("invited_by").references(() => users.id, { onDelete: "set null" }),
}, (table) => [
  // Performance indexes for membership queries
  index("idx_group_memberships_group_id").on(table.groupId),
  index("idx_group_memberships_user_id").on(table.userId),
  index("idx_group_memberships_role").on(table.role),
  index("idx_group_memberships_status").on(table.status),
  // Unique constraint to prevent duplicate memberships
  uniqueIndex("unique_group_user_membership").on(table.groupId, table.userId),
]);

export const groupPosts = pgTable("group_posts", {
  id: serial("id").primaryKey(),
  plantGreetingId: integer("plant_greeting_id").references(() => plantGreetings.id, { onDelete: "cascade" }).notNull(),
  groupId: integer("group_id").references(() => groups.id, { onDelete: "cascade" }).notNull(),
  approvalStatus: varchar("approval_status", { length: 20 }).notNull().default("pending"), // pending, approved, rejected
  sharedGlobally: boolean("shared_globally").default(false), // Whether also shared to world map
  moderatedBy: integer("moderated_by").references(() => users.id, { onDelete: "set null" }),
  moderatedAt: timestamp("moderated_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  // Performance indexes for group posts
  index("idx_group_posts_plant_greeting_id").on(table.plantGreetingId),
  index("idx_group_posts_group_id").on(table.groupId),
  index("idx_group_posts_approval_status").on(table.approvalStatus),
  index("idx_group_posts_shared_globally").on(table.sharedGlobally),
  index("idx_group_posts_moderated_by").on(table.moderatedBy),
  // Unique constraint to prevent duplicate posts in groups
  uniqueIndex("unique_greeting_group_post").on(table.plantGreetingId, table.groupId),
]);

// Course System Tables
export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  instructorId: integer("instructor_id").references(() => users.id).notNull(),
  instructorName: varchar("instructor_name", { length: 255 }).notNull(),
  totalWeeks: integer("total_weeks").notNull().default(12), // Default 12-week course
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").references(() => courses.id).notNull(),
  weekNumber: integer("week_number").notNull(), // 1, 2, 3, etc.
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(), // Rich text content
  videoUrl: varchar("video_url", { length: 500 }), // Optional video
  resources: text("resources"), // JSON string of additional resources
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const courseEnrollments = pgTable("course_enrollments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  courseId: integer("course_id").references(() => courses.id).notNull(),
  enrolledAt: timestamp("enrolled_at").defaultNow().notNull(),
  currentWeek: integer("current_week").default(1), // Track student's progress
  isActive: boolean("is_active").default(true),
});

export const lessonDiscussions = pgTable("lesson_discussions", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  userName: varchar("user_name", { length: 255 }).notNull(),
  content: text("content").notNull(),
  parentId: integer("parent_id"), // For threaded replies - self-reference
  isInstructorPost: boolean("is_instructor_post").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const studentProgress = pgTable("student_progress", {
  id: serial("id").primaryKey(),
  enrollmentId: integer("enrollment_id").references(() => courseEnrollments.id).notNull(),
  lessonId: integer("lesson_id").references(() => lessons.id).notNull(),
  weekNumber: integer("week_number").notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(), // When lesson became available
  viewedAt: timestamp("viewed_at"), // When student first viewed
  completedAt: timestamp("completed_at"), // When marked complete
  notes: text("notes"), // Student's personal notes
});

// Insert schemas for course system
export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseEnrollmentSchema = createInsertSchema(courseEnrollments).omit({
  id: true,
  enrolledAt: true,
});

export const insertLessonDiscussionSchema = createInsertSchema(lessonDiscussions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentProgressSchema = createInsertSchema(studentProgress).omit({
  id: true,
  unlockedAt: true,
});

// Group system insert schemas
export const insertGroupSchema = createInsertSchema(groups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGroupMembershipSchema = createInsertSchema(groupMemberships).omit({
  id: true,
  joinedAt: true,
});

export const insertGroupPostSchema = createInsertSchema(groupPosts).omit({
  id: true,
  createdAt: true,
});

export const registerUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  bio: z.string().optional(),
});

export const loginUserSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

// Database Relations for enhanced querying

export const usersRelations = relations(users, ({ many }) => ({
  plantGreetings: many(plantGreetings),
  comments: many(comments),
  hostedCircles: many(earthSongCircles),
  circleConnections: many(circleConnections),
  calendarSlots: many(plantCalendarSlots),
  meetingConfirmations: many(plantMeetingConfirmations),
  courseEnrollments: many(courseEnrollments),
  lessonDiscussions: many(lessonDiscussions),
  createdGroups: many(groups),
  groupMemberships: many(groupMemberships),
}));

export const plantGreetingsRelations = relations(plantGreetings, ({ one, many }) => ({
  user: one(users, {
    fields: [plantGreetings.userId],
    references: [users.id],
  }),
  comments: many(comments),
  groupPosts: many(groupPosts),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  greeting: one(plantGreetings, {
    fields: [comments.greetingId],
    references: [plantGreetings.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
}));

export const earthSongCirclesRelations = relations(earthSongCircles, ({ one, many }) => ({
  host: one(users, {
    fields: [earthSongCircles.hostId],
    references: [users.id],
  }),
  connections: many(circleConnections),
}));

export const circleConnectionsRelations = relations(circleConnections, ({ one }) => ({
  circle: one(earthSongCircles, {
    fields: [circleConnections.circleId],
    references: [earthSongCircles.id],
  }),
  requester: one(users, {
    fields: [circleConnections.requesterId],
    references: [users.id],
  }),
}));

export const plantCalendarSlotsRelations = relations(plantCalendarSlots, ({ one, many }) => ({
  host: one(users, {
    fields: [plantCalendarSlots.hostId],
    references: [users.id],
  }),
  confirmations: many(plantMeetingConfirmations),
}));

export const plantMeetingConfirmationsRelations = relations(plantMeetingConfirmations, ({ one }) => ({
  slot: one(plantCalendarSlots, {
    fields: [plantMeetingConfirmations.slotId],
    references: [plantCalendarSlots.id],
  }),
  participant: one(users, {
    fields: [plantMeetingConfirmations.participantId],
    references: [users.id],
  }),
}));

// Group relations
export const groupsRelations = relations(groups, ({ one, many }) => ({
  creator: one(users, {
    fields: [groups.createdBy],
    references: [users.id],
  }),
  memberships: many(groupMemberships),
  posts: many(groupPosts),
}));

export const groupMembershipsRelations = relations(groupMemberships, ({ one }) => ({
  group: one(groups, {
    fields: [groupMemberships.groupId],
    references: [groups.id],
  }),
  user: one(users, {
    fields: [groupMemberships.userId],
    references: [users.id],
  }),
  inviter: one(users, {
    fields: [groupMemberships.invitedBy],
    references: [users.id],
  }),
}));

export const groupPostsRelations = relations(groupPosts, ({ one }) => ({
  plantGreeting: one(plantGreetings, {
    fields: [groupPosts.plantGreetingId],
    references: [plantGreetings.id],
  }),
  group: one(groups, {
    fields: [groupPosts.groupId],
    references: [groups.id],
  }),
  moderator: one(users, {
    fields: [groupPosts.moderatedBy],
    references: [users.id],
  }),
}));

export type InsertPlantGreeting = z.infer<typeof insertPlantGreetingSchema>;
export type PlantGreeting = typeof plantGreetings.$inferSelect;
export type InsertChallengeProgress = z.infer<typeof insertChallengeProgressSchema>;
export type ChallengeProgress = typeof challengeProgress.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type RegisterUser = z.infer<typeof registerUserSchema>;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertEarthSongCircle = z.infer<typeof insertEarthSongCircleSchema>;
export type EarthSongCircle = typeof earthSongCircles.$inferSelect;
export type InsertCircleConnection = z.infer<typeof insertCircleConnectionSchema>;
export type CircleConnection = typeof circleConnections.$inferSelect;
export type PlantCalendarSlot = typeof plantCalendarSlots.$inferSelect;
export type InsertPlantCalendarSlot = z.infer<typeof insertPlantCalendarSlotSchema>;
export type PlantMeetingConfirmation = typeof plantMeetingConfirmations.$inferSelect;
export type InsertPlantMeetingConfirmation = z.infer<typeof insertPlantMeetingConfirmationSchema>;

// Course system types
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type CourseEnrollment = typeof courseEnrollments.$inferSelect;
export type InsertCourseEnrollment = z.infer<typeof insertCourseEnrollmentSchema>;
export type LessonDiscussion = typeof lessonDiscussions.$inferSelect;
export type InsertLessonDiscussion = z.infer<typeof insertLessonDiscussionSchema>;
export type StudentProgress = typeof studentProgress.$inferSelect;
export type InsertStudentProgress = z.infer<typeof insertStudentProgressSchema>;

// Group system types
export type Group = typeof groups.$inferSelect;
export type InsertGroup = z.infer<typeof insertGroupSchema>;
export type GroupMembership = typeof groupMemberships.$inferSelect;
export type InsertGroupMembership = z.infer<typeof insertGroupMembershipSchema>;
export type GroupPost = typeof groupPosts.$inferSelect;
export type InsertGroupPost = z.infer<typeof insertGroupPostSchema>;

// Podcast Management Tables for Creator Dashboard

// Podcast guests database for outreach and partnership management
export const podcastGuests = pgTable("podcast_guests", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  website: varchar("website", { length: 500 }),
  bio: text("bio"),
  expertise: text("expertise"), // Areas of expertise (comma-separated or JSON)
  socialLinks: text("social_links"), // JSON object for social media links
  contactSource: varchar("contact_source", { length: 100 }), // Where we found their contact info
  status: varchar("status", { length: 50 }).default("prospect"), // prospect, contacted, scheduled, recorded, published
  priority: varchar("priority", { length: 20 }).default("medium"), // high, medium, low
  notes: text("notes"), // Strategic notes about the guest
  partnershipPotential: varchar("partnership_potential", { length: 50 }).default("unknown"), // high, medium, low, none, unknown
  customAppIdea: text("custom_app_idea"), // Notes about potential custom app version for them
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_podcast_guests_status").on(table.status),
  index("idx_podcast_guests_priority").on(table.priority),
  index("idx_podcast_guests_partnership_potential").on(table.partnershipPotential),
  index("idx_podcast_guests_created_at").on(table.createdAt),
]);

// Outreach campaigns and email sequences
export const outreachCampaigns = pgTable("outreach_campaigns", {
  id: serial("id").primaryKey(),
  guestId: integer("guest_id").references(() => podcastGuests.id, { onDelete: "cascade" }).notNull(),
  campaignType: varchar("campaign_type", { length: 50 }).notNull(), // initial_contact, follow_up, partnership_offer, etc.
  subject: varchar("subject", { length: 255 }).notNull(),
  emailTemplate: text("email_template").notNull(),
  personalizedMessage: text("personalized_message"), // Customized version for this specific guest
  sentAt: timestamp("sent_at"),
  openedAt: timestamp("opened_at"),
  respondedAt: timestamp("responded_at"),
  response: text("response"), // Their actual response
  responseType: varchar("response_type", { length: 50 }), // positive, negative, neutral, no_response
  followUpScheduled: timestamp("follow_up_scheduled"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_outreach_campaigns_guest_id").on(table.guestId),
  index("idx_outreach_campaigns_sent_at").on(table.sentAt),
  index("idx_outreach_campaigns_response_type").on(table.responseType),
  index("idx_outreach_campaigns_follow_up").on(table.followUpScheduled),
]);

// Podcast episodes and recordings
export const podcastEpisodes = pgTable("podcast_episodes", {
  id: serial("id").primaryKey(),
  guestId: integer("guest_id").references(() => podcastGuests.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  scheduledDate: timestamp("scheduled_date"),
  recordedDate: timestamp("recorded_date"),
  publishDate: timestamp("publish_date"),
  duration: integer("duration"), // Length in minutes
  recordingUrl: varchar("recording_url", { length: 500 }),
  publishUrl: varchar("publish_url", { length: 500 }), // Where it's published
  showNotes: text("show_notes"),
  keyTakeaways: text("key_takeaways"), // For community content
  followUpActions: text("follow_up_actions"), // Post-recording tasks
  status: varchar("status", { length: 50 }).default("planned"), // planned, scheduled, recorded, edited, published
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_podcast_episodes_guest_id").on(table.guestId),
  index("idx_podcast_episodes_status").on(table.status),
  index("idx_podcast_episodes_scheduled_date").on(table.scheduledDate),
  index("idx_podcast_episodes_publish_date").on(table.publishDate),
]);

// Community email campaigns for broadcasting to segments
export const emailCampaigns = pgTable("email_campaigns", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  htmlContent: text("html_content").notNull(),
  segmentType: varchar("segment_type", { length: 50 }).notNull(), // 'all_users', 'challenge_participants', 'course_students', 'geographic', 'influencer_source'
  segmentFilters: jsonb("segment_filters"), // Additional filtering criteria
  status: varchar("status", { length: 20 }).default("draft"), // 'draft', 'scheduled', 'sending', 'sent', 'failed'
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  recipientCount: integer("recipient_count").default(0),
  deliveredCount: integer("delivered_count").default(0),
  openedCount: integer("opened_count").default(0),
  clickedCount: integer("clicked_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_email_campaigns_status").on(table.status),
  index("idx_email_campaigns_segment_type").on(table.segmentType),
  index("idx_email_campaigns_created_at").on(table.createdAt),
]);

// Track individual campaign recipients for detailed analytics
export const emailCampaignRecipients = pgTable("email_campaign_recipients", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").references(() => emailCampaigns.id, { onDelete: "cascade" }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }), // Nullable for non-registered users
  status: varchar("status", { length: 20 }).default("pending"), // 'pending', 'sent', 'delivered', 'opened', 'clicked', 'bounced'
  providerMessageId: varchar("provider_message_id", { length: 255 }), // Resend message ID for tracking
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  openedAt: timestamp("opened_at"),
  clickedAt: timestamp("clicked_at"),
  errorMessage: text("error_message"),
}, (table) => [
  index("idx_email_campaign_recipients_campaign_id").on(table.campaignId),
  index("idx_email_campaign_recipients_email").on(table.email),
  index("idx_email_campaign_recipients_user_id").on(table.userId),
]);

// Contacts table for imported email addresses
export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  name: varchar("name", { length: 255 }),
  tags: text("tags").array().default([]), // Array of string tags for segmentation
  status: varchar("status", { length: 50 }).default("subscribed"), // 'subscribed', 'unsubscribed', 'bounced', 'complained'
  source: varchar("source", { length: 50 }).default("import"), // 'import', 'manual', 'integration'
  notes: text("notes"),
  unsubscribedAt: timestamp("unsubscribed_at"),
  
  // Campaign engagement tracking fields
  lastEmailSentAt: timestamp("last_email_sent_at"),
  lastEmailOpenedAt: timestamp("last_email_opened_at"),
  lastRepliedAt: timestamp("last_replied_at"),
  followUpCount: integer("follow_up_count").default(0),
  isArchived: boolean("is_archived").default(false),
  campaignStage: varchar("campaign_stage", { length: 50 }).default("initial"), // 'initial', 'follow_up_1', 'follow_up_2', 'replied', 'archived'
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_contacts_email").on(table.email),
  index("idx_contacts_status").on(table.status),
  index("idx_contacts_source").on(table.source),
  index("idx_contacts_created_at").on(table.createdAt),
  index("idx_contacts_campaign_stage").on(table.campaignStage),
]);

// Contact import batches for tracking bulk imports
export const contactImportBatches = pgTable("contact_import_batches", {
  id: serial("id").primaryKey(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  source: varchar("source", { length: 50 }).default("csv"), // 'csv', 'api', 'manual'
  addedCount: integer("added_count").default(0),
  updatedCount: integer("updated_count").default(0),
  skippedCount: integer("skipped_count").default(0),
  invalidCount: integer("invalid_count").default(0),
  totalProcessed: integer("total_processed").default(0),
  createdBy: integer("created_by").references(() => users.id),
  tags: text("tags").array().default([]), // Tags applied to contacts in this batch
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_contact_import_batches_created_by").on(table.createdBy),
  index("idx_contact_import_batches_source").on(table.source),
  index("idx_contact_import_batches_created_at").on(table.createdAt),
]);

// Insert schemas for podcast management
export const insertPodcastGuestSchema = createInsertSchema(podcastGuests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOutreachCampaignSchema = createInsertSchema(outreachCampaigns).omit({
  id: true,
  createdAt: true,
});

export const insertPodcastEpisodeSchema = createInsertSchema(podcastEpisodes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Insert schemas for email campaigns
export const insertEmailCampaignSchema = createInsertSchema(emailCampaigns).omit({
  id: true,
  createdAt: true,
  recipientCount: true,
  deliveredCount: true,
  openedCount: true,
  clickedCount: true,
});

export const insertEmailCampaignRecipientSchema = createInsertSchema(emailCampaignRecipients).omit({
  id: true,
});

// Insert schemas for contacts
export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContactImportBatchSchema = createInsertSchema(contactImportBatches).omit({
  id: true,
  createdAt: true,
});

// Relations for podcast management
export const podcastGuestsRelations = relations(podcastGuests, ({ many }) => ({
  outreachCampaigns: many(outreachCampaigns),
  episodes: many(podcastEpisodes),
}));

export const outreachCampaignsRelations = relations(outreachCampaigns, ({ one }) => ({
  guest: one(podcastGuests, {
    fields: [outreachCampaigns.guestId],
    references: [podcastGuests.id],
  }),
}));

export const podcastEpisodesRelations = relations(podcastEpisodes, ({ one }) => ({
  guest: one(podcastGuests, {
    fields: [podcastEpisodes.guestId],
    references: [podcastGuests.id],
  }),
}));

// Types for podcast management
export type PodcastGuest = typeof podcastGuests.$inferSelect;
export type InsertPodcastGuest = z.infer<typeof insertPodcastGuestSchema>;
export type OutreachCampaign = typeof outreachCampaigns.$inferSelect;
export type InsertOutreachCampaign = z.infer<typeof insertOutreachCampaignSchema>;
export type PodcastEpisode = typeof podcastEpisodes.$inferSelect;
export type InsertPodcastEpisode = z.infer<typeof insertPodcastEpisodeSchema>;

// Types for email campaigns
export type EmailCampaign = typeof emailCampaigns.$inferSelect;
export type InsertEmailCampaign = z.infer<typeof insertEmailCampaignSchema>;
export type EmailCampaignRecipient = typeof emailCampaignRecipients.$inferSelect;
export type InsertEmailCampaignRecipient = z.infer<typeof insertEmailCampaignRecipientSchema>;

// Types for contacts
export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type ContactImportBatch = typeof contactImportBatches.$inferSelect;
export type InsertContactImportBatch = z.infer<typeof insertContactImportBatchSchema>;
