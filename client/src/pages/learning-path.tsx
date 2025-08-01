import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Brain, 
  Target, 
  Clock, 
  CheckCircle, 
  ArrowRight, 
  Lightbulb, 
  BookOpen,
  RefreshCw,
  Settings,
  TrendingUp,
  User
} from "lucide-react";
import { Link } from "wouter";
import type { 
  LearningPathRecommendation, 
  UserLearningPreferences, 
  UserLearningAnalytics 
} from "@shared/schema";

export default function LearningPathPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recommendations, isLoading: recommendationsLoading } = useQuery<LearningPathRecommendation[]>({
    queryKey: ["/api/recommendations"],
    enabled: !!user,
  });

  const { data: preferences } = useQuery<UserLearningPreferences>({
    queryKey: ["/api/learning-preferences"],
    enabled: !!user,
  });

  const { data: analytics } = useQuery<UserLearningAnalytics>({
    queryKey: ["/api/learning-analytics"],
    enabled: !!user,
  });

  const generateRecommendationsMutation = useMutation({
    mutationFn: () => apiRequest("/api/generate-recommendations", "POST"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/learning-analytics"] });
      toast({
        title: "Recommendations Updated",
        description: "Your personalized learning path has been refreshed with new recommendations."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to generate new recommendations",
        variant: "destructive"
      });
    }
  });

  const completeRecommendationMutation = useMutation({
    mutationFn: (recommendationId: number) => apiRequest(`/api/recommendations/${recommendationId}/complete`, "POST"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/learning-analytics"] });
    }
  });

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case "next_lesson": return <BookOpen className="h-5 w-5" />;
      case "review_suggested": return <RefreshCw className="h-5 w-5" />;
      case "skill_building": return <Target className="h-5 w-5" />;
      case "practice_area": return <Lightbulb className="h-5 w-5" />;
      default: return <Brain className="h-5 w-5" />;
    }
  };

  const getRecommendationColor = (type: string) => {
    switch (type) {
      case "next_lesson": return "bg-green-100 text-green-800 border-green-200";
      case "review_suggested": return "bg-blue-100 text-blue-800 border-blue-200";
      case "skill_building": return "bg-purple-100 text-purple-800 border-purple-200";
      case "practice_area": return "bg-orange-100 text-orange-800 border-orange-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case "beginner": return "bg-green-50 text-green-700 border-green-200";
      case "intermediate": return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "advanced": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="text-center py-8">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
            <p className="text-gray-600 mb-4">Please sign in to access your personalized learning path.</p>
            <Link href="/auth">
              <Button>Sign In</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 space-y-8">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-green-800 mb-2">Your Learning Path</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Personalized recommendations to guide your plant consciousness journey, 
            tailored to your progress, preferences, and learning goals.
          </p>
        </div>

        {/* Quick Stats */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="text-center py-4">
                <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-800">{analytics.engagementScore || 50}%</div>
                <div className="text-sm text-gray-600">Engagement</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="text-center py-4">
                <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-800">{analytics.totalLearningTime || 0}m</div>
                <div className="text-sm text-gray-600">Total Time</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="text-center py-4">
                <Target className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-800">{analytics.completionRate || "0"}%</div>
                <div className="text-sm text-gray-600">Completion</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="text-center py-4">
                <CheckCircle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-orange-800">{analytics.learningStreak || 0}</div>
                <div className="text-sm text-gray-600">Day Streak</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Button 
            onClick={() => generateRecommendationsMutation.mutate()}
            disabled={generateRecommendationsMutation.isPending}
            className="bg-green-600 hover:bg-green-700"
          >
            {generateRecommendationsMutation.isPending ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Brain className="mr-2 h-4 w-4" />
                Refresh Recommendations
              </>
            )}
          </Button>
          
          <Link href="/learning-preferences">
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Learning Preferences
            </Button>
          </Link>
        </div>

        {/* Recommendations */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-green-800">Personalized Recommendations</h2>
            {recommendations && (
              <Badge variant="secondary">{recommendations.length} Active</Badge>
            )}
          </div>

          {recommendationsLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="py-8">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : recommendations && recommendations.length > 0 ? (
            <div className="space-y-4">
              {recommendations.map((recommendation) => (
                <Card key={recommendation.id} className="border-l-4 border-l-green-500 hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded ${getRecommendationColor(recommendation.recommendationType)}`}>
                          {getRecommendationIcon(recommendation.recommendationType)}
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg text-green-800 mb-2">
                            {recommendation.title}
                          </CardTitle>
                          <div className="flex flex-wrap gap-2 mb-3">
                            <Badge variant="outline" className={getRecommendationColor(recommendation.recommendationType)}>
                              {recommendation.recommendationType.replace('_', ' ')}
                            </Badge>
                            {recommendation.difficulty && (
                              <Badge variant="outline" className={getDifficultyColor(recommendation.difficulty)}>
                                {recommendation.difficulty}
                              </Badge>
                            )}
                            {recommendation.estimatedDuration && (
                              <Badge variant="outline" className="text-gray-600">
                                <Clock className="mr-1 h-3 w-3" />
                                {recommendation.estimatedDuration}min
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Priority</div>
                        <div className="text-lg font-semibold text-green-700">
                          {recommendation.priority || 50}/100
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <p className="text-gray-700">{recommendation.description}</p>
                    
                    {recommendation.reasoning && (
                      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                        <div className="text-sm font-medium text-blue-800 mb-1">Why this is recommended:</div>
                        <div className="text-sm text-blue-700">{recommendation.reasoning}</div>
                      </div>
                    )}

                    {recommendation.tags && Array.isArray(recommendation.tags) && recommendation.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {recommendation.tags.map((tag: string, index: number) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag.replace('_', ' ')}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        {recommendation.targetLessonId ? (
                          <Link href={`/course-lessons?courseId=8`}>
                            <Button>
                              <BookOpen className="mr-2 h-4 w-4" />
                              Go to Lesson
                            </Button>
                          </Link>
                        ) : (
                          <Button variant="outline">
                            <Lightbulb className="mr-2 h-4 w-4" />
                            Start Practice
                          </Button>
                        )}
                        
                        <Button 
                          variant="outline"
                          onClick={() => completeRecommendationMutation.mutate(recommendation.id)}
                          disabled={completeRecommendationMutation.isPending}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Mark Complete
                        </Button>
                      </div>
                      
                      {recommendation.expiresAt && (
                        <div className="text-sm text-gray-500">
                          Expires: {new Date(recommendation.expiresAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Brain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Recommendations Yet</h3>
                <p className="text-gray-500 mb-6">
                  Start learning and complete some lessons to receive personalized recommendations tailored to your journey.
                </p>
                <div className="flex gap-4 justify-center">
                  <Link href="/courses">
                    <Button>
                      <BookOpen className="mr-2 h-4 w-4" />
                      Browse Courses
                    </Button>
                  </Link>
                  <Button 
                    variant="outline"
                    onClick={() => generateRecommendationsMutation.mutate()}
                    disabled={generateRecommendationsMutation.isPending}
                  >
                    <Brain className="mr-2 h-4 w-4" />
                    Generate Recommendations
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}