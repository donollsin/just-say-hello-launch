import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Send, Leaf } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getMembershipStatus } from "@/lib/membership";
import { useAuth } from "@/hooks/useAuth";
import type { Comment } from "@shared/schema";

interface ReflectionCommentsProps {
  greetingId: number | string;
  reflection: string;
}

export function ReflectionComments({ greetingId, reflection }: ReflectionCommentsProps) {
  const [newComment, setNewComment] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const numericGreetingId = Number(greetingId);
  const isPersistableGreeting = Number.isInteger(numericGreetingId);
  const canPostComments = isAuthenticated && isPersistableGreeting;

  // Fetch comments for this greeting
  const { data: comments = [], isLoading } = useQuery({
    queryKey: [`/api/comments/${greetingId}`],
    enabled: isPersistableGreeting,
    queryFn: async () => {
      const response = await fetch(`/api/comments/${greetingId}`, { credentials: "include" });
      if (!response.ok) throw new Error('Failed to fetch comments');
      return response.json();
    }
  });
  const visibleComments = isPersistableGreeting ? comments : [];

  // Create comment mutation
  const createComment = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ greetingId, content })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create comment');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/comments/${greetingId}`] });
      setNewComment("");
      toast({
        title: "Comment Added",
        description: "Your comment has been shared with the community"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Comment Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleSubmitComment = () => {
    if (!newComment.trim()) return;
    if (!canPostComments) {
      toast({
        title: "Comments are not open yet",
        description: "Comments stay disabled until your community identity is fully confirmed.",
        variant: "destructive",
      });
      return;
    }
    createComment.mutate(newComment.trim());
  };

  return (
    <div className="space-y-4">
      {/* Plant Reflection */}
      <div className="p-4 bg-sage/10 rounded-lg border border-sage/20">
        <p className="text-leaf/80 italic">"{reflection}"</p>
      </div>

      {/* Comments Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-forest flex items-center">
            <MessageSquare className="w-4 h-4 mr-2" />
            Community Comments ({visibleComments.length})
          </h4>
          {!canPostComments && (
            <div className="flex items-center text-xs text-leaf/60">
              <Leaf className="w-3 h-3 mr-1 text-sage" />
              Comments coming soon
            </div>
          )}
        </div>

        {/* Comment List */}
        {isLoading ? (
          <div className="text-center py-4 text-leaf/60">Loading comments...</div>
        ) : visibleComments.length === 0 ? (
          <div className="text-center py-6 text-leaf/50">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No comments yet</p>
            {canPostComments && (
              <p className="text-sm">Be the first to share your thoughts!</p>
            )}
          </div>
        ) : (
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {visibleComments.map((comment: Comment) => (
              <Card key={comment.id} className="shadow-sm">
                <CardContent className="p-3">
                  <p className="text-sm text-leaf/80">{comment.content}</p>
                  <p className="text-xs text-leaf/50 mt-1">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Comment Input - Members Only */}
        {canPostComments ? (
          <div className="space-y-2">
            <Textarea
              placeholder="Share your thoughts about this plant connection..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[80px] resize-none"
            />
            <Button
              onClick={handleSubmitComment}
              disabled={!newComment.trim() || createComment.isPending}
              size="sm"
              className="bg-forest hover:bg-forest/90"
            >
              <Send className="w-3 h-3 mr-1" />
              {createComment.isPending ? "Posting..." : "Post Comment"}
            </Button>
          </div>
        ) : (
          <div className="p-4 rounded-lg text-center border border-sage/25 bg-[#F6F1E6]/80">
            <Leaf className="w-6 h-6 mx-auto mb-2 text-forest/70" />
            <p className="text-sm text-forest font-medium mb-2">
              Want to leave a note here?
            </p>
            <p className="text-xs text-leaf/75 mb-3 leading-relaxed max-w-sm mx-auto">
              We&apos;re keeping comments off until community identity is stable across entry and refresh.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}