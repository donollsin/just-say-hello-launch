import { 
  PlantGreeting, 
  ChallengeProgress, 
  InsertPlantGreeting, 
  InsertChallengeProgress, 
  User, 
  InsertUser, 
  Comment, 
  InsertComment,
  EarthSongCircle,
  InsertEarthSongCircle,
  CircleConnection,
  InsertCircleConnection,
  PlantCalendarSlot,
  InsertPlantCalendarSlot,
  PlantMeetingConfirmation,
  InsertPlantMeetingConfirmation,
  Course,
  InsertCourse,
  Lesson,
  InsertLesson,
  CourseEnrollment,
  InsertCourseEnrollment,
  LessonDiscussion,
  InsertLessonDiscussion,
  StudentProgress,
  InsertStudentProgress,
  PodcastGuest,
  InsertPodcastGuest,
  OutreachCampaign,
  InsertOutreachCampaign,
  PodcastEpisode,
  InsertPodcastEpisode,
  EmailCampaign,
  InsertEmailCampaign,
  EmailCampaignRecipient,
  InsertEmailCampaignRecipient,
  Contact,
  InsertContact,
  ContactImportBatch,
  InsertContactImportBatch
} from "@shared/schema";
import { db } from "./db";
import { 
  plantGreetings, 
  challengeProgress, 
  users, 
  comments, 
  earthSongCircles, 
  circleConnections, 
  plantCalendarSlots, 
  plantMeetingConfirmations,
  courses,
  lessons,
  courseEnrollments,
  lessonDiscussions,
  studentProgress,
  podcastGuests,
  outreachCampaigns,
  podcastEpisodes,
  emailCampaigns,
  emailCampaignRecipients,
  contacts,
  contactImportBatches
} from "@shared/schema";
import { eq, sql, and, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Plant Greetings
  getPlantGreeting(id: number): Promise<PlantGreeting | undefined>;
  createPlantGreeting(greeting: InsertPlantGreeting): Promise<PlantGreeting>;
  getPlantGreetingsByDay(day: number): Promise<PlantGreeting[]>;
  getAllPlantGreetings(): Promise<PlantGreeting[]>;
  deletePlantGreeting(id: number): Promise<void>;
  getCommunityGreetings(): Promise<PlantGreeting[]>;
  getCommunityGreetingsWithUsers(): Promise<(PlantGreeting & { userName?: string; userBio?: string })[]>;
  getUserPlantGreetings(userId: number): Promise<PlantGreeting[]>;
  
  // Challenge Progress
  getChallengeProgress(): Promise<ChallengeProgress | undefined>;
  updateChallengeProgress(progress: InsertChallengeProgress): Promise<ChallengeProgress>;
  resetChallengeProgress(): Promise<void>;

  // User Management
  getUserById(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(userData: { name: string; email: string; password: string; bio?: string }): Promise<User>;
  updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;
  updateUserSubscriptionStatus(userId: number, status: string, plan?: string): Promise<User>;
  updateUserPassword(userId: number, passwordHash: string): Promise<User>;

  // Comments (Member-only feature)
  getCommentsByGreeting(greetingId: number): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Plant Attunement Sessions (Member-only feature)
  getAllPlantAttunementSessions(): Promise<EarthSongCircle[]>;
  getPlantAttunementSessionById(id: number): Promise<EarthSongCircle | undefined>;
  createPlantAttunementSession(session: InsertEarthSongCircle): Promise<EarthSongCircle>;
  
  // Plant Connection Requests
  createPlantConnectionRequest(connection: InsertCircleConnection): Promise<CircleConnection>;

  // Plant Communication Calendar
  getAllCalendarSlots(): Promise<PlantCalendarSlot[]>;
  getAvailableCalendarSlots(): Promise<PlantCalendarSlot[]>;
  createCalendarSlot(slot: InsertPlantCalendarSlot): Promise<PlantCalendarSlot>;
  confirmMeeting(confirmation: InsertPlantMeetingConfirmation): Promise<PlantMeetingConfirmation>;
  getMyMeetings(userId: number): Promise<PlantMeetingConfirmation[]>;
  updateSlotAvailability(slotId: number, isAvailable: boolean): Promise<void>;

  // Course System
  getAllCourses(): Promise<Course[]>;
  getCourseById(id: number): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // Lessons
  getLessonsByCourse(courseId: number): Promise<Lesson[]>;
  getLessonById(id: number): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: number, lesson: Partial<InsertLesson>): Promise<Lesson>;
  
  // Enrollments
  enrollStudent(enrollment: InsertCourseEnrollment): Promise<CourseEnrollment>;
  getStudentEnrollments(userId: number): Promise<CourseEnrollment[]>;
  getCourseEnrollment(userId: number, courseId: number): Promise<CourseEnrollment | undefined>;
  
  // Student Progress - Handles weekly unlocking
  initializeStudentProgress(enrollmentId: number): Promise<void>;
  getStudentProgress(enrollmentId: number): Promise<StudentProgress[]>;
  unlockNextLesson(enrollmentId: number): Promise<StudentProgress | null>;
  markLessonViewed(enrollmentId: number, lessonId: number): Promise<void>;
  markLessonCompleted(enrollmentId: number, lessonId: number): Promise<void>;
  getAvailableLessons(enrollmentId: number): Promise<Lesson[]>;
  
  // Discussion Threads
  getLessonDiscussions(lessonId: number): Promise<LessonDiscussion[]>;
  createDiscussionPost(discussion: InsertLessonDiscussion): Promise<LessonDiscussion>;
  getDiscussionReplies(parentId: number): Promise<LessonDiscussion[]>;

  // Podcast Management - Creator Dashboard
  getAllPodcastGuests(): Promise<PodcastGuest[]>;
  getPodcastGuestById(id: number): Promise<PodcastGuest | undefined>;
  createPodcastGuest(guest: InsertPodcastGuest): Promise<PodcastGuest>;
  updatePodcastGuest(id: number, guest: Partial<InsertPodcastGuest>): Promise<PodcastGuest>;
  deletePodcastGuest(id: number): Promise<void>;

  // Outreach Campaigns
  getOutreachCampaigns(): Promise<OutreachCampaign[]>;
  getOutreachCampaignsByGuest(guestId: number): Promise<OutreachCampaign[]>;
  createOutreachCampaign(campaign: InsertOutreachCampaign): Promise<OutreachCampaign>;
  updateOutreachCampaign(id: number, campaign: Partial<InsertOutreachCampaign>): Promise<OutreachCampaign>;

  // Podcast Episodes
  getAllPodcastEpisodes(): Promise<PodcastEpisode[]>;
  getPodcastEpisodeById(id: number): Promise<PodcastEpisode | undefined>;
  createPodcastEpisode(episode: InsertPodcastEpisode): Promise<PodcastEpisode>;
  updatePodcastEpisode(id: number, episode: Partial<InsertPodcastEpisode>): Promise<PodcastEpisode>;

  // Email Campaigns - Community Broadcasting
  getAllEmailCampaigns(): Promise<EmailCampaign[]>;
  getEmailCampaignById(id: number): Promise<EmailCampaign | undefined>;
  createEmailCampaign(campaign: InsertEmailCampaign): Promise<EmailCampaign>;
  updateEmailCampaign(id: number, campaign: Partial<InsertEmailCampaign>): Promise<EmailCampaign>;
  deleteEmailCampaign(id: number): Promise<void>;
  
  // Email Campaign Recipients
  getCampaignRecipients(campaignId: number): Promise<EmailCampaignRecipient[]>;
  createCampaignRecipient(recipient: InsertEmailCampaignRecipient): Promise<EmailCampaignRecipient>;
  updateRecipientStatus(id: number, status: string, messageId?: string): Promise<EmailCampaignRecipient>;
  
  // Community Segmentation for Email Campaigns
  getChallengeParticipants(): Promise<{ email: string; name: string; day: number }[]>;
  getCourseStudents(courseId?: number): Promise<{ email: string; name: string; progress: number }[]>;
  getAllUsersForCampaign(): Promise<{ email: string; name: string; membershipTier: string }[]>;
  
  // Contact Management - Imported Email Lists
  getAllContacts(filters?: { tags?: string[]; status?: string }): Promise<Contact[]>;
  getContactById(id: number): Promise<Contact | undefined>;
  getContactByEmail(email: string): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: number, contact: Partial<InsertContact>): Promise<Contact>;
  deleteContact(id: number): Promise<void>;
  bulkUpsertContacts(contacts: InsertContact[]): Promise<{ added: number; updated: number; skipped: number; invalid: number }>;
  unsubscribeContact(email: string): Promise<void>;
  
  // Contact Import Batches
  createImportBatch(batch: InsertContactImportBatch): Promise<ContactImportBatch>;
  getImportBatches(limit?: number): Promise<ContactImportBatch[]>;
  
  // Audience Resolution - Combines Users and Contacts for Email Campaigns
  resolveAudience(segmentType: string, filters?: any): Promise<{ email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[]>;
  getContactsByTags(tags: string[]): Promise<Contact[]>;
  getContactsCount(filters?: { tags?: string[]; status?: string }): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getPlantGreeting(id: number): Promise<PlantGreeting | undefined> {
    const [greeting] = await db.select().from(plantGreetings).where(eq(plantGreetings.id, id));
    return greeting || undefined;
  }

  async getUserPlantGreetings(userId: number): Promise<PlantGreeting[]> {
    return await db
      .select()
      .from(plantGreetings)
      .where(eq(plantGreetings.userId, userId))
      .orderBy(plantGreetings.createdAt);
  }

  async createPlantGreeting(insertGreeting: InsertPlantGreeting): Promise<PlantGreeting> {
    const [greeting] = await db
      .insert(plantGreetings)
      .values(insertGreeting)
      .returning();
    return greeting;
  }

  async getPlantGreetingsByDay(day: number): Promise<PlantGreeting[]> {
    return await db.select().from(plantGreetings).where(eq(plantGreetings.day, day));
  }

  async getAllPlantGreetings(): Promise<PlantGreeting[]> {
    return await db.select().from(plantGreetings);
  }

  async deletePlantGreeting(id: number): Promise<void> {
    await db.delete(plantGreetings).where(eq(plantGreetings.id, id));
  }

  async getChallengeProgress(): Promise<ChallengeProgress | undefined> {
    const [progress] = await db.select().from(challengeProgress).limit(1);
    return progress || undefined;
  }

  async updateChallengeProgress(insertProgress: InsertChallengeProgress): Promise<ChallengeProgress> {
    // First try to get existing progress
    const existing = await this.getChallengeProgress();
    
    if (existing) {
      // Update existing record
      const [updated] = await db
        .update(challengeProgress)
        .set({ ...insertProgress, updatedAt: new Date() })
        .where(eq(challengeProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create new record
      const [created] = await db
        .insert(challengeProgress)
        .values(insertProgress)
        .returning();
      return created;
    }
  }

  async resetChallengeProgress(): Promise<void> {
    await db.delete(challengeProgress);
    await db.delete(plantGreetings);
  }

  async getCommunityGreetings(): Promise<PlantGreeting[]> {
    return await db
      .select()
      .from(plantGreetings)
      .where(eq(plantGreetings.isLocationShared, true))
      .orderBy(plantGreetings.createdAt);
  }

  async getCommunityGreetingsWithUsers(): Promise<(PlantGreeting & { userName?: string; userBio?: string })[]> {
    const result = await db
      .select({
        id: plantGreetings.id,
        userId: plantGreetings.userId,
        day: plantGreetings.day,
        plantNumber: plantGreetings.plantNumber,
        plantName: plantGreetings.plantName,
        photoPath: plantGreetings.photoPath,
        reflection: plantGreetings.reflection,
        latitude: plantGreetings.latitude,
        longitude: plantGreetings.longitude,
        locationName: plantGreetings.locationName,
        isLocationShared: plantGreetings.isLocationShared,
        isPublic: plantGreetings.isPublic,
        createdAt: plantGreetings.createdAt,
        userName: users.name,
        userBio: users.bio
      })
      .from(plantGreetings)
      .leftJoin(users, eq(plantGreetings.userId, users.id))
      .where(eq(plantGreetings.isLocationShared, true))
      .orderBy(plantGreetings.createdAt);
    
    return result as (PlantGreeting & { userName?: string; userBio?: string })[];
  }

  // User Management Methods
  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(userData: { name: string; email: string; password: string; bio?: string }): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const [user] = await db
      .insert(users)
      .values({
        name: userData.name,
        email: userData.email,
        passwordHash: hashedPassword,
        bio: userData.bio,
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId,
        ...(stripeSubscriptionId && { stripeSubscriptionId }),
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserSubscriptionStatus(userId: number, status: string, plan?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        subscriptionStatus: status,
        ...(plan && { subscriptionPlan: plan }),
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserPassword(userId: number, passwordHash: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        passwordHash,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Comment methods for member-only features
  async getCommentsByGreeting(greetingId: number): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.greetingId, greetingId));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values(insertComment)
      .returning();
    return comment;
  }

  // Plant Attunement Sessions methods
  async getAllPlantAttunementSessions(): Promise<EarthSongCircle[]> {
    return await db.select().from(earthSongCircles).where(eq(earthSongCircles.isActive, true));
  }

  async getPlantAttunementSessionById(id: number): Promise<EarthSongCircle | undefined> {
    const [session] = await db.select().from(earthSongCircles).where(eq(earthSongCircles.id, id));
    return session || undefined;
  }

  async createPlantAttunementSession(insertSession: InsertEarthSongCircle): Promise<EarthSongCircle> {
    const [session] = await db
      .insert(earthSongCircles)
      .values(insertSession)
      .returning();
    return session;
  }

  // Plant Connection Requests methods
  async createPlantConnectionRequest(insertConnection: InsertCircleConnection): Promise<CircleConnection> {
    const [connection] = await db
      .insert(circleConnections)
      .values(insertConnection)
      .returning();
    return connection;
  }

  // Plant Communication Calendar methods
  async getAllCalendarSlots(): Promise<PlantCalendarSlot[]> {
    return await db.select().from(plantCalendarSlots).orderBy(plantCalendarSlots.date, plantCalendarSlots.timeSlot);
  }

  async getAvailableCalendarSlots(): Promise<PlantCalendarSlot[]> {
    return await db.select().from(plantCalendarSlots)
      .where(eq(plantCalendarSlots.isAvailable, true))
      .orderBy(plantCalendarSlots.date, plantCalendarSlots.timeSlot);
  }

  async getCalendarSlotById(id: number): Promise<PlantCalendarSlot | undefined> {
    const [slot] = await db.select().from(plantCalendarSlots).where(eq(plantCalendarSlots.id, id));
    return slot || undefined;
  }

  async createCalendarSlot(insertSlot: InsertPlantCalendarSlot): Promise<PlantCalendarSlot> {
    const [slot] = await db
      .insert(plantCalendarSlots)
      .values(insertSlot)
      .returning();
    return slot;
  }

  async confirmMeeting(insertConfirmation: InsertPlantMeetingConfirmation): Promise<PlantMeetingConfirmation> {
    const [confirmation] = await db
      .insert(plantMeetingConfirmations)
      .values(insertConfirmation)
      .returning();
    
    // Update the slot to mark as unavailable and increment participant count
    await db
      .update(plantCalendarSlots)
      .set({ 
        currentParticipants: sql`${plantCalendarSlots.currentParticipants} + 1`,
        isAvailable: sql`${plantCalendarSlots.currentParticipants} + 1 < ${plantCalendarSlots.maxParticipants}`
      })
      .where(eq(plantCalendarSlots.id, insertConfirmation.slotId));
    
    return confirmation;
  }

  async getMyMeetings(userId: number): Promise<PlantMeetingConfirmation[]> {
    return await db.select().from(plantMeetingConfirmations)
      .where(eq(plantMeetingConfirmations.participantId, userId))
      .orderBy(plantMeetingConfirmations.confirmedAt);
  }

  async updateSlotAvailability(slotId: number, isAvailable: boolean): Promise<void> {
    await db
      .update(plantCalendarSlots)
      .set({ isAvailable })
      .where(eq(plantCalendarSlots.id, slotId));
  }

  // Course System Implementation
  async getAllCourses(): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.isActive, true));
  }

  async getCourseById(id: number): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const [course] = await db
      .insert(courses)
      .values(insertCourse)
      .returning();
    return course;
  }

  // Lessons Implementation
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    return await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.weekNumber);
  }

  async getLessonById(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson || undefined;
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const [lesson] = await db
      .insert(lessons)
      .values(insertLesson)
      .returning();
    return lesson;
  }

  async updateLesson(id: number, lessonData: Partial<InsertLesson>): Promise<Lesson> {
    const [lesson] = await db
      .update(lessons)
      .set({ ...lessonData, updatedAt: new Date() })
      .where(eq(lessons.id, id))
      .returning();
    return lesson;
  }

  // Enrollments Implementation
  async enrollStudent(insertEnrollment: InsertCourseEnrollment): Promise<CourseEnrollment> {
    const [enrollment] = await db
      .insert(courseEnrollments)
      .values(insertEnrollment)
      .returning();
    
    // Initialize student progress for this enrollment
    await this.initializeStudentProgress(enrollment.id);
    
    return enrollment;
  }

  async getStudentEnrollments(userId: number): Promise<CourseEnrollment[]> {
    return await db
      .select()
      .from(courseEnrollments)
      .where(eq(courseEnrollments.userId, userId));
  }

  async getCourseEnrollment(userId: number, courseId: number): Promise<CourseEnrollment | undefined> {
    const [enrollment] = await db
      .select()
      .from(courseEnrollments)
      .where(and(
        eq(courseEnrollments.userId, userId),
        eq(courseEnrollments.courseId, courseId)
      ));
    return enrollment || undefined;
  }

  // Student Progress Implementation - Immediate access to all lessons
  async initializeStudentProgress(enrollmentId: number): Promise<void> {
    // Get the enrollment and course info
    const [enrollment] = await db
      .select()
      .from(courseEnrollments)
      .where(eq(courseEnrollments.id, enrollmentId));
    
    if (!enrollment) return;

    // Get all lessons for this course
    const courseLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, enrollment.courseId))
      .orderBy(lessons.weekNumber);

    // Create progress records for all lessons - UNLOCK ALL IMMEDIATELY
    const progressRecords = courseLessons.map(lesson => ({
      enrollmentId,
      lessonId: lesson.id,
      weekNumber: lesson.weekNumber,
      unlockedAt: new Date(), // Unlock all lessons immediately upon enrollment
    }));

    if (progressRecords.length > 0) {
      await db.insert(studentProgress).values(progressRecords);
    }
  }

  async getStudentProgress(enrollmentId: number): Promise<StudentProgress[]> {
    return await db
      .select()
      .from(studentProgress)
      .where(eq(studentProgress.enrollmentId, enrollmentId))
      .orderBy(studentProgress.weekNumber);
  }

  // Unlock all remaining lessons for an enrollment (useful for existing enrollments)
  async unlockAllLessons(enrollmentId: number): Promise<void> {
    await db
      .update(studentProgress)
      .set({ unlockedAt: new Date() })
      .where(and(
        eq(studentProgress.enrollmentId, enrollmentId),
        sql`${studentProgress.unlockedAt} IS NULL`
      ));
  }

  async unlockNextLesson(enrollmentId: number): Promise<StudentProgress | null> {
    // This method is kept for backwards compatibility but not needed with immediate access
    // Instead, unlock all remaining lessons
    await this.unlockAllLessons(enrollmentId);
    return null;
  }

  async markLessonViewed(enrollmentId: number, lessonId: number): Promise<void> {
    await db
      .update(studentProgress)
      .set({ viewedAt: new Date() })
      .where(and(
        eq(studentProgress.enrollmentId, enrollmentId),
        eq(studentProgress.lessonId, lessonId)
      ));
  }

  async markLessonCompleted(enrollmentId: number, lessonId: number): Promise<void> {
    await db
      .update(studentProgress)
      .set({ completedAt: new Date() })
      .where(and(
        eq(studentProgress.enrollmentId, enrollmentId),
        eq(studentProgress.lessonId, lessonId)
      ));
  }

  async getAvailableLessons(enrollmentId: number): Promise<Lesson[]> {
    // Get progress records that are unlocked
    const unlockedProgress = await db
      .select()
      .from(studentProgress)
      .where(and(
        eq(studentProgress.enrollmentId, enrollmentId),
        sql`${studentProgress.unlockedAt} IS NOT NULL`
      ));

    if (unlockedProgress.length === 0) return [];

    // Get the actual lesson data for unlocked lessons
    const lessonIds = unlockedProgress.map((p: any) => p.lessonId);
    return await db
      .select()
      .from(lessons)
      .where(inArray(lessons.id, lessonIds))
      .orderBy(lessons.weekNumber);
  }

  // Discussion Threads Implementation
  async getLessonDiscussions(lessonId: number): Promise<LessonDiscussion[]> {
    const discussions = await db
      .select()
      .from(lessonDiscussions)
      .where(and(
        eq(lessonDiscussions.lessonId, lessonId),
        sql`${lessonDiscussions.parentId} IS NULL`
      ))
      .orderBy(lessonDiscussions.createdAt);
    return discussions as LessonDiscussion[];
  }

  async createDiscussionPost(insertDiscussion: InsertLessonDiscussion): Promise<LessonDiscussion> {
    const [discussion] = await db
      .insert(lessonDiscussions)
      .values(insertDiscussion)
      .returning();
    return discussion;
  }

  async getDiscussionReplies(parentId: number): Promise<LessonDiscussion[]> {
    const replies = await db
      .select()
      .from(lessonDiscussions)
      .where(eq(lessonDiscussions.parentId, parentId))
      .orderBy(lessonDiscussions.createdAt);
    return replies as LessonDiscussion[];
  }

  // ========================================
  // Podcast Management Implementation
  // ========================================
  
  async getAllPodcastGuests(): Promise<PodcastGuest[]> {
    return await db.select().from(podcastGuests).orderBy(podcastGuests.createdAt);
  }

  async getPodcastGuestById(id: number): Promise<PodcastGuest | undefined> {
    const [guest] = await db.select().from(podcastGuests).where(eq(podcastGuests.id, id));
    return guest || undefined;
  }

  async createPodcastGuest(guest: InsertPodcastGuest): Promise<PodcastGuest> {
    const [newGuest] = await db.insert(podcastGuests).values(guest).returning();
    return newGuest;
  }

  async updatePodcastGuest(id: number, guest: Partial<InsertPodcastGuest>): Promise<PodcastGuest> {
    const [updatedGuest] = await db.update(podcastGuests)
      .set({ ...guest, updatedAt: new Date() })
      .where(eq(podcastGuests.id, id))
      .returning();
    return updatedGuest;
  }

  async deletePodcastGuest(id: number): Promise<void> {
    await db.delete(podcastGuests).where(eq(podcastGuests.id, id));
  }

  async getOutreachCampaigns(): Promise<OutreachCampaign[]> {
    return await db.select().from(outreachCampaigns).orderBy(outreachCampaigns.createdAt);
  }

  async getOutreachCampaignsByGuest(guestId: number): Promise<OutreachCampaign[]> {
    return await db.select().from(outreachCampaigns)
      .where(eq(outreachCampaigns.guestId, guestId))
      .orderBy(outreachCampaigns.createdAt);
  }

  async createOutreachCampaign(campaign: InsertOutreachCampaign): Promise<OutreachCampaign> {
    const [newCampaign] = await db.insert(outreachCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateOutreachCampaign(id: number, campaign: Partial<InsertOutreachCampaign>): Promise<OutreachCampaign> {
    const [updatedCampaign] = await db.update(outreachCampaigns)
      .set(campaign)
      .where(eq(outreachCampaigns.id, id))
      .returning();
    return updatedCampaign;
  }

  async getAllPodcastEpisodes(): Promise<PodcastEpisode[]> {
    return await db.select().from(podcastEpisodes).orderBy(podcastEpisodes.createdAt);
  }

  async getPodcastEpisodeById(id: number): Promise<PodcastEpisode | undefined> {
    const [episode] = await db.select().from(podcastEpisodes).where(eq(podcastEpisodes.id, id));
    return episode || undefined;
  }

  async createPodcastEpisode(episode: InsertPodcastEpisode): Promise<PodcastEpisode> {
    const [newEpisode] = await db.insert(podcastEpisodes).values(episode).returning();
    return newEpisode;
  }

  async updatePodcastEpisode(id: number, episode: Partial<InsertPodcastEpisode>): Promise<PodcastEpisode> {
    const [updatedEpisode] = await db.update(podcastEpisodes)
      .set({ ...episode, updatedAt: new Date() })
      .where(eq(podcastEpisodes.id, id))
      .returning();
    return updatedEpisode;
  }

  // ========================================
  // Email Campaigns Implementation
  // ========================================

  async getAllEmailCampaigns(): Promise<EmailCampaign[]> {
    return await db.select().from(emailCampaigns).orderBy(emailCampaigns.createdAt);
  }

  async getEmailCampaignById(id: number): Promise<EmailCampaign | undefined> {
    const [campaign] = await db.select().from(emailCampaigns).where(eq(emailCampaigns.id, id));
    return campaign || undefined;
  }

  async createEmailCampaign(campaign: InsertEmailCampaign): Promise<EmailCampaign> {
    const [newCampaign] = await db.insert(emailCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateEmailCampaign(id: number, campaign: Partial<InsertEmailCampaign>): Promise<EmailCampaign> {
    const [updatedCampaign] = await db.update(emailCampaigns)
      .set(campaign)
      .where(eq(emailCampaigns.id, id))
      .returning();
    return updatedCampaign;
  }

  async deleteEmailCampaign(id: number): Promise<void> {
    await db.delete(emailCampaigns).where(eq(emailCampaigns.id, id));
  }

  // Email Campaign Recipients
  async getCampaignRecipients(campaignId: number): Promise<EmailCampaignRecipient[]> {
    return await db.select().from(emailCampaignRecipients)
      .where(eq(emailCampaignRecipients.campaignId, campaignId))
      .orderBy(emailCampaignRecipients.sentAt);
  }

  async createCampaignRecipient(recipient: InsertEmailCampaignRecipient): Promise<EmailCampaignRecipient> {
    const [newRecipient] = await db.insert(emailCampaignRecipients).values(recipient).returning();
    return newRecipient;
  }

  async updateRecipientStatus(id: number, status: string, messageId?: string): Promise<EmailCampaignRecipient> {
    const updateData: any = { status };
    if (messageId) updateData.providerMessageId = messageId;
    
    const [updatedRecipient] = await db.update(emailCampaignRecipients)
      .set(updateData)
      .where(eq(emailCampaignRecipients.id, id))
      .returning();
    return updatedRecipient;
  }

  // Community Segmentation for Email Campaigns
  async getChallengeParticipants(): Promise<{ email: string; name: string; day: number }[]> {
    // Get users who have participated in the challenge
    const participants = await db
      .select({
        email: users.email,
        name: users.name,
        day: sql<number>`MAX(${plantGreetings.day})`.as('max_day')
      })
      .from(users)
      .innerJoin(plantGreetings, eq(users.id, plantGreetings.userId))
      .groupBy(users.id, users.email, users.name)
      .execute();
    
    return participants.map(p => ({ email: p.email, name: p.name, day: p.day }));
  }

  async getCourseStudents(courseId?: number): Promise<{ email: string; name: string; progress: number }[]> {
    const baseQuery = db
      .select({
        email: users.email,
        name: users.name,
        progress: sql<number>`COUNT(CASE WHEN ${studentProgress.completedAt} IS NOT NULL THEN 1 END)`.as('progress')
      })
      .from(users)
      .innerJoin(courseEnrollments, eq(users.id, courseEnrollments.userId))
      .leftJoin(studentProgress, eq(courseEnrollments.id, studentProgress.enrollmentId))
      .groupBy(users.id, users.email, users.name);

    if (courseId) {
      return await baseQuery.where(eq(courseEnrollments.courseId, courseId));
    }

    return await baseQuery;
  }

  async getAllUsersForCampaign(): Promise<{ email: string; name: string; membershipTier: string }[]> {
    return await db
      .select({
        email: users.email,
        name: users.name,
        membershipTier: sql<string>`COALESCE(${users.subscriptionPlan}, 'free')`.as('membershipTier')
      })
      .from(users)
      .execute();
  }

  // ========================================
  // Contact Management Implementation
  // ========================================

  async getAllContacts(filters?: { tags?: string[]; status?: string }): Promise<Contact[]> {
    const conditions: any[] = [];
    
    if (filters?.status) {
      conditions.push(eq(contacts.status, filters.status));
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      // PostgreSQL array overlap operator
      conditions.push(sql`${contacts.tags} && ${filters.tags}`);
    }
    
    if (conditions.length > 0) {
      return await db.select().from(contacts)
        .where(and(...conditions))
        .orderBy(contacts.createdAt);
    }
    
    return await db.select().from(contacts).orderBy(contacts.createdAt);
  }

  async getContactById(id: number): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact || undefined;
  }

  async getContactByEmail(email: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.email, email.toLowerCase()));
    return contact || undefined;
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await db.insert(contacts).values({
      ...contact,
      email: contact.email.toLowerCase() // Normalize email
    }).returning();
    return newContact;
  }

  async updateContact(id: number, contact: Partial<InsertContact>): Promise<Contact> {
    const updateData = { ...contact, updatedAt: new Date() };
    if (contact.email) {
      updateData.email = contact.email.toLowerCase();
    }
    
    const [updatedContact] = await db.update(contacts)
      .set(updateData)
      .where(eq(contacts.id, id))
      .returning();
    return updatedContact;
  }

  async deleteContact(id: number): Promise<void> {
    await db.delete(contacts).where(eq(contacts.id, id));
  }

  async bulkUpsertContacts(contactsToInsert: InsertContact[]): Promise<{ added: number; updated: number; skipped: number; invalid: number }> {
    let added = 0;
    let updated = 0;
    let skipped = 0;
    let invalid = 0;

    for (const contact of contactsToInsert) {
      try {
        // Normalize email
        const normalizedEmail = contact.email.toLowerCase();
        
        // Check if contact already exists
        const existing = await this.getContactByEmail(normalizedEmail);
        
        if (existing) {
          // Update existing contact (merge tags, keep most recent data)
          const existingTags = existing.tags || [];
          const newTags = contact.tags || [];
          const mergedTags = Array.from(new Set([...existingTags, ...newTags])); // Dedupe tags
          
          // Don't overwrite unsubscribed status with subscribed
          const shouldUpdate = existing.status !== 'unsubscribed' || contact.status === 'unsubscribed';
          
          if (shouldUpdate) {
            await this.updateContact(existing.id, {
              name: contact.name || existing.name,
              tags: mergedTags,
              status: contact.status || existing.status,
              notes: contact.notes || existing.notes
            });
            updated++;
          } else {
            skipped++;
          }
        } else {
          // Create new contact
          await this.createContact({
            ...contact,
            email: normalizedEmail
          });
          added++;
        }
      } catch (error) {
        console.error('Error processing contact:', error);
        invalid++;
      }
    }

    return { added, updated, skipped, invalid };
  }

  async unsubscribeContact(email: string): Promise<void> {
    await db.update(contacts)
      .set({ 
        status: 'unsubscribed',
        unsubscribedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(contacts.email, email.toLowerCase()));
  }

  // Contact Import Batches
  async createImportBatch(batch: InsertContactImportBatch): Promise<ContactImportBatch> {
    const [newBatch] = await db.insert(contactImportBatches).values(batch).returning();
    return newBatch;
  }

  async getImportBatches(limit: number = 50): Promise<ContactImportBatch[]> {
    return await db.select().from(contactImportBatches)
      .orderBy(contactImportBatches.createdAt)
      .limit(limit);
  }

  // Audience Resolution - Combines Users and Contacts for Email Campaigns
  async resolveAudience(segmentType: string, filters?: any): Promise<{ email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[]> {
    let userEmails: { email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[] = [];
    let contactEmails: { email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[] = [];

    // Get users based on segment type
    if (segmentType === 'all_members' || segmentType === 'challenge_participants' || segmentType === 'course_students') {
      if (segmentType === 'challenge_participants') {
        const participants = await this.getChallengeParticipants();
        userEmails = participants.map(p => ({ email: p.email, name: p.name, source: 'user' as const }));
      } else if (segmentType === 'course_students') {
        const students = await this.getCourseStudents(filters?.courseId);
        userEmails = students.map(s => ({ email: s.email, name: s.name, source: 'user' as const }));
      } else {
        const allUsers = await this.getAllUsersForCampaign();
        userEmails = allUsers.map(u => ({ email: u.email, name: u.name, source: 'user' as const }));
      }
    }

    // Get contacts based on segment type
    if (segmentType === 'all_members' || segmentType === 'contacts_all' || segmentType === 'contacts_by_tag') {
      let contactFilters: { tags?: string[]; status?: string } = { status: 'subscribed' };
      
      if (segmentType === 'contacts_by_tag' && filters?.tags) {
        contactFilters.tags = filters.tags;
      }
      
      const allContacts = await this.getAllContacts(contactFilters);
      contactEmails = allContacts.map(c => ({ 
        email: c.email, 
        name: c.name || '', 
        source: 'contact' as const, 
        contactId: c.id 
      }));
    }

    // Combine and deduplicate by email (prefer user over contact)
    const emailMap = new Map<string, { email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }>();
    
    // Add contacts first
    contactEmails.forEach(contact => {
      emailMap.set(contact.email.toLowerCase(), contact);
    });
    
    // Add users (will overwrite contacts with same email)
    userEmails.forEach(user => {
      emailMap.set(user.email.toLowerCase(), user);
    });

    return Array.from(emailMap.values());
  }

  async getContactsByTags(tags: string[]): Promise<Contact[]> {
    if (tags.length === 0) return [];
    
    return await db.select().from(contacts)
      .where(and(
        eq(contacts.status, 'subscribed'),
        sql`${contacts.tags} && ${tags}` // PostgreSQL array overlap
      ))
      .orderBy(contacts.createdAt);
  }

  async getContactsCount(filters?: { tags?: string[]; status?: string }): Promise<number> {
    const conditions: any[] = [];
    
    if (filters?.status) {
      conditions.push(eq(contacts.status, filters.status));
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      conditions.push(sql`${contacts.tags} && ${filters.tags}`);
    }
    
    if (conditions.length > 0) {
      const [result] = await db.select({ count: sql<number>`COUNT(*)` }).from(contacts)
        .where(and(...conditions));
      return result.count;
    }
    
    const [result] = await db.select({ count: sql<number>`COUNT(*)` }).from(contacts);
    return result.count;
  }
}

export const storage = new DatabaseStorage();
