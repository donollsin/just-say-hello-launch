import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Lock, 
  Globe, 
  Copy, 
  RefreshCw, 
  Settings, 
  Plus, 
  Check, 
  X, 
  Clock,
  User,
  Calendar,
  Shield,
  Crown,
  MapPin
} from "lucide-react";

interface Group {
  id: number;
  name: string;
  description?: string;
  groupType: string;
  privacyLevel: string;
  inviteCode?: string;
  createdBy: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  isMember?: boolean;
  members?: Array<{
    id: number;
    userId: number;
    userName: string;
    userEmail: string;
    role: string;
    status: string;
    joinedAt: string;
  }>;
}

interface GroupPost {
  id: number;
  groupId: number;
  plantGreetingId: number;
  approvalStatus: string;
  sharedGlobally: boolean;
  createdAt: string;
  moderatedAt?: string;
  moderatedBy?: number;
  plantGreeting?: {
    id: number;
    plantName: string;
    message: string;
    imageUrl?: string;
    userId: number;
    userName: string;
    createdAt: string;
  };
}

interface CreatePostData {
  plantGreetingId: number;
}

interface UpdateGroupData {
  name?: string;
  description?: string;
  privacyLevel?: string;
}

export default function GroupDetailPage() {
  const [, params] = useRoute("/groups/:id");
  const groupId = params?.id ? parseInt(params.id) : null;
  
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showCreatePostDialog, setShowCreatePostDialog] = useState(false);
  const [settingsForm, setSettingsForm] = useState<UpdateGroupData>({});
  const [createPostForm, setCreatePostForm] = useState<CreatePostData>({ plantGreetingId: 0 });
  const [userPlantGreetings, setUserPlantGreetings] = useState<any[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch group details
  const { data: group, isLoading: groupLoading, error: groupError } = useQuery({
    queryKey: ["group", groupId],
    queryFn: async (): Promise<Group> => {
      if (!groupId) throw new Error("Group ID required");
      
      const response = await fetch(`/api/groups/${groupId}`, {
        credentials: "include"
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication required");
        } else if (response.status === 404) {
          throw new Error("Group not found");
        } else if (response.status === 403) {
          throw new Error("Access denied");
        }
        throw new Error("Failed to fetch group");
      }
      
      return response.json();
    },
    enabled: !!groupId
  });

  // Fetch group posts
  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["groupPosts", groupId],
    queryFn: async (): Promise<GroupPost[]> => {
      if (!groupId) throw new Error("Group ID required");
      
      const response = await fetch(`/api/groups/${groupId}/posts`, {
        credentials: "include"
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch group posts");
      }
      
      return response.json();
    },
    enabled: !!groupId && !!group?.isMember
  });

  // Fetch pending posts (for leaders)
  const { data: pendingPosts = [], isLoading: pendingLoading } = useQuery({
    queryKey: ["pendingPosts", groupId],
    queryFn: async (): Promise<GroupPost[]> => {
      if (!groupId) throw new Error("Group ID required");
      
      const response = await fetch(`/api/groups/${groupId}/posts/pending`, {
        credentials: "include"
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch pending posts");
      }
      
      return response.json();
    },
    enabled: !!groupId && isLeader()
  });

  // Fetch user's plant greetings for post creation
  const { data: plantGreetings = [] } = useQuery({
    queryKey: ["userPlantGreetings"],
    queryFn: async () => {
      const response = await fetch("/api/greetings", {
        credentials: "include"
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch plant greetings");
      }
      
      return response.json();
    },
    enabled: !!group?.isMember
  });

  // Check if current user is a leader
  const isLeader = () => {
    if (!group?.members) return false;
    return group.members.some(member => member.role === "leader");
  };

  // Check if current user is the creator
  const isCreator = () => {
    // This would need to be determined from the user session
    // For now, we'll assume the first leader is the creator
    return isLeader();
  };

  // Update group settings mutation
  const updateGroupMutation = useMutation({
    mutationFn: async (data: UpdateGroupData): Promise<Group> => {
      if (!groupId) throw new Error("Group ID required");
      
      const response = await fetch(`/api/groups/${groupId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update group");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Group updated successfully!",
        description: "Your changes have been saved."
      });
      setShowSettingsDialog(false);
      setSettingsForm({});
      queryClient.invalidateQueries({ queryKey: ["group", groupId] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update group",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Create post mutation
  const createPostMutation = useMutation({
    mutationFn: async (data: CreatePostData): Promise<GroupPost> => {
      if (!groupId) throw new Error("Group ID required");
      
      const response = await fetch(`/api/groups/${groupId}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create post");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Post shared successfully!",
        description: "Your plant greeting has been shared with the group."
      });
      setShowCreatePostDialog(false);
      setCreatePostForm({ plantGreetingId: 0 });
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to share post",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Moderate post mutation
  const moderatePostMutation = useMutation({
    mutationFn: async ({ postId, status }: { postId: number; status: string }): Promise<GroupPost> => {
      if (!groupId) throw new Error("Group ID required");
      
      const response = await fetch(`/api/groups/${groupId}/posts/${postId}/moderate`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to moderate post");
      }

      return response.json();
    },
    onSuccess: (_, { status }) => {
      toast({
        title: `Post ${status} successfully!`,
        description: `The post has been ${status}.`
      });
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      queryClient.invalidateQueries({ queryKey: ["pendingPosts", groupId] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to moderate post",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Copy invite code
  const copyInviteCode = async () => {
    if (group?.inviteCode) {
      try {
        await navigator.clipboard.writeText(group.inviteCode);
        toast({
          title: "Invite code copied!",
          description: "Share this code with others to invite them to your group."
        });
      } catch (error) {
        toast({
          title: "Failed to copy invite code",
          description: "Please copy the code manually.",
          variant: "destructive"
        });
      }
    }
  };

  // Mask invite code for display
  const maskInviteCode = (code: string) => {
    if (code.length <= 4) return code;
    return code.slice(0, 4) + "•".repeat(code.length - 4);
  };

  const handleUpdateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    updateGroupMutation.mutate(settingsForm);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createPostForm.plantGreetingId) {
      toast({
        title: "Plant greeting required",
        description: "Please select a plant greeting to share.",
        variant: "destructive"
      });
      return;
    }
    createPostMutation.mutate(createPostForm);
  };

  const handleModeratePost = (postId: number, status: string) => {
    moderatePostMutation.mutate({ postId, status });
  };

  // Initialize settings form when group loads
  useEffect(() => {
    if (group) {
      setSettingsForm({
        name: group.name,
        description: group.description || "",
        privacyLevel: group.privacyLevel
      });
    }
  }, [group]);

  if (groupLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-64 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-6">
              <div className="h-48 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (groupError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Group</h1>
          <p className="text-gray-600 mb-4">
            {groupError.message === "Authentication required" 
              ? "Please log in to view this group." 
              : groupError.message === "Group not found"
              ? "This group doesn't exist or has been deleted."
              : groupError.message === "Access denied"
              ? "You don't have permission to view this group."
              : "Failed to load group. Please try again."}
          </p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-600 mb-4">Group Not Found</h1>
          <p className="text-gray-600 mb-4">The group you're looking for doesn't exist.</p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Group Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{group.name}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                {group.privacyLevel === "private" ? <Lock className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                <span className="capitalize">{group.groupType}</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{group.members?.length || 0} members</span>
              </div>
              {group.isMember && (
                <Badge variant="secondary">Member</Badge>
              )}
            </div>
          </div>
          
          <div className="flex gap-2 mt-4 sm:mt-0">
            <Link href={`/world-map?groupId=${group.id}`}>
              <Button variant="outline">
                <MapPin className="h-4 w-4 mr-2" />
                View on Map
              </Button>
            </Link>
            
            {isLeader() && (
              <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Group Settings</DialogTitle>
                    <DialogDescription>
                      Update your group's information and privacy settings.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUpdateGroup} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Group Name</Label>
                      <Input
                        id="name"
                        value={settingsForm.name || ""}
                        onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={settingsForm.description || ""}
                        onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
                        rows={3}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="privacyLevel">Privacy Level</Label>
                      <Select
                        value={settingsForm.privacyLevel || "private"}
                        onValueChange={(value) => setSettingsForm({ ...settingsForm, privacyLevel: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="private">Private</SelectItem>
                          <SelectItem value="public">Public</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowSettingsDialog(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={updateGroupMutation.isPending}
                      >
                        {updateGroupMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
        
        {group.description && (
          <p className="text-gray-700 text-lg">{group.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Group Posts */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Group Posts</CardTitle>
                {group.isMember && (
                  <Dialog open={showCreatePostDialog} onOpenChange={setShowCreatePostDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Share Post
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Share a Plant Greeting</DialogTitle>
                        <DialogDescription>
                          Select one of your plant greetings to share with the group.
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleCreatePost} className="space-y-4">
                        <div>
                          <Label htmlFor="plantGreetingId">Plant Greeting</Label>
                          <Select
                            value={createPostForm.plantGreetingId.toString()}
                            onValueChange={(value) => setCreatePostForm({ plantGreetingId: parseInt(value) })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a plant greeting" />
                            </SelectTrigger>
                            <SelectContent>
                              {plantGreetings.map((greeting) => (
                                <SelectItem key={greeting.id} value={greeting.id.toString()}>
                                  {greeting.plantName} - {new Date(greeting.createdAt).toLocaleDateString()}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowCreatePostDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={createPostMutation.isPending}
                          >
                            {createPostMutation.isPending ? "Sharing..." : "Share Post"}
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {postsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : posts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No posts yet. Be the first to share a plant greeting!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <div key={post.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">{post.plantGreeting?.plantName}</h4>
                          <p className="text-sm text-gray-600">by {post.plantGreeting?.userName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={post.approvalStatus === "approved" ? "default" : 
                                   post.approvalStatus === "pending" ? "secondary" : "destructive"}
                          >
                            {post.approvalStatus}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-700">{post.plantGreeting?.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Posts (for leaders) */}
          {isLeader() && pendingPosts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Pending Posts
                </CardTitle>
                <CardDescription>
                  Review and moderate posts waiting for approval.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingPosts.map((post) => (
                    <div key={post.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">{post.plantGreeting?.plantName}</h4>
                          <p className="text-sm text-gray-600">by {post.plantGreeting?.userName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">Pending</Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-4">{post.plantGreeting?.message}</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleModeratePost(post.id, "approved")}
                          disabled={moderatePostMutation.isPending}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleModeratePost(post.id, "rejected")}
                          disabled={moderatePostMutation.isPending}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Group Info */}
          <Card>
            <CardHeader>
              <CardTitle>Group Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Type</Label>
                <p className="text-sm text-gray-600 capitalize">{group.groupType}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Privacy</Label>
                <p className="text-sm text-gray-600 capitalize">{group.privacyLevel}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Created</Label>
                <p className="text-sm text-gray-600">
                  {new Date(group.createdAt).toLocaleDateString()}
                </p>
              </div>
              
              {isLeader() && group.inviteCode && (
                <div>
                  <Label className="text-sm font-medium">Invite Code</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {maskInviteCode(group.inviteCode)}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyInviteCode}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Members */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Members ({group.members?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {group.members && group.members.length > 0 ? (
                <div className="space-y-3">
                  {group.members.map((member) => (
                    <div key={member.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{member.userName}</p>
                          <p className="text-xs text-gray-500">{member.userEmail}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {member.role === "leader" && <Crown className="h-4 w-4 text-yellow-500" />}
                        <Badge 
                          variant={member.role === "leader" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {member.role}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No members yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
