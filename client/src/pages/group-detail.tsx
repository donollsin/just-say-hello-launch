import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  ArrowLeft, Users, Lock, Globe, Copy, Check, Plus, UserPlus, UserMinus, 
  Crown, Shield, CheckCircle, XCircle, MoreVertical, Settings, AlertTriangle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { NavigationHeader } from "@/components/navigation-header";
import { Group } from "@shared/schema";

type GroupMember = {
  id: number;
  groupId: number;
  userId: number;
  role: "leader" | "moderator" | "member";
  status: "active" | "inactive";
  joinedAt: string;
  invitedBy: number | null;
  userName: string;
  userEmail: string;
};

type GroupPost = {
  id: number;
  plantGreetingId: number;
  groupId: number;
  approvalStatus: "pending" | "approved" | "rejected";
  approvedBy: number | null;
  approvedAt: string | null;
  createdAt: string;
  // Plant greeting details
  plantName?: string;
  reflection?: string;
  photoUrl?: string;
  userName?: string;
};

type GroupDetailData = Group & {
  members: GroupMember[];
  isMember: boolean;
};

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const groupId = parseInt(id || "0");

  const { data: group, isLoading, error, isError } = useQuery<GroupDetailData>({
    queryKey: ["/api/groups", groupId],
    enabled: isAuthenticated && !isNaN(groupId),
  });

  const { data: posts, isLoading: postsLoading } = useQuery<GroupPost[]>({
    queryKey: ["/api/groups", groupId, "posts"],
    enabled: isAuthenticated && group?.isMember,
  });

  const leaveGroupMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/groups/${groupId}/leave`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      toast({
        title: "Left Group",
        description: "You have successfully left the group.",
      });
      // Navigate to groups page
      navigate("/groups");
    },
    onError: (error: any) => {
      toast({
        title: "Error Leaving Group",
        description: error.message || "Failed to leave group",
        variant: "destructive",
      });
    },
  });

  // Post moderation mutations
  const moderatePostMutation = useMutation({
    mutationFn: async ({ postId, status }: { postId: number; status: string }) => {
      return apiRequest(`/api/groups/${groupId}/posts/${postId}/moderate`, "PUT", { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId, "posts"] });
      toast({
        title: "Post Updated",
        description: "Post moderation status has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Moderating Post",
        description: error.message || "Failed to moderate post",
        variant: "destructive",
      });
    },
  });

  // Member role update mutation
  const updateMemberRoleMutation = useMutation({
    mutationFn: async ({ memberId, role }: { memberId: number; role: string }) => {
      return apiRequest(`/api/groups/${groupId}/members/${memberId}/role`, "PUT", { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId] });
      toast({
        title: "Member Role Updated",
        description: "Member role has been successfully updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Updating Role",
        description: error.message || "Failed to update member role",
        variant: "destructive",
      });
    },
  });

  // Remove member mutation
  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: number) => {
      return apiRequest(`/api/groups/${groupId}/members/${memberId}/remove`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId] });
      toast({
        title: "Member Removed",
        description: "Member has been removed from the group.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Removing Member",
        description: error.message || "Failed to remove member",
        variant: "destructive",
      });
    },
  });

  const copyInviteCode = (inviteCode: string) => {
    navigator.clipboard.writeText(inviteCode);
    setCopiedCode(inviteCode);
    setTimeout(() => setCopiedCode(null), 2000);
    toast({
      title: "Invite Code Copied!",
      description: "Share this code with others to invite them to the group.",
    });
  };

  const handleLeaveGroup = () => {
    if (confirm("Are you sure you want to leave this group?")) {
      leaveGroupMutation.mutate();
    }
  };

  const getUserMembership = () => {
    return group?.members.find(m => m.userId === user?.id);
  };

  const canModerate = () => {
    const membership = getUserMembership();
    return membership && ["leader", "moderator"].includes(membership.role);
  };

  const canManageMembers = () => {
    const membership = getUserMembership();
    return membership && membership.role === "leader";
  };

  const handleModeratePost = (postId: number, status: string) => {
    moderatePostMutation.mutate({ postId, status });
  };

  const handleUpdateMemberRole = (memberId: number, newRole: string) => {
    if (confirm(`Are you sure you want to change this member's role to ${newRole}?`)) {
      updateMemberRoleMutation.mutate({ memberId, role: newRole });
    }
  };

  const handleRemoveMember = (memberId: number, memberName: string) => {
    if (confirm(`Are you sure you want to remove ${memberName} from the group?`)) {
      removeMemberMutation.mutate(memberId);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "leader":
        return <Crown className="w-4 h-4 text-yellow-600" />;
      case "moderator":
        return <Shield className="w-4 h-4 text-blue-600" />;
      default:
        return <Users className="w-4 h-4 text-gray-600" />;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Authentication Required</h3>
            <p className="text-gray-600 mb-4">Please log in to view group details.</p>
            <Link href="/login">
              <Button>Log In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isNaN(groupId)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Invalid Group</h3>
            <p className="text-gray-600 mb-4">The group ID provided is not valid.</p>
            <Link href="/groups">
              <Button>Back to Groups</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="text-center py-8">
              <div className="text-red-500 mb-4">
                <Users className="h-12 w-12 mx-auto mb-2" />
                <h3 className="text-lg font-medium mb-2">Error Loading Group</h3>
                <p className="text-gray-600 mb-4">
                  {error?.message || "Failed to load group details. Please try again."}
                </p>
                <div className="space-x-2">
                  <Button 
                    onClick={() => window.location.reload()} 
                    variant="outline"
                    data-testid="button-retry-group"
                  >
                    Try Again
                  </Button>
                  <Link href="/groups">
                    <Button data-testid="button-back-groups">Back to Groups</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading group details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Group Not Found</h3>
            <p className="text-gray-600 mb-4">The group you're looking for doesn't exist or you don't have access to it.</p>
            <Link href="/groups">
              <Button data-testid="button-back-groups">Back to Groups</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const userMembership = getUserMembership();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <NavigationHeader />
      <div className="container mx-auto px-4 py-8">
        {/* Back Navigation */}
        <div className="mb-6">
          <Link href="/groups">
            <Button variant="ghost" size="sm" data-testid="button-back-nav">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Groups
            </Button>
          </Link>
        </div>

        {/* Group Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <CardTitle className="text-2xl">{group.name}</CardTitle>
                  {group.privacyLevel === "private" ? (
                    <Lock className="w-5 h-5 text-gray-500" />
                  ) : (
                    <Globe className="w-5 h-5 text-green-600" />
                  )}
                  <Badge variant="secondary">{group.groupType}</Badge>
                </div>
                <CardDescription className="text-base">
                  {group.description || "No description provided"}
                </CardDescription>
                <div className="flex items-center space-x-4 mt-3 text-sm text-gray-600">
                  <span data-testid="text-member-count">{group.members.length} members</span>
                  <span>Created {new Date(group.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex flex-col space-y-2">
                {group.isMember && group.inviteCode && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyInviteCode(group.inviteCode!)}
                    data-testid="button-copy-invite"
                  >
                    {copiedCode === group.inviteCode ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Invite
                      </>
                    )}
                  </Button>
                )}
                {group.isMember && userMembership?.role !== "leader" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLeaveGroup}
                    disabled={leaveGroupMutation.isPending}
                    data-testid="button-leave-group"
                  >
                    {leaveGroupMutation.isPending ? (
                      "Leaving..."
                    ) : (
                      <>
                        <UserMinus className="w-4 h-4 mr-2" />
                        Leave Group
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Group Content */}
        {group.isMember ? (
          <Tabs defaultValue="posts" className="space-y-6">
            <TabsList>
              <TabsTrigger value="posts" data-testid="tab-posts">Posts</TabsTrigger>
              <TabsTrigger value="members" data-testid="tab-members">Members</TabsTrigger>
            </TabsList>

            <TabsContent value="posts">
              <Card>
                <CardHeader>
                  <CardTitle>Shared Plant Experiences</CardTitle>
                  <CardDescription>
                    Plant greetings and reflections shared by group members
                    {canModerate() && (
                      <span className="text-blue-600 ml-1">(Moderation View)</span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {postsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-forest mx-auto"></div>
                      <p className="text-gray-600 mt-2">Loading posts...</p>
                    </div>
                  ) : !posts || posts.length === 0 ? (
                    <div className="text-center py-8">
                      <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                      <p className="text-gray-600 mb-4">
                        Start sharing your plant communication experiences with the group.
                      </p>
                      <Link href="/daily-greeting">
                        <Button data-testid="button-create-greeting">Create Plant Greeting</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {posts.map((post) => (
                        <Card key={post.id} data-testid={`card-post-${post.id}`}>
                          <CardContent className="pt-6">
                            <div className="flex items-start space-x-3">
                              <Avatar>
                                <AvatarFallback>
                                  {post.userName ? post.userName.charAt(0).toUpperCase() : "?"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <h4 className="font-medium">{post.userName || "Unknown"}</h4>
                                    <Badge 
                                      variant={
                                        post.approvalStatus === "approved" ? "default" : 
                                        post.approvalStatus === "rejected" ? "destructive" : "secondary"
                                      }
                                      className="text-xs"
                                    >
                                      {post.approvalStatus}
                                    </Badge>
                                    <span className="text-xs text-gray-500">
                                      {new Date(post.createdAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                  
                                  {/* Moderation Controls */}
                                  {canModerate() && post.approvalStatus === "pending" && (
                                    <div className="flex items-center space-x-2">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleModeratePost(post.id, "approved")}
                                        disabled={moderatePostMutation.isPending}
                                        className="text-green-600 hover:text-green-700"
                                        data-testid={`button-approve-post-${post.id}`}
                                      >
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Approve
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleModeratePost(post.id, "rejected")}
                                        disabled={moderatePostMutation.isPending}
                                        className="text-red-600 hover:text-red-700"
                                        data-testid={`button-reject-post-${post.id}`}
                                      >
                                        <XCircle className="w-4 h-4 mr-1" />
                                        Reject
                                      </Button>
                                    </div>
                                  )}
                                </div>
                                
                                {post.plantName && (
                                  <p className="font-medium text-forest mb-1">Plant: {post.plantName}</p>
                                )}
                                {post.reflection && (
                                  <p className="text-gray-700 mb-2">{post.reflection}</p>
                                )}
                                {post.photoUrl && (
                                  <img 
                                    src={post.photoUrl} 
                                    alt="Plant greeting" 
                                    className="rounded-md max-w-sm max-h-64 object-cover"
                                  />
                                )}
                                
                                {/* Approval Info */}
                                {post.approvalStatus === "approved" && post.approvedAt && (
                                  <div className="mt-2 text-xs text-green-600 bg-green-50 p-2 rounded">
                                    ✅ Approved on {new Date(post.approvedAt).toLocaleDateString()}
                                  </div>
                                )}
                                {post.approvalStatus === "rejected" && (
                                  <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                                    ❌ This post was rejected by moderators
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="members">
              <Card>
                <CardHeader>
                  <CardTitle>Group Members</CardTitle>
                  <CardDescription>
                    People in this plant communication community
                    {canManageMembers() && (
                      <span className="text-blue-600 ml-1">(Management View)</span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {group.members.map((member) => {
                      const isCurrentUser = member.userId === user?.id;
                      const currentUserMembership = getUserMembership();
                      const canModifyThisMember = canManageMembers() && !isCurrentUser && 
                        (currentUserMembership?.role === "leader" || member.role !== "leader");
                      
                      return (
                        <div key={member.id} className="flex items-center justify-between p-3 rounded-lg border" data-testid={`member-${member.id}`}>
                          <div className="flex items-center space-x-3">
                            <Avatar>
                              <AvatarFallback>
                                {member.userName ? member.userName.charAt(0).toUpperCase() : "?"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center space-x-2">
                                <p className="font-medium">{member.userName || "Unknown"}</p>
                                {isCurrentUser && (
                                  <Badge variant="outline" className="text-xs">You</Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">{member.userEmail}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getRoleIcon(member.role)}
                            <Badge variant="outline" className="capitalize">
                              {member.role}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              Joined {new Date(member.joinedAt).toLocaleDateString()}
                            </span>
                            
                            {/* Member Management Controls */}
                            {canModifyThisMember && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    data-testid={`button-manage-member-${member.id}`}
                                  >
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem className="text-sm font-medium" disabled>
                                    Change Role
                                  </DropdownMenuItem>
                                  {member.role !== "leader" && (
                                    <DropdownMenuItem 
                                      onClick={() => handleUpdateMemberRole(member.id, "leader")}
                                      data-testid={`action-promote-leader-${member.id}`}
                                    >
                                      <Crown className="w-4 h-4 mr-2" />
                                      Promote to Leader
                                    </DropdownMenuItem>
                                  )}
                                  {member.role !== "moderator" && (
                                    <DropdownMenuItem 
                                      onClick={() => handleUpdateMemberRole(member.id, "moderator")}
                                      data-testid={`action-promote-moderator-${member.id}`}
                                    >
                                      <Shield className="w-4 h-4 mr-2" />
                                      Make Moderator
                                    </DropdownMenuItem>
                                  )}
                                  {member.role !== "member" && (
                                    <DropdownMenuItem 
                                      onClick={() => handleUpdateMemberRole(member.id, "member")}
                                      data-testid={`action-demote-member-${member.id}`}
                                    >
                                      <Users className="w-4 h-4 mr-2" />
                                      Demote to Member
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    onClick={() => handleRemoveMember(member.id, member.userName)}
                                    className="text-red-600 focus:text-red-600"
                                    data-testid={`action-remove-member-${member.id}`}
                                  >
                                    <UserMinus className="w-4 h-4 mr-2" />
                                    Remove from Group
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Private Group</h3>
              <p className="text-gray-600 mb-4">
                This is a private group. You need to be invited to view its content.
              </p>
              <Link href="/groups">
                <Button data-testid="button-back-groups-private">Back to Groups</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}