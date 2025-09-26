import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import type {
  User,
  PlantGreeting,
  Comment,
  EarthSongCircle,
  CircleConnection,
  PlantCalendarSlot,
  PlantMeetingConfirmation,
  Course,
  Lesson,
  CourseEnrollment,
  LessonDiscussion,
  StudentProgress,
  Group,
  GroupMembership,
  GroupPost,
  PodcastGuest,
  OutreachCampaign,
  PodcastEpisode,
  EmailCampaign,
  EmailCampaignRecipient,
  Contact,
  ContactImportBatch,
} from '@prisma/client';

// Insert types for Prisma (these will be auto-generated)
type InsertUser = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
type InsertPlantGreeting = Omit<PlantGreeting, 'id' | 'createdAt'>;
type InsertComment = Omit<Comment, 'id' | 'createdAt'>;
type InsertEarthSongCircle = Omit<EarthSongCircle, 'id' | 'createdAt' | 'updatedAt'>;
type InsertCircleConnection = Omit<CircleConnection, 'id' | 'createdAt'>;
type InsertPlantCalendarSlot = Omit<PlantCalendarSlot, 'id' | 'createdAt' | 'updatedAt'>;
type InsertPlantMeetingConfirmation = Omit<PlantMeetingConfirmation, 'id' | 'createdAt'>;
type InsertCourse = Omit<Course, 'id' | 'createdAt' | 'updatedAt'>;
type InsertLesson = Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>;
type InsertCourseEnrollment = Omit<CourseEnrollment, 'id' | 'createdAt' | 'updatedAt'>;
type InsertLessonDiscussion = Omit<LessonDiscussion, 'id' | 'createdAt' | 'updatedAt'>;
type InsertStudentProgress = Omit<StudentProgress, 'id' | 'createdAt' | 'updatedAt'>;
type InsertGroup = Omit<Group, 'id' | 'createdAt' | 'updatedAt'>;
type InsertGroupMembership = Omit<GroupMembership, 'id' | 'createdAt'>;
type InsertGroupPost = Omit<GroupPost, 'id' | 'createdAt'>;
type InsertPodcastGuest = Omit<PodcastGuest, 'id' | 'createdAt' | 'updatedAt'>;
type InsertOutreachCampaign = Omit<OutreachCampaign, 'id' | 'createdAt' | 'updatedAt'>;
type InsertPodcastEpisode = Omit<PodcastEpisode, 'id' | 'createdAt' | 'updatedAt'>;
type InsertEmailCampaign = Omit<EmailCampaign, 'id' | 'createdAt' | 'updatedAt'>;
type InsertEmailCampaignRecipient = Omit<EmailCampaignRecipient, 'id' | 'createdAt'>;
type InsertContact = Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>;
type InsertContactImportBatch = Omit<ContactImportBatch, 'id' | 'createdAt'>;

// Challenge Progress type (not in Prisma schema yet, keeping for compatibility)
interface ChallengeProgress {
  id: number;
  currentDay: number;
  plantsGreeted: number;
  isCompleted: boolean;
  remindersEnabled: boolean;
  soundsEnabled: boolean;
  updatedAt: Date;
}

interface InsertChallengeProgress {
  currentDay?: number;
  plantsGreeted?: number;
  isCompleted?: boolean;
  remindersEnabled?: boolean;
  soundsEnabled?: boolean;
}

export interface IStorage {
  // Plant Greetings
  getPlantGreeting(id: number): Promise<PlantGreeting | null>;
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
  getUserById(id: number): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  createUser(userData: { name: string; email: string; password: string; bio?: string }): Promise<User>;
  updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;
  updateUserSubscriptionStatus(userId: number, status: string, plan?: string): Promise<User>;
  updateUserPassword(userId: number, passwordHash: string): Promise<User>;

  // Comments (Member-only feature)
  getCommentsByGreeting(greetingId: number): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Plant Attunement Sessions (Member-only feature)
  getAllPlantAttunementSessions(): Promise<EarthSongCircle[]>;
  getPlantAttunementSessionById(id: number): Promise<EarthSongCircle | null>;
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
  getCourseById(id: number): Promise<Course | null>;
  createCourse(course: InsertCourse): Promise<Course>;

  // Lessons
  getLessonsByCourse(courseId: number): Promise<Lesson[]>;
  getLessonById(id: number): Promise<Lesson | null>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: number, lesson: Partial<InsertLesson>): Promise<Lesson>;

  // Enrollments
  enrollStudent(enrollment: InsertCourseEnrollment): Promise<CourseEnrollment>;
  getStudentEnrollments(userId: number): Promise<CourseEnrollment[]>;
  getCourseEnrollment(userId: number, courseId: number): Promise<CourseEnrollment | null>;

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
  getPodcastGuestById(id: number): Promise<PodcastGuest | null>;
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
  getPodcastEpisodeById(id: number): Promise<PodcastEpisode | null>;
  createPodcastEpisode(episode: InsertPodcastEpisode): Promise<PodcastEpisode>;
  updatePodcastEpisode(id: number, episode: Partial<InsertPodcastEpisode>): Promise<PodcastEpisode>;

  // Email Campaigns - Community Broadcasting
  getAllEmailCampaigns(): Promise<EmailCampaign[]>;
  getEmailCampaignById(id: number): Promise<EmailCampaign | null>;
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
  getContactById(id: number): Promise<Contact | null>;
  getContactByEmail(email: string): Promise<Contact | null>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: number, contact: Partial<InsertContact>): Promise<Contact>;
  deleteContact(id: number): Promise<void>;
  deleteAllContacts(): Promise<void>;
  bulkUpsertContacts(contacts: InsertContact[]): Promise<{ added: number; updated: number; skipped: number; invalid: number }>;
  unsubscribeContact(email: string): Promise<void>;

  // Contact Import Batches
  createImportBatch(batch: InsertContactImportBatch): Promise<ContactImportBatch>;
  getImportBatches(limit?: number): Promise<ContactImportBatch[]>;

  // Audience Resolution - Combines Users and Contacts for Email Campaigns
  resolveAudience(segmentType: string, filters?: any): Promise<{ email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[]>;
  getContactsByTags(tags: string[]): Promise<Contact[]>;
  getContactsCount(filters?: { tags?: string[]; status?: string }): Promise<number>;

  // Group Management - Educational Groups for Classrooms
  getAllGroups(): Promise<Group[]>;
  getGroupById(id: number): Promise<Group | null>;
  getGroupByInviteCode(inviteCode: string): Promise<Group | null>;
  createGroup(group: InsertGroup): Promise<Group>;
  updateGroup(id: number, group: Partial<InsertGroup>): Promise<Group>;
  deactivateGroup(id: number): Promise<void>;
  getUserGroups(userId: number): Promise<Group[]>;

  // Group Membership Management
  getGroupMembers(groupId: number): Promise<(GroupMembership & { userName: string; userEmail: string })[]>;
  getUserMemberships(userId: number): Promise<(GroupMembership & { groupName: string; groupType: string })[]>;
  joinGroup(membership: InsertGroupMembership): Promise<GroupMembership>;
  updateMembershipRole(membershipId: number, role: string): Promise<GroupMembership>;
  leaveGroup(groupId: number, userId: number): Promise<void>;
  isMember(groupId: number, userId: number): Promise<boolean>;

  // Group Posts - Plant Reflections Shared to Groups
  getGroupPosts(groupId: number, status?: string): Promise<(GroupPost & { greeting: PlantGreeting; userName: string })[]>;
  sharePostToGroup(post: InsertGroupPost): Promise<GroupPost>;
  moderateGroupPost(postId: number, status: string, moderatorId: number): Promise<GroupPost>;
  getPostsAwaitingModeration(groupId: number): Promise<(GroupPost & { greeting: PlantGreeting; userName: string })[]>;
  removePostFromGroup(postId: number): Promise<void>;
  getGlobalGroupPosts(): Promise<any[]>; // For world map display
}

export class PrismaStorage implements IStorage {
  // Plant Greetings Implementation
  async getPlantGreeting(id: number): Promise<PlantGreeting | null> {
    return await prisma.plantGreeting.findUnique({ where: { id } });
  }

  async createPlantGreeting(greeting: InsertPlantGreeting): Promise<PlantGreeting> {
    return await prisma.plantGreeting.create({ data: greeting });
  }

  async getPlantGreetingsByDay(day: number): Promise<PlantGreeting[]> {
    return await prisma.plantGreeting.findMany({ where: { day } });
  }

  async getAllPlantGreetings(): Promise<PlantGreeting[]> {
    return await prisma.plantGreeting.findMany();
  }

  async deletePlantGreeting(id: number): Promise<void> {
    await prisma.plantGreeting.delete({ where: { id } });
  }

  async getCommunityGreetings(): Promise<PlantGreeting[]> {
    return await prisma.plantGreeting.findMany({
      where: { isLocationShared: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getCommunityGreetingsWithUsers(): Promise<(PlantGreeting & { userName?: string; userBio?: string })[]> {
    const greetings = await prisma.plantGreeting.findMany({
      where: { isLocationShared: true },
      include: { user: { select: { name: true, bio: true } } },
      orderBy: { createdAt: 'desc' }
    });

    return greetings.map(greeting => ({
      ...greeting,
      userName: greeting.user?.name,
      userBio: greeting.user?.bio || undefined
    }));
  }

  async getUserPlantGreetings(userId: number): Promise<PlantGreeting[]> {
    return await prisma.plantGreeting.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  // User Management Implementation
  async getUserById(id: number): Promise<User | null> {
    return await prisma.user.findUnique({ where: { id } });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return await prisma.user.findUnique({ where: { email } });
  }

  async createUser(userData: { name: string; email: string; password: string; bio?: string }): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    return await prisma.user.create({
      data: {
        name: userData.name,
        email: userData.email,
        passwordHash: hashedPassword,
        bio: userData.bio || null
      }
    });
  }

  async updateUserStripeInfo(userId: number, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        stripeCustomerId,
        ...(stripeSubscriptionId && { stripeSubscriptionId })
      }
    });
  }

  async updateUserSubscriptionStatus(userId: number, status: string, plan?: string): Promise<User> {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionStatus: status,
        ...(plan && { subscriptionPlan: plan })
      }
    });
  }

  async updateUserPassword(userId: number, passwordHash: string): Promise<User> {
    return await prisma.user.update({
      where: { id: userId },
      data: { passwordHash }
    });
  }

  // Comments Implementation
  async getCommentsByGreeting(greetingId: number): Promise<Comment[]> {
    return await prisma.comment.findMany({
      where: { greetingId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    return await prisma.comment.create({ data: comment });
  }

  // Plant Attunement Sessions Implementation
  async getAllPlantAttunementSessions(): Promise<EarthSongCircle[]> {
    return await prisma.earthSongCircle.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getPlantAttunementSessionById(id: number): Promise<EarthSongCircle | null> {
    return await prisma.earthSongCircle.findUnique({ where: { id } });
  }

  async createPlantAttunementSession(session: InsertEarthSongCircle): Promise<EarthSongCircle> {
    return await prisma.earthSongCircle.create({ data: session });
  }

  // Plant Connection Requests Implementation
  async createPlantConnectionRequest(connection: InsertCircleConnection): Promise<CircleConnection> {
    return await prisma.circleConnection.create({ data: connection });
  }

  // Plant Communication Calendar Implementation
  async getAllCalendarSlots(): Promise<PlantCalendarSlot[]> {
    return await prisma.plantCalendarSlot.findMany({
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }]
    });
  }

  async getAvailableCalendarSlots(): Promise<PlantCalendarSlot[]> {
    return await prisma.plantCalendarSlot.findMany({
      where: { isAvailable: true },
      orderBy: [{ date: 'asc' }, { timeSlot: 'asc' }]
    });
  }

  async createCalendarSlot(slot: InsertPlantCalendarSlot): Promise<PlantCalendarSlot> {
    return await prisma.plantCalendarSlot.create({ data: slot });
  }

  async confirmMeeting(confirmation: InsertPlantMeetingConfirmation): Promise<PlantMeetingConfirmation> {
    const result = await prisma.$transaction(async (tx) => {
      // Create the confirmation
      const newConfirmation = await tx.plantMeetingConfirmation.create({
        data: confirmation
      });

      // Update the slot
      await tx.plantCalendarSlot.update({
        where: { id: confirmation.slotId },
        data: {
          currentParticipants: { increment: 1 }
        }
      });

      // Check if slot is now full
      const updatedSlot = await tx.plantCalendarSlot.findUnique({
        where: { id: confirmation.slotId }
      });

      if (updatedSlot && updatedSlot.currentParticipants >= updatedSlot.maxParticipants) {
        await tx.plantCalendarSlot.update({
          where: { id: confirmation.slotId },
          data: { isAvailable: false }
        });
      }

      return newConfirmation;
    });

    return result;
  }

  async getMyMeetings(userId: number): Promise<PlantMeetingConfirmation[]> {
    return await prisma.plantMeetingConfirmation.findMany({
      where: { participantId: userId },
      orderBy: { confirmedAt: 'desc' }
    });
  }

  async updateSlotAvailability(slotId: number, isAvailable: boolean): Promise<void> {
    await prisma.plantCalendarSlot.update({
      where: { id: slotId },
      data: { isAvailable }
    });
  }

  // Course System Implementation
  async getAllCourses(): Promise<Course[]> {
    return await prisma.course.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getCourseById(id: number): Promise<Course | null> {
    return await prisma.course.findUnique({ where: { id } });
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    return await prisma.course.create({ data: course });
  }

  // Lessons Implementation
  async getLessonsByCourse(courseId: number): Promise<Lesson[]> {
    return await prisma.lesson.findMany({
      where: { courseId },
      orderBy: { weekNumber: 'asc' }
    });
  }

  async getLessonById(id: number): Promise<Lesson | null> {
    return await prisma.lesson.findUnique({ where: { id } });
  }

  async createLesson(lesson: InsertLesson): Promise<Lesson> {
    return await prisma.lesson.create({ data: lesson });
  }

  async updateLesson(id: number, lesson: Partial<InsertLesson>): Promise<Lesson> {
    return await prisma.lesson.update({
      where: { id },
      data: lesson
    });
  }

  // Enrollments Implementation
  async enrollStudent(enrollment: InsertCourseEnrollment): Promise<CourseEnrollment> {
    const result = await prisma.$transaction(async (tx) => {
      const newEnrollment = await tx.courseEnrollment.create({
        data: enrollment
      });

      // Initialize student progress for this enrollment
      await this.initializeStudentProgress(newEnrollment.id);

      return newEnrollment;
    });

    return result;
  }

  async getStudentEnrollments(userId: number): Promise<CourseEnrollment[]> {
    return await prisma.courseEnrollment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getCourseEnrollment(userId: number, courseId: number): Promise<CourseEnrollment | null> {
    return await prisma.courseEnrollment.findFirst({
      where: { userId, courseId }
    });
  }

  // Student Progress Implementation - Immediate access to all lessons
  async initializeStudentProgress(enrollmentId: number): Promise<void> {
    const enrollment = await prisma.courseEnrollment.findUnique({
      where: { id: enrollmentId },
      include: { course: { include: { lessons: true } } }
    });

    if (!enrollment) return;

    // Create progress records for all lessons - UNLOCK ALL IMMEDIATELY
    const progressRecords = enrollment.course.lessons.map(lesson => ({
      enrollmentId,
      lessonId: lesson.id,
      weekNumber: lesson.weekNumber,
      unlockedAt: new Date() // Unlock all lessons immediately upon enrollment
    }));

    if (progressRecords.length > 0) {
      await prisma.studentProgress.createMany({
        data: progressRecords
      });
    }
  }

  async getStudentProgress(enrollmentId: number): Promise<StudentProgress[]> {
    return await prisma.studentProgress.findMany({
      where: { enrollmentId },
      orderBy: { weekNumber: 'asc' }
    });
  }

  async unlockNextLesson(enrollmentId: number): Promise<StudentProgress | null> {
    // This method is kept for backwards compatibility but not needed with immediate access
    // Instead, unlock all remaining lessons
    await this.unlockAllLessons(enrollmentId);
    return null;
  }

  async unlockAllLessons(enrollmentId: number): Promise<void> {
    await prisma.studentProgress.updateMany({
      where: {
        enrollmentId,
        unlockedAt: null
      },
      data: { unlockedAt: new Date() }
    });
  }

  async markLessonViewed(enrollmentId: number, lessonId: number): Promise<void> {
    await prisma.studentProgress.updateMany({
      where: { enrollmentId, lessonId },
      data: { viewedAt: new Date() }
    });
  }

  async markLessonCompleted(enrollmentId: number, lessonId: number): Promise<void> {
    await prisma.studentProgress.updateMany({
      where: { enrollmentId, lessonId },
      data: { completedAt: new Date() }
    });
  }

  async getAvailableLessons(enrollmentId: number): Promise<Lesson[]> {
    const unlockedProgress = await prisma.studentProgress.findMany({
      where: {
        enrollmentId,
        unlockedAt: { not: null }
      }
    });

    if (unlockedProgress.length === 0) return [];

    const lessonIds = unlockedProgress.map(p => p.lessonId);
    return await prisma.lesson.findMany({
      where: { id: { in: lessonIds } },
      orderBy: { weekNumber: 'asc' }
    });
  }

  // Discussion Threads Implementation
  async getLessonDiscussions(lessonId: number): Promise<LessonDiscussion[]> {
    return await prisma.lessonDiscussion.findMany({
      where: {
        lessonId,
        parentId: null
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createDiscussionPost(discussion: InsertLessonDiscussion): Promise<LessonDiscussion> {
    return await prisma.lessonDiscussion.create({ data: discussion });
  }

  async getDiscussionReplies(parentId: number): Promise<LessonDiscussion[]> {
    return await prisma.lessonDiscussion.findMany({
      where: { parentId },
      orderBy: { createdAt: 'asc' }
    });
  }

  // Challenge Progress Implementation (using in-memory for now)
  private challengeProgress: ChallengeProgress | undefined;

  async getChallengeProgress(): Promise<ChallengeProgress | undefined> {
    return this.challengeProgress;
  }

  async updateChallengeProgress(progress: InsertChallengeProgress): Promise<ChallengeProgress> {
    this.challengeProgress = {
      id: 1,
      currentDay: progress.currentDay ?? 1,
      plantsGreeted: progress.plantsGreeted ?? 0,
      isCompleted: progress.isCompleted ?? false,
      remindersEnabled: progress.remindersEnabled ?? true,
      soundsEnabled: progress.soundsEnabled ?? false,
      updatedAt: new Date()
    };
    return this.challengeProgress;
  }

  async resetChallengeProgress(): Promise<void> {
    this.challengeProgress = undefined;
    await prisma.plantGreeting.deleteMany();
  }

  // Podcast Management Implementation
  async getAllPodcastGuests(): Promise<PodcastGuest[]> {
    return await prisma.podcastGuest.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async getPodcastGuestById(id: number): Promise<PodcastGuest | null> {
    return await prisma.podcastGuest.findUnique({ where: { id } });
  }

  async createPodcastGuest(guest: InsertPodcastGuest): Promise<PodcastGuest> {
    return await prisma.podcastGuest.create({ data: guest });
  }

  async updatePodcastGuest(id: number, guest: Partial<InsertPodcastGuest>): Promise<PodcastGuest> {
    return await prisma.podcastGuest.update({
      where: { id },
      data: guest
    });
  }

  async deletePodcastGuest(id: number): Promise<void> {
    await prisma.podcastGuest.delete({ where: { id } });
  }

  // Outreach Campaigns Implementation
  async getOutreachCampaigns(): Promise<OutreachCampaign[]> {
    return await prisma.outreachCampaign.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async getOutreachCampaignsByGuest(guestId: number): Promise<OutreachCampaign[]> {
    return await prisma.outreachCampaign.findMany({
      where: { guestId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async createOutreachCampaign(campaign: InsertOutreachCampaign): Promise<OutreachCampaign> {
    return await prisma.outreachCampaign.create({ data: campaign });
  }

  async updateOutreachCampaign(id: number, campaign: Partial<InsertOutreachCampaign>): Promise<OutreachCampaign> {
    return await prisma.outreachCampaign.update({
      where: { id },
      data: campaign
    });
  }

  // Podcast Episodes Implementation
  async getAllPodcastEpisodes(): Promise<PodcastEpisode[]> {
    return await prisma.podcastEpisode.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async getPodcastEpisodeById(id: number): Promise<PodcastEpisode | null> {
    return await prisma.podcastEpisode.findUnique({ where: { id } });
  }

  async createPodcastEpisode(episode: InsertPodcastEpisode): Promise<PodcastEpisode> {
    return await prisma.podcastEpisode.create({ data: episode });
  }

  async updatePodcastEpisode(id: number, episode: Partial<InsertPodcastEpisode>): Promise<PodcastEpisode> {
    return await prisma.podcastEpisode.update({
      where: { id },
      data: episode
    });
  }

  // Email Campaigns Implementation
  async getAllEmailCampaigns(): Promise<EmailCampaign[]> {
    return await prisma.emailCampaign.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }

  async getEmailCampaignById(id: number): Promise<EmailCampaign | null> {
    return await prisma.emailCampaign.findUnique({ where: { id } });
  }

  async createEmailCampaign(campaign: InsertEmailCampaign): Promise<EmailCampaign> {
    return await prisma.emailCampaign.create({ data: campaign });
  }

  async updateEmailCampaign(id: number, campaign: Partial<InsertEmailCampaign>): Promise<EmailCampaign> {
    return await prisma.emailCampaign.update({
      where: { id },
      data: campaign
    });
  }

  async deleteEmailCampaign(id: number): Promise<void> {
    await prisma.emailCampaign.delete({ where: { id } });
  }

  // Email Campaign Recipients Implementation
  async getCampaignRecipients(campaignId: number): Promise<EmailCampaignRecipient[]> {
    return await prisma.emailCampaignRecipient.findMany({
      where: { campaignId },
      orderBy: { sentAt: 'desc' }
    });
  }

  async createCampaignRecipient(recipient: InsertEmailCampaignRecipient): Promise<EmailCampaignRecipient> {
    return await prisma.emailCampaignRecipient.create({ data: recipient });
  }

  async updateRecipientStatus(id: number, status: string, messageId?: string): Promise<EmailCampaignRecipient> {
    const updateData: any = { status };
    if (messageId) updateData.providerMessageId = messageId;

    return await prisma.emailCampaignRecipient.update({
      where: { id },
      data: updateData
    });
  }

  // Community Segmentation Implementation
  async getChallengeParticipants(): Promise<{ email: string; name: string; day: number }[]> {
    const participants = await prisma.user.findMany({
      where: {
        plantGreetings: {
          some: {}
        }
      },
      include: {
        plantGreetings: {
          select: { day: true }
        }
      }
    });

    return participants.map(user => ({
      email: user.email,
      name: user.name,
      day: Math.max(...user.plantGreetings.map(g => g.day))
    }));
  }

  async getCourseStudents(courseId?: number): Promise<{ email: string; name: string; progress: number }[]> {
    const enrollments = await prisma.courseEnrollment.findMany({
      where: courseId ? { courseId } : {},
      include: {
        user: { select: { email: true, name: true } },
        studentProgress: {
          where: { completedAt: { not: null } }
        }
      }
    });

    return enrollments.map(enrollment => ({
      email: enrollment.user.email,
      name: enrollment.user.name,
      progress: enrollment.studentProgress.length
    }));
  }

  async getAllUsersForCampaign(): Promise<{ email: string; name: string; membershipTier: string }[]> {
    const users = await prisma.user.findMany({
      select: {
        email: true,
        name: true,
        subscriptionPlan: true
      }
    });

    return users.map(user => ({
      email: user.email,
      name: user.name,
      membershipTier: user.subscriptionPlan || 'free'
    }));
  }

  // Contact Management Implementation
  async getAllContacts(filters?: { tags?: string[]; status?: string }): Promise<Contact[]> {
    const where: any = {};
    
    if (filters?.status) {
      where.status = filters.status;
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      where.tags = { hasSome: filters.tags };
    }

    return await prisma.contact.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
  }

  async getContactById(id: number): Promise<Contact | null> {
    return await prisma.contact.findUnique({ where: { id } });
  }

  async getContactByEmail(email: string): Promise<Contact | null> {
    return await prisma.contact.findUnique({ where: { email: email.toLowerCase() } });
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    return await prisma.contact.create({
      data: {
        ...contact,
        email: contact.email.toLowerCase()
      }
    });
  }

  async updateContact(id: number, contact: Partial<InsertContact>): Promise<Contact> {
    const updateData = { ...contact };
    if (contact.email) {
      updateData.email = contact.email.toLowerCase();
    }

    return await prisma.contact.update({
      where: { id },
      data: updateData
    });
  }

  async deleteContact(id: number): Promise<void> {
    await prisma.contact.delete({ where: { id } });
  }

  async deleteAllContacts(): Promise<void> {
    await prisma.contact.deleteMany();
  }

  async bulkUpsertContacts(contacts: InsertContact[]): Promise<{ added: number; updated: number; skipped: number; invalid: number }> {
    let added = 0;
    let updated = 0;
    let skipped = 0;
    let invalid = 0;

    for (const contact of contacts) {
      try {
        const normalizedEmail = contact.email.toLowerCase();
        const existing = await this.getContactByEmail(normalizedEmail);

        if (existing) {
          const existingTags = existing.tags || [];
          const newTags = contact.tags || [];
          const mergedTags = Array.from(new Set([...existingTags, ...newTags]));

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
    await prisma.contact.update({
      where: { email: email.toLowerCase() },
      data: {
        status: 'unsubscribed',
        unsubscribedAt: new Date()
      }
    });
  }

  // Contact Import Batches Implementation
  async createImportBatch(batch: InsertContactImportBatch): Promise<ContactImportBatch> {
    return await prisma.contactImportBatch.create({ data: batch });
  }

  async getImportBatches(limit: number = 50): Promise<ContactImportBatch[]> {
    return await prisma.contactImportBatch.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit
    });
  }

  // Audience Resolution Implementation
  async resolveAudience(segmentType: string, filters?: any): Promise<{ email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[]> {
    let userEmails: { email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[] = [];
    let contactEmails: { email: string; name: string; source: 'user' | 'contact'; userId?: number; contactId?: number }[] = [];

    // Get users based on segment type
    if (segmentType === 'all_members' || segmentType === 'challenge_participants' || segmentType === 'course_students') {
      if (segmentType === 'challenge_participants') {
        const participants = await this.getChallengeParticipants();
        userEmails = participants.map(p => ({
          email: p.email,
          name: p.name,
          source: 'user' as const
        }));
      } else if (segmentType === 'course_students') {
        const students = await this.getCourseStudents(filters?.courseId);
        userEmails = students.map(s => ({
          email: s.email,
          name: s.name,
          source: 'user' as const
        }));
      } else {
        const allUsers = await this.getAllUsersForCampaign();
        userEmails = allUsers.map(u => ({
          email: u.email,
          name: u.name,
          source: 'user' as const
        }));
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

    contactEmails.forEach(contact => {
      emailMap.set(contact.email.toLowerCase(), contact);
    });

    userEmails.forEach(user => {
      emailMap.set(user.email.toLowerCase(), user);
    });

    return Array.from(emailMap.values());
  }

  async getContactsByTags(tags: string[]): Promise<Contact[]> {
    if (tags.length === 0) return [];

    return await prisma.contact.findMany({
      where: {
        status: 'subscribed',
        tags: { hasSome: tags }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getContactsCount(filters?: { tags?: string[]; status?: string }): Promise<number> {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.tags && filters.tags.length > 0) {
      where.tags = { hasSome: filters.tags };
    }

    return await prisma.contact.count({ where });
  }

  // Group Management Implementation
  async getAllGroups(): Promise<Group[]> {
    return await prisma.group.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getGroupById(id: number): Promise<Group | null> {
    return await prisma.group.findUnique({ where: { id } });
  }

  async getGroupByInviteCode(inviteCode: string): Promise<Group | null> {
    return await prisma.group.findFirst({
      where: { inviteCode, isActive: true }
    });
  }

  async createGroup(group: InsertGroup): Promise<Group> {
    const result = await prisma.$transaction(async (tx) => {
      const newGroup = await tx.group.create({ data: group });

      // Auto-add creator as leader
      await tx.groupMembership.create({
        data: {
          groupId: newGroup.id,
          userId: newGroup.createdBy,
          role: 'leader',
          status: 'active'
        }
      });

      return newGroup;
    });

    return result;
  }

  async updateGroup(id: number, group: Partial<InsertGroup>): Promise<Group> {
    return await prisma.group.update({
      where: { id },
      data: group
    });
  }

  async deactivateGroup(id: number): Promise<void> {
    await prisma.group.update({
      where: { id },
      data: { isActive: false }
    });
  }

  async getUserGroups(userId: number): Promise<Group[]> {
    const memberships = await prisma.groupMembership.findMany({
      where: { userId, status: 'active' },
      include: { group: true }
    });

    return memberships
      .map(m => m.group)
      .filter(g => g.isActive);
  }

  // Group Membership Management Implementation
  async getGroupMembers(groupId: number): Promise<(GroupMembership & { userName: string; userEmail: string })[]> {
    const memberships = await prisma.groupMembership.findMany({
      where: { groupId },
      include: { user: { select: { name: true, email: true } } }
    });

    return memberships.map(m => ({
      ...m,
      userName: m.user.name,
      userEmail: m.user.email
    }));
  }

  async getUserMemberships(userId: number): Promise<(GroupMembership & { groupName: string; groupType: string })[]> {
    const memberships = await prisma.groupMembership.findMany({
      where: { userId },
      include: { group: { select: { name: true, groupType: true } } }
    });

    return memberships.map(m => ({
      ...m,
      groupName: m.group.name,
      groupType: m.group.groupType
    }));
  }

  async joinGroup(membership: InsertGroupMembership): Promise<GroupMembership> {
    // Check for existing membership
    const existing = await prisma.groupMembership.findFirst({
      where: {
        groupId: membership.groupId,
        userId: membership.userId
      }
    });

    if (existing) {
      throw new Error('User is already a member of this group');
    }

    return await prisma.groupMembership.create({ data: membership });
  }

  async updateMembershipRole(membershipId: number, role: string): Promise<GroupMembership> {
    return await prisma.groupMembership.update({
      where: { id: membershipId },
      data: { role }
    });
  }

  async leaveGroup(groupId: number, userId: number): Promise<void> {
    await prisma.groupMembership.deleteMany({
      where: { groupId, userId }
    });
  }

  async isMember(groupId: number, userId: number): Promise<boolean> {
    const membership = await prisma.groupMembership.findFirst({
      where: { groupId, userId, status: 'active' }
    });
    return !!membership;
  }

  // Group Posts Implementation
  async getGroupPosts(groupId: number, status?: string): Promise<(GroupPost & { greeting: PlantGreeting; userName: string })[]> {
    const where: any = { groupId };
    if (status) {
      where.approvalStatus = status;
    } else {
      where.approvalStatus = 'approved'; // Default to approved posts only
    }

    const posts = await prisma.groupPost.findMany({
      where,
      include: {
        plantGreeting: {
          include: { user: { select: { name: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return posts.map(post => ({
      ...post,
      greeting: post.plantGreeting,
      userName: post.plantGreeting.user?.name || 'Unknown'
    }));
  }

  async sharePostToGroup(post: InsertGroupPost): Promise<GroupPost> {
    // Check for existing post
    const existing = await prisma.groupPost.findFirst({
      where: {
        plantGreetingId: post.plantGreetingId,
        groupId: post.groupId
      }
    });

    if (existing) {
      throw new Error('This greeting is already shared to this group');
    }

    return await prisma.groupPost.create({ data: post });
  }

  async moderateGroupPost(postId: number, status: string, moderatorId: number): Promise<GroupPost> {
    return await prisma.groupPost.update({
      where: { id: postId },
      data: {
        approvalStatus: status,
        moderatedBy: moderatorId,
        moderatedAt: new Date()
      }
    });
  }

  async getPostsAwaitingModeration(groupId: number): Promise<(GroupPost & { greeting: PlantGreeting; userName: string })[]> {
    return await this.getGroupPosts(groupId, 'pending');
  }

  async removePostFromGroup(postId: number): Promise<void> {
    await prisma.groupPost.delete({ where: { id: postId } });
  }

  async getGlobalGroupPosts(): Promise<any[]> {
    const posts = await prisma.groupPost.findMany({
      where: {
        approvalStatus: 'approved',
        sharedGlobally: true
      },
      include: {
        plantGreeting: {
          include: { user: { select: { name: true } } }
        },
        group: { select: { id: true, name: true, groupType: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return posts.map(post => ({
      id: post.id,
      latitude: post.plantGreeting.latitude,
      longitude: post.plantGreeting.longitude,
      plant_name: post.plantGreeting.plantName,
      plant_number: post.plantGreeting.plantNumber,
      locationName: post.plantGreeting.locationName,
      day: post.plantGreeting.day,
      reflection: post.plantGreeting.reflection,
      groupId: post.group.id,
      groupName: post.group.name,
      groupType: post.group.groupType,
      user_name: post.plantGreeting.user?.name || 'Unknown',
      createdAt: post.createdAt.toISOString()
    }));
  }
}

// Export Prisma storage instance
export const storage = new PrismaStorage();
