import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, BookOpen, ChevronRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";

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
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: courses, isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery<Enrollment[]>({
    queryKey: ["/api/my-enrollments"],
    enabled: isAuthenticated,
  });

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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-green-800 mb-2">
          Plant Wisdom Courses
        </h1>
        <p className="text-gray-600">
          Deepen your connection with the plant kingdom through structured learning journeys
        </p>
      </div>

      {/* My Enrolled Courses */}
      {isAuthenticated && enrollments && enrollments.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-green-700 mb-6">My Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                    
                    <Link href={`/courses/${course.id}/lessons`}>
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

      {/* Free Access Notice */}
      <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-green-100 p-2 rounded-full">
            <BookOpen className="h-5 w-5 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-green-800">
            Free Access Available
          </h3>
        </div>
        <p className="text-green-700 mb-3">
          <strong>Try Lesson 1 completely free!</strong> Experience the full guided plant meditation and plant awareness content without any enrollment required.
        </p>
        <p className="text-sm text-green-600">
          No credit card needed • Full lesson content • Complete video meditation
        </p>
      </div>

      {/* Available Courses */}
      <div>
        <h2 className="text-2xl font-semibold text-green-700 mb-6">Available Courses</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses?.map((course: Course) => (
            <Card key={course.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-green-800">{course.title}</CardTitle>
                    <CardDescription>by {course.instructorName}</CardDescription>
                  </div>
                  {isEnrolled(course.id) && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      Enrolled
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {course.description}
                </p>
                
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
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
                        🌱 Free Lesson 1 Available
                      </p>
                      <p className="text-xs text-green-600">
                        Full guided meditation + plant awareness content
                      </p>
                    </div>
                    <Button 
                      onClick={() => handleDemoAccess(course.id)}
                      variant="outline" 
                      className="w-full border-green-600 text-green-600 hover:bg-green-50 font-medium"
                    >  
                      Try Lesson 1 Free
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                    <Link href="/login">
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        Login to Enroll for Full Course
                      </Button>
                    </Link>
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
  );
}