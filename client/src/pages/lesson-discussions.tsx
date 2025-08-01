import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MessageSquare, 
  Send, 
  ArrowLeft, 
  Users,
  Clock
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

interface Discussion {
  id: number;
  lessonId: number;
  userId: number;
  userName: string;
  content: string;
  parentId: number | null;
  isInstructorPost: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Lesson {
  id: number;
  title: string;
  weekNumber: number;
  courseId: number;
}

export default function LessonDiscussionsPage() {
  const [, params] = useRoute("/lessons/:lessonId/discussions");
  const lessonId = params?.lessonId ? parseInt(params.lessonId) : null;
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [newPost, setNewPost] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState("");

  const { data: lesson } = useQuery({
    queryKey: ["/api/lessons", lessonId],
    queryFn: () => apiRequest(`/api/lessons/${lessonId}`),
    enabled: !!lessonId,
  });

  const { data: discussions } = useQuery({
    queryKey: ["/api/lessons", lessonId, "discussions"],
    queryFn: () => apiRequest(`/api/lessons/${lessonId}/discussions`),
    enabled: !!lessonId,
  });

  const createPostMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest(`/api/lessons/${lessonId}/discussions`, {
        method: "POST",
        body: JSON.stringify({ content }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons", lessonId, "discussions"] });
      setNewPost("");
      toast({
        title: "Post Created",
        description: "Your discussion post has been added.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Post",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createReplyMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId: number }) => {
      return apiRequest(`/api/lessons/${lessonId}/discussions`, {
        method: "POST",
        body: JSON.stringify({ content, parentId }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lessons", lessonId, "discussions"] });
      setReplyContent("");
      setReplyTo(null);
      toast({
        title: "Reply Added",
        description: "Your reply has been posted.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Reply",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const { data: replies } = useQuery({
    queryKey: ["/api/discussions", replyTo, "replies"],
    queryFn: () => apiRequest(`/api/discussions/${replyTo}/replies`),
    enabled: !!replyTo,
  });

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    createPostMutation.mutate(newPost.trim());
  };

  const handleSubmitReply = (e: React.FormEvent, parentId: number) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    createReplyMutation.mutate({ content: replyContent.trim(), parentId });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Access Required</h1>
        <p className="mb-4">Please log in to participate in discussions.</p>
        <Link href="/login">
          <Button>Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <Link href={`/courses/${lesson?.courseId}/lessons`}>
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course
          </Button>
        </Link>
        
        <div className="flex items-center gap-4 mb-4">
          <MessageSquare className="h-8 w-8 text-green-600" />
          <div>
            <h1 className="text-3xl font-bold text-green-800">
              Week {lesson?.weekNumber}: {lesson?.title}
            </h1>
            <p className="text-gray-600">Community Discussion</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {discussions?.length || 0} posts
          </div>
        </div>
      </div>

      {/* New Post Form */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Start a Discussion</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitPost} className="space-y-4">
            <Textarea
              placeholder="Share your thoughts, questions, or insights about this lesson..."
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              className="min-h-[100px]"
            />
            <div className="flex justify-end">
              <Button 
                type="submit"
                disabled={!newPost.trim() || createPostMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {createPostMutation.isPending ? "Posting..." : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Post Discussion
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Discussion Posts */}
      <div className="space-y-6">
        {discussions?.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No discussions yet</h3>
              <p className="text-gray-600">Be the first to start a conversation about this lesson!</p>
            </CardContent>
          </Card>
        ) : (
          discussions?.map((discussion: Discussion) => (
            <Card key={discussion.id}>
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-green-100 text-green-800">
                      {getInitials(discussion.userName)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{discussion.userName}</span>
                      {discussion.isInstructorPost && (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                          Instructor
                        </Badge>
                      )}
                      <span className="text-sm text-gray-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(discussion.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    
                    <div className="prose prose-sm max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap">{discussion.content}</p>
                    </div>

                    {/* Reply Section */}
                    {replyTo === discussion.id ? (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <form onSubmit={(e) => handleSubmitReply(e, discussion.id)} className="space-y-3">
                          <Textarea
                            placeholder="Write your reply..."
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            className="bg-white"
                          />
                          <div className="flex gap-2 justify-end">
                            <Button 
                              type="button" 
                              variant="outline" 
                              size="sm"
                              onClick={() => setReplyTo(null)}
                            >
                              Cancel
                            </Button>
                            <Button 
                              type="submit"
                              size="sm"
                              disabled={!replyContent.trim() || createReplyMutation.isPending}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {createReplyMutation.isPending ? "Replying..." : "Reply"}
                            </Button>
                          </div>
                        </form>
                      </div>
                    ) : (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setReplyTo(discussion.id)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Reply
                      </Button>
                    )}

                    {/* Display Replies */}
                    {replyTo === discussion.id && replies && replies.length > 0 && (
                      <div className="mt-4 space-y-4">
                        <Separator />
                        <div className="space-y-4 pl-4 border-l-2 border-gray-100">
                          {replies.map((reply: Discussion) => (
                            <div key={reply.id} className="flex gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-green-100 text-green-800 text-xs">
                                  {getInitials(reply.userName)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm">{reply.userName}</span>
                                  {reply.isInstructorPost && (
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                                      Instructor
                                    </Badge>
                                  )}
                                  <span className="text-xs text-gray-500">
                                    {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{reply.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}