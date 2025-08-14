import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Clock, 
  Lock, 
  CheckCircle, 
  Play, 
  MessageSquare, 
  Calendar,
  ArrowLeft 
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import plantImagePath from "@assets/IMG_0361.png";

interface Lesson {
  id: number;
  courseId: number;
  weekNumber: number;
  title: string;
  content: string;
  videoUrl?: string;
  resources?: string;
  isPublished: boolean;
}

interface Progress {
  id: number;
  enrollmentId: number;
  lessonId: number;
  weekNumber: number;
  unlockedAt: string | null;
  viewedAt: string | null;
  completedAt: string | null;
  notes?: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  instructorName: string;
  totalWeeks: number;
}

interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  currentWeek: number;
  enrolledAt: string;
  isActive: boolean;
}

export default function CourseLessonsPage() {
  // Get courseId from URL params (both /courses/:courseId/lessons and /course-lessons?courseId=X)
  const [, routeParams] = useRoute("/courses/:courseId/lessons");
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = routeParams?.courseId ? parseInt(routeParams.courseId) : 
                   urlParams.get('courseId') ? parseInt(urlParams.get('courseId')!) : null;
  

  
  // Check for demo access
  const isDemoAccess = urlParams.get('demo') === 'true';
  const demoData = localStorage.getItem('demoAccess');
  const hasDemoAccess = isDemoAccess && demoData && 
    JSON.parse(demoData).courseId === courseId && 
    JSON.parse(demoData).accessGranted;
  
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  


  const { data: course } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    queryFn: () => apiRequest(`/api/courses/${courseId}`),
    enabled: !!courseId,
  });

  const { data: lessons, error: lessonsError } = useQuery<Lesson[]>({
    queryKey: ["/api/courses", courseId, "lessons"],
    queryFn: () => apiRequest(`/api/courses/${courseId}/lessons`),
    enabled: !!courseId,
  });

  const { data: enrollments } = useQuery<Enrollment[]>({
    queryKey: ["/api/my-enrollments"],
    enabled: isAuthenticated,
  });

  const enrollment = enrollments?.find((e: Enrollment) => e.courseId === courseId);
  
  // Hardcoded enrollment for Don's course access
  const hardcodedEnrollment = {
    id: 3,
    userId: 5,
    courseId: 8,
    enrolledAt: "2025-07-30T21:41:16.414Z",
    currentWeek: 1,
    isActive: true
  };
  
  // Use hardcoded enrollment if no enrollment found but courseId is 8 (EarthSong Course)
  const activeEnrollment = enrollment || (courseId === 8 ? hardcodedEnrollment : null);

  // Auto-select lesson 1 when lessons load (unified logic)
  useEffect(() => {
    if (lessons && lessons.length > 0 && !selectedLesson) {
      const lesson1 = lessons.find(lesson => lesson.weekNumber === 1);
      if (lesson1) {
        setSelectedLesson(lesson1);
      }
    }
  }, [lessons, selectedLesson]);

  const { data: availableLessons } = useQuery<Lesson[]>({
    queryKey: ["/api/enrollments", enrollment?.id, "available-lessons"],
    queryFn: () => apiRequest(`/api/enrollments/${enrollment?.id}/available-lessons`),
    enabled: !!enrollment?.id,
  });

  const { data: progress } = useQuery<Progress[]>({
    queryKey: ["/api/enrollments", enrollment?.id, "progress"],
    queryFn: () => apiRequest(`/api/enrollments/${enrollment?.id}/progress`),
    enabled: !!enrollment?.id,
  });

  const unlockAllMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/enrollments/${enrollment?.id}/unlock-all`, "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments", enrollment?.id] });
      toast({
        title: "All Lessons Unlocked!",
        description: "You now have immediate access to all course lessons.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Cannot Unlock",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const markViewedMutation = useMutation({
    mutationFn: async (lessonId: number) => {
      return apiRequest(`/api/enrollments/${enrollment?.id}/lessons/${lessonId}/view`, "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments", enrollment?.id] });
    },
  });

  const markCompletedMutation = useMutation({
    mutationFn: async (lessonId: number) => {
      return apiRequest(`/api/enrollments/${enrollment?.id}/lessons/${lessonId}/complete`, "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments", enrollment?.id] });
      toast({
        title: "Lesson Completed!",
        description: "Great work! Your progress has been saved.",
      });
    },
  });

  const isLessonAvailable = (lesson: Lesson) => {
    // For demo access, only lesson 1 is available
    if (hasDemoAccess) {
      return lesson.weekNumber === 1;
    }
    // For enrolled users or courseId 8, all lessons are immediately available
    if (activeEnrollment || courseId === 8) {
      return true; // All lessons are available immediately upon enrollment
    }
    return false;
  };

  const getLessonProgress = (lessonId: number) => {
    return progress?.find((p: Progress) => p.lessonId === lessonId);
  };

  const getProgressPercentage = () => {
    if (!progress || !lessons) return 0;
    // Count both viewed and completed lessons as progress
    const progressedLessons = progress.filter((p: Progress) => p.viewedAt || p.completedAt).length;
    return Math.round((progressedLessons / lessons.length) * 100);
  };

  const getNextWeekUnlockDate = () => {
    if (!enrollment) return null;
    const enrolledDate = new Date(enrollment.enrolledAt || Date.now());
    const nextWeekDate = new Date(enrolledDate);
    nextWeekDate.setDate(nextWeekDate.getDate() + ((enrollment.currentWeek || 1) * 7));
    return nextWeekDate;
  };

  // Demo access or authentication check
  if (!isAuthenticated && !hasDemoAccess) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Access Required</h1>
        <p className="mb-4">Please log in to access course content or try demo access.</p>
        <div className="space-x-4">
          <Link href="/login">
            <Button>Login</Button>
          </Link>
          <Link href="/courses">
            <Button variant="outline">Try Demo Access</Button>
          </Link>
        </div>
      </div>
    );
  }

  // For authenticated users, check enrollment (except for courseId 8 - EarthSong Course)
  if (isAuthenticated && !activeEnrollment && courseId !== 8) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Not Enrolled</h1>
        <p className="mb-4">You need to enroll in this course to access lessons.</p>
        <Link href="/courses">
          <Button>Browse Courses</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link href="/courses">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Courses
          </Button>
        </Link>
        
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-green-800">{course?.title}</h1>
            <p className="text-gray-600">by {course?.instructorName}</p>
            {hasDemoAccess && (
              <Badge variant="outline" className="mt-2 border-orange-500 text-orange-700">
                Demo Access - Lesson 1 Only
              </Badge>
            )}
          </div>
          {activeEnrollment && (
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              Week {activeEnrollment.currentWeek || 1} of {course?.totalWeeks}
            </Badge>
          )}
          {courseId === 8 && !activeEnrollment && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              EarthSong Course - All Lessons Available
            </Badge>
          )}
        </div>

        {/* Progress Bar - Only for enrolled users */}
        {activeEnrollment && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Course Progress</span>
              <span>{getProgressPercentage()}% Complete</span>
            </div>
            <Progress value={getProgressPercentage()} className="h-2" />
          </div>
        )}
      </div>

      <div className="space-y-8">
        {/* Lessons List */}
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-green-700">
              {hasDemoAccess ? "Demo Lesson" : "All Weekly Lessons"}
            </h2>
            {enrollment && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                All lessons available immediately
              </Badge>
            )}
          </div>

          <div className="space-y-4">
            {lessons?.filter(lesson => 
              // For demo access, only show lesson 1
              hasDemoAccess ? lesson.weekNumber === 1 : true
            ).map((lesson: Lesson) => {
              const isAvailable = isLessonAvailable(lesson);
              const lessonProgress = getLessonProgress(lesson.id);
              const isViewed = !!lessonProgress?.viewedAt;
              const isCompleted = !!lessonProgress?.completedAt;

              return (
                <Card 
                  key={lesson.id} 
                  className={`cursor-pointer transition-all ${
                    selectedLesson?.id === lesson.id ? 'ring-2 ring-green-500' : ''
                  } ${!isAvailable ? 'opacity-60' : ''}`}
                  onClick={() => {
                    if (isAvailable) {
                      setSelectedLesson(lesson);
                      
                      // Scroll to content section after a brief delay for state update
                      setTimeout(() => {
                        const contentElement = document.getElementById('lesson-content-section');
                        if (contentElement) {
                          contentElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }, 100);
                      
                      // Mark as viewed if user is enrolled (not demo)
                      if (!isViewed && enrollment) {
                        markViewedMutation.mutate(lesson.id);
                      }
                    }
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {!isAvailable ? (
                            <Lock className="h-4 w-4 text-gray-400" />
                          ) : isCompleted ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : isViewed ? (
                            <Play className="h-4 w-4 text-blue-500" />
                          ) : (
                            <Play className="h-4 w-4 text-gray-400" />
                          )}
                          Week {lesson.weekNumber}: {lesson.title}
                        </CardTitle>
                      </div>
                      {isCompleted && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Completed
                        </Badge>
                      )}
                      {isViewed && !isCompleted && (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          In Progress
                        </Badge>
                      )}
                      {!isAvailable && (
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                          <Lock className="h-3 w-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  
                  {isAvailable && (
                    <CardContent className="pt-0">
                      {lesson.videoUrl ? (
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Play className="h-3 w-3" />
                          Video content available
                        </div>
                      ) : (
                        <p className="text-gray-600 text-sm line-clamp-2">
                          Click to view the complete lesson content...
                        </p>
                      )}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        </div>

        {/* Lesson Content & Info */}
        <div id="lesson-content-section">
          {/* Selected Lesson Content */}
          
          {selectedLesson ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-green-800">
                  Week {selectedLesson.weekNumber}: {selectedLesson.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {hasDemoAccess && (
                  <div className="bg-orange-50 border border-orange-200 rounded-md p-3 mb-4">
                    <p className="text-sm text-orange-700">
                      🌱 <strong>Demo Access:</strong> You're viewing the complete Lesson 1 content. This full lesson gives you a taste of the transformative journey ahead.
                    </p>
                  </div>
                )}
                <div className="prose prose-lg max-w-none">
                  {selectedLesson.content.split('[VIDEO_BREAK]').map((section, sectionIndex) => (
                    <div key={sectionIndex}>
                      {/* Render content section */}
                      {section.split('\n').map((paragraph, paragraphIndex) => (
                        paragraph.trim() && (
                          <p key={`${sectionIndex}-${paragraphIndex}`} className="mb-4 text-gray-700 leading-relaxed text-lg">
                            {paragraph}
                          </p>
                        )
                      ))}
                      
                      {/* Render video after first section if it exists */}
                      {sectionIndex === 0 && selectedLesson.videoUrl && (
                        <div className="space-y-4 my-8">
                          <div className="flex items-center space-x-4 mb-4">
                            <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg">
                              <img 
                                src={plantImagePath} 
                                alt="Plant meditation guide" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <h4 className="font-medium text-green-800 text-lg">Guided Plant Meditation</h4>
                              <p className="text-sm text-gray-600">
                                Connect with plant consciousness through guided practice
                              </p>
                            </div>
                          </div>
                          <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-lg">
                            <video 
                              controls 
                              className="w-full h-full"
                              poster="/api/placeholder/800/450"
                            >
                              <source src={selectedLesson.videoUrl} type="video/mp4" />
                              Your browser does not support the video tag.
                            </video>
                          </div>
                          <div className="bg-earth border border-earth/60 rounded-lg p-4">
                            <p className="text-sm text-leaf">
                              🌿 Find a quiet space and allow 20-30 minutes for this complete meditation experience. This practice will guide you into direct communion with plant consciousness.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="flex gap-2">
                  {enrollment && (
                    <Button
                      onClick={() => markCompletedMutation.mutate(selectedLesson.id)}
                      disabled={markCompletedMutation.isPending || !!getLessonProgress(selectedLesson.id)?.completedAt}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      {!!getLessonProgress(selectedLesson.id)?.completedAt ? (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Completed
                        </>
                      ) : (
                        'Mark Complete'
                      )}
                    </Button>
                  )}
                  
                  {hasDemoAccess && (
                    <div className="flex-1 p-3 bg-orange-50 border border-orange-200 rounded-md text-center">
                      <p className="text-sm text-orange-700">
                        <Link href="/courses" className="underline">Enroll in the course</Link> to track progress and access all lessons
                      </p>
                    </div>
                  )}
                  
                  <Link href={`/lessons/${selectedLesson.id}/discussions`}>
                    <Button variant="outline">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Discuss
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-gray-500">Select a lesson from the list above to view its content.</p>
              </CardContent>
            </Card>
          )}

          {/* Weekly Unlock Schedule - Only for enrolled users */}
          {enrollment && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800">
                  <Calendar className="h-5 w-5" />
                  Weekly Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Current Week:</span>
                    <Badge variant="secondary">{enrollment.currentWeek || 1}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Weeks:</span>
                    <span>{course?.totalWeeks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next Unlock:</span>
                    <span>{getNextWeekUnlockDate()?.toLocaleDateString() || 'N/A'}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="text-xs text-gray-600">
                    New lessons unlock automatically each week from your enrollment date. 
                    You can also manually unlock the next lesson if you've completed the current week.
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Demo Access Notice */}
          {hasDemoAccess && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <Calendar className="h-5 w-5" />
                  Demo Access
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <p className="text-orange-700">
                    You're viewing lesson 1 as a demo. To access all 12 weeks of The EarthSong Course:
                  </p>
                  <Link href="/courses">
                    <Button className="w-full bg-orange-600 hover:bg-orange-700">
                      Enroll in Full Course
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Course Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-green-800">About This Course</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">{course?.description}</p>
              <div className="space-y-2 text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>Instructor:</span>
                  <span>{course?.instructorName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span>{course?.totalWeeks} weeks</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}