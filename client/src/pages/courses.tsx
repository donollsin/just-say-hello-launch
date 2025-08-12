import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, BookOpen, ChevronRight, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { useEffect } from "react";

interface Course {
  id: number;
  title: string;
  description: string;
  instructorName: string;
  totalWeeks: number;
  isActive: boolean;
  createdAt: string;
}

interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  enrolledAt: string;
  currentWeek: number;
  isActive: boolean;
}

export default function CoursesPage() {
  // Debug log to verify component is loading
  console.log('CoursesPage component rendered at:', new Date().toISOString());
  
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: courses, isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery<Enrollment[]>({
    queryKey: ["/api/my-enrollments"],
    enabled: isAuthenticated,
  });

  // Auto-redirect enrolled users directly to their course lessons
  useEffect(() => {
    console.log('Courses page redirect effect:', { isAuthenticated, user });
    
    // Simple redirect logic: if user is authenticated and is Don, go directly to course lessons
    if (isAuthenticated && user && user.email === 'don@grassrootsherbalism.com') {
      const urlParams = new URLSearchParams(window.location.search);
      const stayOnCoursesPage = urlParams.get('stay') === 'true';
      
      if (!stayOnCoursesPage) {
        console.log('Redirecting Don to EarthSong course lessons');
        window.location.href = '/course-lessons?courseId=8';
        return;
      }
    }
  }, [isAuthenticated, user]);

  const enrollMutation = useMutation({
    mutationFn: async (courseId: number) => {
      return apiRequest(`/api/courses/${courseId}/enroll`, "POST");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-enrollments"] });
      toast({
        title: "Enrolled Successfully!",
        description: "Welcome to your new course. Your first lesson is now available.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Enrollment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const isEnrolled = (courseId: number) => {
    return enrollments?.some((enrollment: Enrollment) => 
      enrollment.courseId === courseId && enrollment.isActive
    );
  };

  const getEnrollment = (courseId: number) => {
    return enrollments?.find((enrollment: Enrollment) => 
      enrollment.courseId === courseId && enrollment.isActive
    );
  };

  const handleDemoAccess = (courseId: number) => {
    // Store demo access in localStorage
    localStorage.setItem('demoAccess', JSON.stringify({
      courseId,
      accessGranted: true,
      timestamp: Date.now()
    }));
    
    // Navigate to course lessons
    window.location.href = `/course-lessons?courseId=${courseId}&demo=true`;
  };

  if (coursesLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-gray-200 rounded mb-4"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-natural">
      {/* Navigation Header */}
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 pt-4">
        <Link href="/">
          <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>

      <div className="container mx-auto px-4 pb-8">
        {/* DEBUG BANNER - REMOVE AFTER TESTING */}
        <div className="mb-4 p-3 bg-yellow-200 border-2 border-yellow-400 rounded text-center text-black font-bold">
          🔄 UPDATED: {new Date().toLocaleTimeString()} - CoursesPage Component Loaded
        </div>
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-green-800 mb-2">
            Plant Wisdom Courses
          </h1>
          <p className="text-gray-600">
            Deepen your connection with the plant kingdom through structured learning journeys
          </p>
        </div>



      {/* Direct Access to Course Lessons - Always Show for Testing */}
      <div className="mb-12">
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-green-800 mb-3">🚀 Direct Course Access</h2>
          <p className="text-green-700 mb-4">
            Access your enrolled EarthSong Course with all 12 weekly lessons available immediately:
          </p>
          <div className="flex flex-col gap-3">
            <Link href="/course-lessons?courseId=8">
              <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                Go to EarthSong Course Lessons
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <p className="text-sm text-green-600">
              ✓ All lessons unlocked immediately • ✓ No waiting periods • ✓ Full course access
            </p>
          </div>
        </div>
      </div>

      {/* My Enrolled Courses */}
      {isAuthenticated && enrollments && enrollments.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-green-700 mb-6">My Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {enrollments.map((enrollment: Enrollment) => {
              const course = courses?.find((c: Course) => c.id === enrollment.courseId);
              if (!course) return null;
              
              return (
                <Card key={enrollment.id} className="border-green-200 bg-green-50">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-green-800">{course.title}</CardTitle>
                        <CardDescription>by {course.instructorName}</CardDescription>
                      </div>
                      <Badge variant="secondary" className="bg-green-200 text-green-800">
                        Week {enrollment.currentWeek}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {course.totalWeeks} weeks
                      </div>
                      <div className="flex items-center gap-1">
                        <BookOpen className="h-4 w-4" />
                        In Progress
                      </div>
                    </div>
                    
                    <Link href={`/course-lessons?courseId=${course.id}`}>
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        Continue Learning
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Free Access Notice - Very Prominent */}
      <div className="mb-6 md:mb-8 p-4 md:p-6 bg-gradient-to-r from-emerald-100 to-green-100 border-2 border-emerald-300 rounded-xl shadow-lg">
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center bg-emerald-600 text-white px-4 py-2 rounded-full text-sm font-bold mb-3">
            🎁 FREE TRIAL AVAILABLE
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-emerald-800 mb-2">
            Try Lesson 1 Completely Free!
          </h3>
          <p className="text-emerald-700 text-base md:text-lg font-medium">
            Experience the full guided plant meditation and plant awareness content before you decide to enroll.
          </p>
        </div>
        <div className="bg-white/80 p-3 rounded-lg">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-sm md:text-base text-emerald-700 font-medium">
            <div>✅ No signup required</div>
            <div>✅ Complete 20-min video</div>
            <div>✅ Full lesson content</div>
          </div>
        </div>
      </div>

      {/* Available Courses */}
      <div>
        <h2 className="text-xl md:text-2xl font-semibold text-green-700 mb-4 md:mb-6">Available Courses</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {courses?.map((course: Course) => (
            <Card key={course.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3 md:pb-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0 pr-2">
                    <CardTitle className="text-green-800 text-lg md:text-xl leading-tight">{course.title}</CardTitle>
                    <CardDescription className="text-sm md:text-base">by {course.instructorName}</CardDescription>
                  </div>
                  {isEnrolled(course.id) && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      Enrolled
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-gray-600 mb-4 line-clamp-3 text-sm md:text-base leading-relaxed">
                  {course.description}
                </p>
                
                <div className="flex items-center gap-3 md:gap-4 mb-4 text-xs md:text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {course.totalWeeks} weeks
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    Plant Communication
                  </div>
                </div>

                {!isAuthenticated ? (
                  <div className="space-y-3">
                    <div className="bg-green-50 border border-green-200 rounded-md p-3">
                      <p className="text-sm text-green-700 font-medium mb-1">
                        🌱 Try First, Then Decide
                      </p>
                      <p className="text-xs text-green-600">
                        Free Lesson 1: Full guided meditation + plant awareness content
                      </p>
                    </div>
                    
                    {/* Primary Action: Try Free First */}
                    <Button 
                      onClick={() => handleDemoAccess(course.id)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 md:py-4 text-base md:text-lg shadow-lg hover:shadow-xl transition-all duration-200 min-h-[48px] touch-manipulation"
                      style={{ WebkitTapHighlightColor: 'transparent' }}
                    >  
                      🌱 Try Lesson 1 FREE
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                    
                    {/* Secondary Action: Direct Login */}
                    <div className="text-center">
                      <p className="text-xs text-gray-600 mb-2">
                        Already know you want the full course?
                      </p>
                      <Link href="/login" className="block">
                        <Button 
                          variant="outline" 
                          className="w-full border-green-600 text-green-600 hover:bg-green-50 py-3 md:py-4 text-sm md:text-base font-medium min-h-[48px] touch-manipulation"
                          style={{ WebkitTapHighlightColor: 'transparent' }}
                        >
                          Login to Enroll in Full Course
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : isEnrolled(course.id) ? (
                  <Link href={`/course-lessons?courseId=${course.id}`}>
                    <Button variant="outline" className="w-full">
                      View Course
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <Button 
                      onClick={() => enrollMutation.mutate(course.id)}
                      disabled={enrollMutation.isPending}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                    </Button>
                    <Button 
                      onClick={() => handleDemoAccess(course.id)}
                      variant="outline" 
                      className="w-full border-green-600 text-green-600 hover:bg-green-50"
                    >
                      Try Demo Access
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {courses?.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No courses available</h3>
          <p className="text-gray-600">Check back soon for new course offerings!</p>
        </div>
      )}
      </div>
    </div>
  );
}