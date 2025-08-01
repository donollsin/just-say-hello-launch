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
  UserLearningPreferences,
  InsertUserLearningPreferences,
  LearningPathRecommendation,
  InsertLearningPathRecommendation,
  UserLearningAnalytics,  
  InsertUserLearningAnalytics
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
  userLearningPreferences,
  learningPathRecommendations,
  userLearningAnalytics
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
  
  // Learning Path Recommendations
  getUserLearningPreferences(userId: number): Promise<UserLearningPreferences | null>;
  createOrUpdateLearningPreferences(preferences: InsertUserLearningPreferences): Promise<UserLearningPreferences>;
  getUserLearningAnalytics(userId: number): Promise<UserLearningAnalytics | null>;
  updateLearningAnalytics(userId: number, analytics: Partial<InsertUserLearningAnalytics>): Promise<UserLearningAnalytics>;
  getPersonalizedRecommendations(userId: number): Promise<LearningPathRecommendation[]>;
  createRecommendation(recommendation: InsertLearningPathRecommendation): Promise<LearningPathRecommendation>;
  markRecommendationCompleted(recommendationId: number): Promise<void>;
  generateRecommendationsForUser(userId: number): Promise<LearningPathRecommendation[]>;
}

export class DatabaseStorage implements IStorage {
  async getPlantGreeting(id: number): Promise<PlantGreeting | undefined> {
    const [greeting] = await db.select().from(plantGreetings).where(eq(plantGreetings.id, id));
    return greeting || undefined;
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

  // Student Progress Implementation - Weekly unlocking system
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

    // Create progress records for all lessons
    const progressRecords = courseLessons.map(lesson => ({
      enrollmentId,
      lessonId: lesson.id,
      weekNumber: lesson.weekNumber,
      unlockedAt: lesson.weekNumber === 1 ? new Date() : undefined, // Only unlock week 1 immediately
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

  async unlockNextLesson(enrollmentId: number): Promise<StudentProgress | null> {
    // Find the next locked lesson
    const [nextLocked] = await db
      .select()
      .from(studentProgress)
      .where(and(
        eq(studentProgress.enrollmentId, enrollmentId),
        sql`${studentProgress.unlockedAt} IS NULL`
      ))
      .orderBy(studentProgress.weekNumber)
      .limit(1);

    if (!nextLocked) return null;

    // Unlock it
    const [unlocked] = await db
      .update(studentProgress)
      .set({ unlockedAt: new Date() })
      .where(eq(studentProgress.id, nextLocked.id))
      .returning();

    return unlocked;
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

  // Learning Path Recommendations Implementation
  async getUserLearningPreferences(userId: number): Promise<UserLearningPreferences | null> {
    const [preferences] = await db
      .select()
      .from(userLearningPreferences)
      .where(eq(userLearningPreferences.userId, userId));
    return preferences || null;
  }

  async createOrUpdateLearningPreferences(preferences: InsertUserLearningPreferences): Promise<UserLearningPreferences> {
    // Check if preferences exist
    const existing = await this.getUserLearningPreferences(preferences.userId);
    
    if (existing) {
      // Update existing preferences
      const [updated] = await db
        .update(userLearningPreferences)
        .set({ ...preferences, updatedAt: new Date() })
        .where(eq(userLearningPreferences.userId, preferences.userId))
        .returning();
      return updated;
    } else {
      // Create new preferences
      const [created] = await db
        .insert(userLearningPreferences)
        .values(preferences)
        .returning();
      return created;
    }
  }

  async getUserLearningAnalytics(userId: number): Promise<UserLearningAnalytics | null> {
    const [analytics] = await db
      .select()
      .from(userLearningAnalytics)
      .where(eq(userLearningAnalytics.userId, userId));
    return analytics || null;
  }

  async updateLearningAnalytics(userId: number, analyticsData: Partial<InsertUserLearningAnalytics>): Promise<UserLearningAnalytics> {
    const existing = await this.getUserLearningAnalytics(userId);
    
    if (existing) {
      const [updated] = await db
        .update(userLearningAnalytics)
        .set({ ...analyticsData, updatedAt: new Date() })
        .where(eq(userLearningAnalytics.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userLearningAnalytics)
        .values({ userId, ...analyticsData })
        .returning();
      return created;
    }
  }

  async getPersonalizedRecommendations(userId: number): Promise<LearningPathRecommendation[]> {
    const recommendations = await db
      .select()
      .from(learningPathRecommendations)
      .where(and(
        eq(learningPathRecommendations.userId, userId),
        eq(learningPathRecommendations.isActive, true),
        eq(learningPathRecommendations.isCompleted, false)
      ))
      .orderBy(sql`${learningPathRecommendations.priority} DESC, ${learningPathRecommendations.createdAt} ASC`);
    
    return recommendations;
  }

  async createRecommendation(recommendation: InsertLearningPathRecommendation): Promise<LearningPathRecommendation> {
    const [created] = await db
      .insert(learningPathRecommendations)
      .values(recommendation)
      .returning();
    return created;
  }

  async markRecommendationCompleted(recommendationId: number): Promise<void> {
    await db
      .update(learningPathRecommendations)
      .set({ 
        isCompleted: true, 
        completedAt: new Date() 
      })
      .where(eq(learningPathRecommendations.id, recommendationId));
  }

  async generateRecommendationsForUser(userId: number): Promise<LearningPathRecommendation[]> {
    // Import the recommendation engine
    const { LearningPathRecommendationEngine } = await import("./recommendation-engine");
    const engine = new LearningPathRecommendationEngine();
    
    // Gather user context
    const preferences = await this.getUserLearningPreferences(userId);
    const analytics = await this.getUserLearningAnalytics(userId);
    const enrollments = await this.getStudentEnrollments(userId);
    
    // Get progress for all enrollments
    const allProgress: StudentProgress[] = [];
    const allLessons: Lesson[] = [];
    
    for (const enrollment of enrollments) {
      const progress = await this.getStudentProgress(enrollment.id);
      allProgress.push(...progress);
      
      const courseLessons = await this.getLessonsByCourse(enrollment.courseId);
      allLessons.push(...courseLessons);
    }
    
    const context = {
      userId,
      preferences: preferences || undefined,
      analytics: analytics || undefined,
      progress: allProgress,
      lessons: allLessons,
      enrollments
    };
    
    // Generate recommendations
    const newRecommendations = await engine.generateRecommendations(context);
    
    // Clear old recommendations and create new ones
    await db
      .update(learningPathRecommendations)
      .set({ isActive: false })
      .where(eq(learningPathRecommendations.userId, userId));
    
    const createdRecommendations: LearningPathRecommendation[] = [];
    for (const rec of newRecommendations) {
      const created = await this.createRecommendation(rec);
      createdRecommendations.push(created);
    }
    
    return createdRecommendations;
  }
}

export const storage = new DatabaseStorage();
