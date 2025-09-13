import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Users, Lock, Globe, ExternalLink, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { NavigationHeader } from "@/components/navigation-header";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertGroupSchema, Group } from "@shared/schema";
import { z } from "zod";

type GroupWithMembership = Group & {
  isMember?: boolean;
  memberCount?: number;
};

const createGroupSchema = insertGroupSchema.extend({
  name: z.string().min(1, "Group name is required").max(100, "Name too long"),
  description: z.string().max(500, "Description too long").optional(),
});

type CreateGroupForm = z.infer<typeof createGroupSchema>;

export default function GroupsPage() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { data: groups, isLoading, error, isError } = useQuery<GroupWithMembership[]>({
    queryKey: ["/api/groups"],
    enabled: isAuthenticated,
  });

  const createGroupForm = useForm<CreateGroupForm>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: "",
      description: "",
      groupType: "community",
      privacyLevel: "private",
    },
  });

  const createGroupMutation = useMutation({
    mutationFn: async (data: CreateGroupForm) => {
      return apiRequest("/api/groups", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      setIsCreateDialogOpen(false);
      createGroupForm.reset();
      toast({
        title: "Group Created!",
        description: "Your new plant communication group is ready.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Creating Group",
        description: error.message || "Failed to create group",
        variant: "destructive",
      });
    },
  });

  const joinGroupMutation = useMutation({
    mutationFn: async (inviteCode: string) => {
      return apiRequest("/api/groups/join", "POST", { inviteCode });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      setIsJoinDialogOpen(false);
      setJoinCode("");
      toast({
        title: "Joined Group!",
        description: "Welcome to your new plant communication community.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Joining Group",
        description: error.message || "Failed to join group",
        variant: "destructive",
      });
    },
  });

  const handleCreateGroup = (data: CreateGroupForm) => {
    createGroupMutation.mutate(data);
  };

  const handleJoinGroup = () => {
    if (!joinCode.trim()) {
      toast({
        title: "Missing Invite Code",
        description: "Please enter a valid invite code",
        variant: "destructive",
      });
      return;
    }
    joinGroupMutation.mutate(joinCode.trim());
  };

  const copyInviteCode = (inviteCode: string) => {
    navigator.clipboard.writeText(inviteCode);
    setCopiedCode(inviteCode);
    setTimeout(() => setCopiedCode(null), 2000);
    toast({
      title: "Invite Code Copied!",
      description: "Share this code with others to invite them to the group.",
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Authentication Required</h3>
            <p className="text-gray-600 mb-4">Please log in to view and manage your plant communication groups.</p>
            <Link href="/login">
              <Button>Log In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const userGroups = groups?.filter(g => g.isMember) || [];
  const publicGroups = groups?.filter(g => !g.isMember && g.privacyLevel === "public") || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <NavigationHeader />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-forest mb-2">Plant Communication Groups</h1>
          <p className="text-gray-600">Connect with others on their plant communication journey</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 mb-8">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-group" className="bg-forest hover:bg-forest/90">
                <Plus className="w-4 h-4 mr-2" />
                Create Group
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Plant Communication Group</DialogTitle>
                <DialogDescription>
                  Start a new community for plant communication and sharing experiences.
                </DialogDescription>
              </DialogHeader>
              <Form {...createGroupForm}>
                <form onSubmit={createGroupForm.handleSubmit(handleCreateGroup)} className="space-y-4">
                  <FormField
                    control={createGroupForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Group Name</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-group-name"
                            placeholder="e.g., Sunflower Elementary Class 3A"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createGroupForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            data-testid="input-group-description"
                            placeholder="Describe your group's purpose and goals..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createGroupForm.control}
                    name="groupType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Group Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-group-type">
                              <SelectValue placeholder="Select group type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="community">Community</SelectItem>
                            <SelectItem value="classroom">Classroom</SelectItem>
                            <SelectItem value="family">Family</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createGroupForm.control}
                    name="privacyLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Privacy Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-privacy-level">
                              <SelectValue placeholder="Select privacy level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="private">Private (Invite Only)</SelectItem>
                            <SelectItem value="public">Public (Anyone Can Discover)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                      data-testid="button-cancel-create"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createGroupMutation.isPending}
                      data-testid="button-submit-create"
                    >
                      {createGroupMutation.isPending ? "Creating..." : "Create Group"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-join-group">
                <ExternalLink className="w-4 h-4 mr-2" />
                Join Group
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Join Plant Communication Group</DialogTitle>
                <DialogDescription>
                  Enter an invite code to join an existing group.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="invite-code">Invite Code</Label>
                  <Input
                    id="invite-code"
                    data-testid="input-invite-code"
                    placeholder="Enter invite code..."
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsJoinDialogOpen(false)}
                    data-testid="button-cancel-join"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleJoinGroup}
                    disabled={joinGroupMutation.isPending}
                    data-testid="button-submit-join"
                  >
                    {joinGroupMutation.isPending ? "Joining..." : "Join Group"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading your groups...</p>
          </div>
        ) : isError ? (
          <Card>
            <CardContent className="text-center py-8">
              <div className="text-red-500 mb-4">
                <Users className="h-12 w-12 mx-auto mb-2" />
                <h3 className="text-lg font-medium mb-2">Error Loading Groups</h3>
                <p className="text-gray-600 mb-4">
                  {error?.message || "Failed to load groups. Please try again."}
                </p>
                <Button 
                  onClick={() => window.location.reload()} 
                  variant="outline"
                  data-testid="button-retry-groups"
                >
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* User's Groups */}
            <div>
              <h2 className="text-xl font-semibold text-forest mb-4">My Groups</h2>
              {userGroups.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No groups yet</h3>
                    <p className="text-gray-600 mb-4">Create or join a group to start sharing your plant communication experiences.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {userGroups.map((group) => (
                    <Card key={group.id} data-testid={`card-group-${group.id}`} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{group.name}</CardTitle>
                            <CardDescription className="mt-1">
                              {group.description || "No description provided"}
                            </CardDescription>
                          </div>
                          <div className="flex items-center space-x-1 ml-2">
                            {group.privacyLevel === "private" ? (
                              <Lock className="w-4 h-4 text-gray-500" />
                            ) : (
                              <Globe className="w-4 h-4 text-green-600" />
                            )}
                            <Badge variant="secondary" className="text-xs">
                              {group.groupType}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>{group.memberCount || 0} members</span>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => group.inviteCode && copyInviteCode(group.inviteCode)}
                              disabled={!group.inviteCode}
                              data-testid={`button-copy-invite-${group.id}`}
                            >
                              {copiedCode === group.inviteCode ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                            <Link href={`/groups/${group.id}`}>
                              <Button size="sm" data-testid={`button-view-group-${group.id}`}>
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Public Groups */}
            <div>
              <h2 className="text-xl font-semibold text-forest mb-4">Discover Public Groups</h2>
              {publicGroups.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No public groups available</h3>
                    <p className="text-gray-600">Be the first to create a public group for others to discover!</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {publicGroups.map((group) => (
                    <Card key={group.id} data-testid={`card-public-group-${group.id}`} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{group.name}</CardTitle>
                            <CardDescription className="mt-1">
                              {group.description || "No description provided"}
                            </CardDescription>
                          </div>
                          <div className="flex items-center space-x-1 ml-2">
                            <Globe className="w-4 h-4 text-green-600" />
                            <Badge variant="secondary" className="text-xs">
                              {group.groupType}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span>{group.memberCount || 0} members</span>
                          </div>
                          <Link href={`/groups/${group.id}`}>
                            <Button size="sm" data-testid={`button-view-public-group-${group.id}`}>
                              View
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}