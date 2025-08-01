import { 
  UserLearningPreferences, 
  UserLearningAnalytics, 
  LearningPathRecommendation,
  InsertLearningPathRecommendation,
  StudentProgress,
  Lesson,
  CourseEnrollment 
} from "@shared/schema";

export interface RecommendationContext {
  userId: number;
  preferences?: UserLearningPreferences;
  analytics?: UserLearningAnalytics;
  progress: StudentProgress[];
  lessons: Lesson[];
  enrollments: CourseEnrollment[];
}

export class LearningPathRecommendationEngine {
  
  /**
   * Generate personalized learning recommendations based on user data
   */
  async generateRecommendations(context: RecommendationContext): Promise<InsertLearningPathRecommendation[]> {
    const recommendations: InsertLearningPathRecommendation[] = [];
    
    // 1. Next Lesson Recommendations
    const nextLessonRecs = this.getNextLessonRecommendations(context);
    recommendations.push(...nextLessonRecs);
    
    // 2. Review/Reinforcement Recommendations  
    const reviewRecs = this.getReviewRecommendations(context);
    recommendations.push(...reviewRecs);
    
    // 3. Skill Building Recommendations
    const skillBuildingRecs = this.getSkillBuildingRecommendations(context);
    recommendations.push(...skillBuildingRecs);
    
    // 4. Practice Area Recommendations
    const practiceRecs = this.getPracticeAreaRecommendations(context);
    recommendations.push(...practiceRecs);
    
    // Sort by priority and return top recommendations
    return recommendations
      .sort((a, b) => (b.priority || 50) - (a.priority || 50))
      .slice(0, 8); // Limit to 8 recommendations
  }
  
  /**
   * Recommend next logical lessons based on current progress
   */
  private getNextLessonRecommendations(context: RecommendationContext): InsertLearningPathRecommendation[] {
    const recommendations: InsertLearningPathRecommendation[] = [];
    const { userId, progress, lessons, preferences } = context;
    
    // Find lessons that are unlocked but not yet viewed
    const unviewedLessons = progress.filter(p => p.unlockedAt && !p.viewedAt);
    
    unviewedLessons.forEach(lessonProgress => {
      const lesson = lessons.find(l => l.id === lessonProgress.lessonId);
      if (!lesson) return;
      
      const priority = this.calculateNextLessonPriority(lessonProgress, preferences);
      
      recommendations.push({
        userId,
        recommendationType: "next_lesson",
        targetLessonId: lesson.id,
        title: `Continue with Week ${lesson.weekNumber}: ${lesson.title}`,
        description: `Continue your plant consciousness journey with this next lesson in your learning path.`,
        reasoning: this.generateNextLessonReasoning(lesson, preferences),
        priority,
        estimatedDuration: this.estimateLessonDuration(lesson),
        difficulty: this.assessLessonDifficulty(lesson),
        tags: this.extractLessonTags(lesson),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 1 week
      });
    });
    
    return recommendations;
  }
  
  /**
   * Recommend reviewing previous lessons for reinforcement
   */
  private getReviewRecommendations(context: RecommendationContext): InsertLearningPathRecommendation[] {
    const recommendations: InsertLearningPathRecommendation[] = [];
    const { userId, progress, lessons, analytics } = context;
    
    // Find completed lessons that might benefit from review
    const completedLessons = progress.filter(p => p.completedAt);
    
    // Prioritize lessons completed more than 2 weeks ago for review
    const lessonsForReview = completedLessons.filter(p => {
      if (!p.completedAt) return false;
      const weeksSinceCompletion = (Date.now() - new Date(p.completedAt).getTime()) / (1000 * 60 * 60 * 24 * 7);
      return weeksSinceCompletion >= 2;
    });
    
    // Recommend review of 1-2 key lessons
    lessonsForReview.slice(0, 2).forEach(lessonProgress => {
      const lesson = lessons.find(l => l.id === lessonProgress.lessonId);
      if (!lesson) return;
      
      recommendations.push({
        userId,
        recommendationType: "review_suggested",
        targetLessonId: lesson.id,
        title: `Review: ${lesson.title}`,
        description: `Revisit this foundational lesson to deepen your understanding and integration.`,
        reasoning: `Research shows that reviewing material after 2+ weeks significantly improves long-term retention and practical application of plant communication techniques.`,
        priority: 35,
        estimatedDuration: Math.floor((this.estimateLessonDuration(lesson) || 20) * 0.7), // 30% faster on review
        difficulty: "beginner",
        tags: ["review", "reinforcement", ...this.extractLessonTags(lesson)],
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // Expires in 2 weeks
      });
    });
    
    return recommendations;
  }
  
  /**
   * Recommend skill-building activities based on struggle areas
   */
  private getSkillBuildingRecommendations(context: RecommendationContext): InsertLearningPathRecommendation[] {
    const recommendations: InsertLearningPathRecommendation[] = [];
    const { userId, analytics, preferences } = context;
    
    if (!analytics?.strugglingAreas) return recommendations;
    
    const strugglingAreas = Array.isArray(analytics.strugglingAreas) ? analytics.strugglingAreas : [];
    
    strugglingAreas.forEach((area: string) => {
      const skillRecommendation = this.createSkillBuildingRecommendation(userId, area, preferences);
      if (skillRecommendation) {
        recommendations.push(skillRecommendation);
      }
    });
    
    return recommendations;
  }
  
  /**
   * Recommend practice areas based on learning goals and preferences
   */
  private getPracticeAreaRecommendations(context: RecommendationContext): InsertLearningPathRecommendation[] {
    const recommendations: InsertLearningPathRecommendation[] = [];
    const { userId, preferences, analytics } = context;
    
    if (!preferences?.learningGoals) return recommendations;
    
    const learningGoals = Array.isArray(preferences.learningGoals) ? preferences.learningGoals : [];
    
    learningGoals.forEach((goal: string) => {
      const practiceRec = this.createPracticeAreaRecommendation(userId, goal, preferences, analytics);
      if (practiceRec) {
        recommendations.push(practiceRec);
      }
    });
    
    return recommendations;
  }
  
  // Helper methods for priority calculation and content generation
  
  private calculateNextLessonPriority(progress: StudentProgress, preferences?: UserLearningPreferences): number {
    let priority = 70; // Base priority for next lessons
    
    // Increase priority if lesson was unlocked recently
    if (progress.unlockedAt) {
      const daysUnlocked = (Date.now() - new Date(progress.unlockedAt).getTime()) / (1000 * 60 * 60 * 24);
      if (daysUnlocked < 3) priority += 20; // Recently unlocked
      if (daysUnlocked > 7) priority -= 10; // Been waiting too long
    }
    
    // Adjust based on learning frequency preference
    if (preferences?.practiceFrequency === "daily") priority += 10;
    
    return Math.min(100, Math.max(1, priority));
  }
  
  private generateNextLessonReasoning(lesson: Lesson, preferences?: UserLearningPreferences): string {
    const baseReasoning = `This lesson builds on your previous learning and introduces new concepts for deepening your plant consciousness practice.`;
    
    if (preferences?.learningGoals) {
      const goals = Array.isArray(preferences.learningGoals) ? preferences.learningGoals : [];
      if (goals.includes("deepen_plant_connection")) {
        return `${baseReasoning} This aligns with your goal of deepening plant connection through structured practice.`;
      }
    }
    
    return baseReasoning;
  }
  
  private estimateLessonDuration(lesson: Lesson): number {
    // Estimate based on content length and presence of video
    const baseTime = 15; // Base 15 minutes
    const contentLength = lesson.content?.length || 0;
    const contentTime = Math.floor(contentLength / 100); // Rough reading time
    const videoTime = lesson.videoUrl ? 20 : 0; // Add time for video content
    
    return baseTime + contentTime + videoTime;
  }
  
  private assessLessonDifficulty(lesson: Lesson): string {
    // Simple difficulty assessment based on week number and content keywords
    if (lesson.weekNumber <= 2) return "beginner";
    if (lesson.weekNumber >= 8) return "advanced";
    return "intermediate";
  }
  
  private extractLessonTags(lesson: Lesson): string[] {
    const tags: string[] = [];
    const content = lesson.content?.toLowerCase() || "";
    
    if (content.includes("meditation")) tags.push("meditation");
    if (content.includes("communication")) tags.push("plant_communication");
    if (content.includes("tree")) tags.push("tree_attunement");
    if (content.includes("energy")) tags.push("energy_work");
    if (content.includes("garden")) tags.push("garden_wisdom");
    if (lesson.videoUrl) tags.push("video_content");
    
    return tags;
  }
  
  private createSkillBuildingRecommendation(
    userId: number, 
    strugglingArea: string, 
    preferences?: UserLearningPreferences
  ): InsertLearningPathRecommendation | null {
    
    const skillBuilding: Record<string, any> = {
      "plant_communication": {
        title: "Practice Plant Communication Techniques",
        description: "Focused exercises to improve your ability to sense and interpret plant communications.",
        reasoning: "Your progress shows this area could benefit from additional practice. These exercises will help build confidence.",
        duration: preferences?.sessionDuration || 25,
        tags: ["skill_building", "plant_communication", "practice"]
      },
      "meditation": {
        title: "Deepen Your Meditation Practice", 
        description: "Guided meditations specifically designed to enhance plant consciousness awareness.",
        reasoning: "Strengthening your meditation foundation will improve all aspects of your plant connection practice.",
        duration: preferences?.sessionDuration || 20,
        tags: ["skill_building", "meditation", "foundation"]
      },
      "intuition": {
        title: "Intuition Development Exercises",
        description: "Simple daily practices to develop and trust your intuitive plant sensing abilities.",
        reasoning: "Building intuitive skills is key to authentic plant communication. These exercises offer gentle, progressive development.",
        duration: preferences?.sessionDuration || 15,
        tags: ["skill_building", "intuition", "sensing"]
      }
    };
    
    const skill = skillBuilding[strugglingArea];
    if (!skill) return null;
    
    return {
      userId,
      recommendationType: "skill_building",
      title: skill.title,
      description: skill.description,
      reasoning: skill.reasoning,
      priority: 60,
      estimatedDuration: skill.duration,
      difficulty: "beginner",
      tags: skill.tags,
      expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) // 10 days
    };
  }
  
  private createPracticeAreaRecommendation(
    userId: number,
    goal: string,
    preferences?: UserLearningPreferences,
    analytics?: UserLearningAnalytics
  ): InsertLearningPathRecommendation | null {
    
    const practiceAreas: Record<string, any> = {
      "deepen_plant_connection": {
        title: "Daily Plant Sitting Practice",
        description: "Establish a consistent practice of sitting quietly with plants to deepen your connection.",
        reasoning: "Regular plant sitting practice is the foundation for developing authentic plant relationships and communication.",
        tags: ["practice", "connection", "daily_practice"]
      },
      "develop_intuition": {
        title: "Intuitive Plant Sensing Sessions", 
        description: "Practice sensing plant energy, emotions, and communications through structured intuitive exercises.",
        reasoning: "Your learning goals focus on intuition development. These sessions provide practical application opportunities.",
        tags: ["practice", "intuition", "sensing"]
      },
      "healing_practice": {
        title: "Plant-Assisted Healing Work",
        description: "Learn to work with plants as healing partners for yourself and others.",
        reasoning: "This practice area directly supports your healing goals through partnership with plant consciousness.",
        tags: ["practice", "healing", "partnership"]
      },
      "ecological_awareness": {
        title: "Nature Connection Practices",
        description: "Outdoor practices to develop broader ecological awareness and environmental sensitivity.",
        reasoning: "Expanding awareness to full ecosystems enhances individual plant communication abilities.",
        tags: ["practice", "ecology", "nature_connection"]
      }
    };
    
    const practice = practiceAreas[goal];
    if (!practice) return null;
    
    return {
      userId,
      recommendationType: "practice_area",
      title: practice.title,
      description: practice.description,
      reasoning: practice.reasoning,
      priority: 45,
      estimatedDuration: preferences?.sessionDuration || 30,
      difficulty: "intermediate",
      tags: practice.tags,
      expiresAt: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000) // 3 weeks
    };
  }
}