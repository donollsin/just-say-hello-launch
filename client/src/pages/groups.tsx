import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Plus, Users, Globe, ExternalLink } from "lucide-react";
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

  const { data: groups, isLoading, error, isError } = useQuery<GroupWithMembership[]>({
    queryKey: ["/api/groups"],
    enabled: isAuthenticated,
  });

  const createGroupForm = useForm<CreateGroupForm>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      slug: "",
      name: "",
      kind: "GENERAL",
      description: "",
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
    mutationFn: async (groupIdOrSlug: string) => {
      return apiRequest(`/api/groups/${groupIdOrSlug}/join`, "POST");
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
        title: "Missing Group ID or Slug",
        description: "Please enter a valid group ID or slug",
        variant: "destructive",
      });
      return;
    }
    joinGroupMutation.mutate(joinCode.trim());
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
  const otherGroups = groups?.filter(g => !g.isMember) || [];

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
                    name="slug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL Slug</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-group-slug"
                            placeholder="e.g., plant-elder-circle"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createGroupForm.control}
                    name="kind"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Group Kind</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-group-kind">
                              <SelectValue placeholder="Select group kind" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="GENERAL">General</SelectItem>
                            <SelectItem value="PLANT_ELDER">Plant Elder</SelectItem>
                            <SelectItem value="OAK">Oak</SelectItem>
                            <SelectItem value="MUSHROOM">Mushroom</SelectItem>
                            <SelectItem value="COFFEE">Coffee</SelectItem>
                          </SelectContent>
                        </Select>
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
                  Enter a group ID or slug to join.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="group-id">Group ID or Slug</Label>
                  <Input
                    id="group-id"
                    data-testid="input-group-id"
                    placeholder="Enter group ID or slug..."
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
                            <Badge variant="secondary" className="text-xs">
                              {group.kind}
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
                            <Button size="sm" data-testid={`button-view-group-${group.id}`}>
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

            {/* Other Groups */}
            <div>
              <h2 className="text-xl font-semibold text-forest mb-4">Discover Groups</h2>
              {otherGroups.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No other groups available</h3>
                    <p className="text-gray-600">Be the first to create a group for others to discover!</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {otherGroups.map((group) => (
                    <Card key={group.id} data-testid={`card-other-group-${group.id}`} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{group.name}</CardTitle>
                            <CardDescription className="mt-1">
                              {group.description || "No description provided"}
                            </CardDescription>
                          </div>
                          <div className="flex items-center space-x-1 ml-2">
                            <Badge variant="secondary" className="text-xs">
                              {group.kind}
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
                            <Button size="sm" data-testid={`button-view-other-group-${group.id}`}>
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