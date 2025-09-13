import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Leaf, Users, Share2 } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { LocalStorage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

const plantSuggestions = [
  {
    name: "Jade Succulent",
    description: "Take a moment to notice the intricate patterns of this resilient jade plant. Feel its energy and presence as you prepare to greet it mindfully.",
    image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
  },
  {
    name: "Peace Lily",
    description: "Observe the elegant white blooms and deep green leaves. Notice how this plant seems to radiate tranquility and grace.",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
  },
  {
    name: "Snake Plant",
    description: "Marvel at the strong, upright leaves with their unique patterns. Feel the plant's resilience and steady presence.",
    image: "https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
  },
  {
    name: "Pothos Vine",
    description: "Follow the trailing vines with your eyes. Notice how each leaf catches the light differently, creating a living tapestry.",
    image: "https://images.unsplash.com/photo-1586063791970-82d024d82b6a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
  },
  {
    name: "Fiddle Leaf Fig",
    description: "Appreciate the large, violin-shaped leaves. Each one is unique, with its own character and story to tell.",
    image: "https://images.unsplash.com/photo-1545239705-1564e58b9e4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400",
  },
];

export default function DailyGreeting() {
  const [, setLocation] = useLocation();
  const { state, addGreeting, advanceToNextDay, updateProgress, syncState } = useLocalStorage();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [plantName, setPlantName] = useState("");
  const [plantCommunication, setPlantCommunication] = useState("");
  const [optionalInsights, setOptionalInsights] = useState("");
  const [showGroupSharing, setShowGroupSharing] = useState(false);
  const [savedGreetingId, setSavedGreetingId] = useState<number | null>(null);
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);

  // Sync state on mount to get latest data
  useEffect(() => {
    syncState();
  }, []);

  const { progress } = state;
  const currentDayGreetings = state.greetings.filter(g => g.day === progress.currentDay);
  const currentPlantNumber = currentDayGreetings.length + 1;
  
  // Check if user has completed reflection for today
  const hasCompletedToday = currentDayGreetings.some(g => g.reflection && g.plantName);
  

  
  // Get suggestion for current plant
  const plantIndex = ((progress.currentDay - 1) * 5 + (currentPlantNumber - 1)) % plantSuggestions.length;
  const currentPlant = plantSuggestions[plantIndex];

  // Combine reflection parts into a single reflection text
  const getFullReflection = () => {
    const parts = [];
    if (plantCommunication.trim()) parts.push(`What the plant communicated: ${plantCommunication.trim()}`);
    if (optionalInsights.trim()) parts.push(`Additional insights: ${optionalInsights.trim()}`);
    return parts.join('\n\n');
  };

  // Query for user's groups
  const { data: userGroups } = useQuery({
    queryKey: ["/api/groups"],
    enabled: isAuthenticated,
  });

  // Mutation for creating plant greeting
  const createGreetingMutation = useMutation({
    mutationFn: async (greetingData: any) => {
      return await apiRequest("/api/greetings", "POST", greetingData);
    },
    onSuccess: (data) => {
      setSavedGreetingId(data.id);
      if (isAuthenticated) {
        setShowGroupSharing(true);
      }
      toast({
        title: "Connection saved!",
        description: "Your plant greeting has been saved to the community.",
      });
    },
    onError: () => {
      toast({
        title: "Error saving greeting",
        description: "There was a problem saving your plant connection. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Mutation for sharing to groups
  const shareToGroupsMutation = useMutation({
    mutationFn: async ({ groupIds, plantGreetingId }: { groupIds: number[], plantGreetingId: number }) => {
      const promises = groupIds.map(groupId =>
        apiRequest(`/api/groups/${groupId}/posts`, "POST", { plantGreetingId })
      );
      return await Promise.all(promises);
    },
    onSuccess: () => {
      setShowGroupSharing(false);
      toast({
        title: "Shared to groups!",
        description: `Your plant connection has been shared to ${selectedGroups.length} group(s).`,
      });
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      selectedGroups.forEach(groupId => {
        queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId, "posts"] });
      });
    },
    onError: () => {
      toast({
        title: "Error sharing to groups",
        description: "There was a problem sharing your greeting to groups. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSaveGreeting = () => {
    const fullReflection = getFullReflection();
    if (!fullReflection.trim() || !plantName.trim()) return;

    const plantNameText = plantName.trim();
    console.log('About to save greeting with reflection:', fullReflection);

    const greetingData = {
      day: progress.currentDay,
      plantNumber: currentPlantNumber,
      plantName: plantNameText,
      reflection: fullReflection,
      isPublic: true, // Make it shareable to community
      // Note: userId will be set by server from auth session
    };
    
    console.log('Saving greeting data:', greetingData);
    
    // Save locally first
    addGreeting(greetingData);

    // Then save to server if authenticated
    if (isAuthenticated && user) {
      createGreetingMutation.mutate(greetingData);
    }

    // Sync state to ensure immediate updates
    setTimeout(() => {
      syncState();
    }, 100);
  };

  const handleShareToGroups = () => {
    if (savedGreetingId && selectedGroups.length > 0) {
      shareToGroupsMutation.mutate({
        groupIds: selectedGroups,
        plantGreetingId: savedGreetingId
      });
    }
  };

  const handleGroupToggle = (groupId: number, checked: boolean) => {
    if (checked) {
      setSelectedGroups(prev => [...prev, groupId]);
    } else {
      setSelectedGroups(prev => prev.filter(id => id !== groupId));
    }
  };

  // Check if reflection is complete enough to save
  const isReflectionComplete = () => {
    return plantName.trim() && plantCommunication.trim();
  };

  const canCompleteDay = isReflectionComplete();



  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 py-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => setLocation("/challenge")}
          className="mb-4 text-leaf hover:bg-sage/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Overview
        </Button>

        {/* Daily Plant Connection */}
        <Card className="shadow-sm border-sage/10 mb-6">
          <CardContent className="p-0">
            <div className="p-4 border-b border-sage/10">
              <div className="flex items-center justify-between">
                <h3 className="font-nature text-lg font-semibold text-forest">Plant Connection</h3>
                <span className="text-sm text-leaf/60">
                  Day {progress.currentDay} of 3
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-sage/20 to-earth/20 rounded-full shadow-sm flex items-center justify-center border-2 border-sage/30 mx-auto mb-4">
                  <Leaf className="w-10 h-10 text-forest" />
                </div>
                <h4 className="font-nature text-xl font-semibold text-forest mb-2">
                  Connect with a Plant
                </h4>
                <p className="text-leaf/70 text-sm leading-relaxed">
                  Find a plant that calls to you - indoors or outdoors. Sit quietly with them and open your heart to connection.
                </p>
              </div>
              
              {/* Connection Guidance */}
              <div className="bg-sage/10 rounded-lg p-4 mb-6">
                <p className="text-sm text-forest text-center italic leading-relaxed">
                  <strong>Take your time.</strong> This isn't about getting it right - it's about being present with a living being and staying open to whatever unfolds.
                </p>
                <p className="text-sm text-forest text-center italic leading-relaxed mt-3">
                  The act of "Just Say Hello" is really a ritual of re-belonging. Every hello is a stitch in the torn fabric between humans and the living world.
                </p>
              </div>
              
              <div className="space-y-6">
                {/* Plant Name */}
                <div>
                  <Label className="block text-sm font-medium text-leaf mb-2">
                    Plant Name/Type
                  </Label>
                  <Input 
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    className="focus:ring-forest/20 border-sage/20" 
                    placeholder="e.g., Oak Tree, Peace Lily, Rose Bush..."
                  />
                </div>
                
                {/* Plant Connection Reflection */}
                <div className="bg-sage/5 rounded-xl p-4 space-y-4">
                  <h5 className="font-medium text-forest mb-4">Plant Connection Reflection</h5>
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      What did the plant communicate to you?
                    </Label>
                    <Textarea 
                      value={plantCommunication}
                      onChange={(e) => setPlantCommunication(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={3} 
                      placeholder="What feelings, sensations, images, or thoughts came through?"
                      data-testid="input-plant-communication"
                    />
                  </div>
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      Any other insights? (Optional)
                    </Label>
                    <Textarea 
                      value={optionalInsights}
                      onChange={(e) => setOptionalInsights(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={3} 
                      placeholder="What approaches worked? What didn't feel right? What would you try differently? This helps our community learn together."
                      data-testid="input-optional-insights"
                    />
                  </div>
                </div>

                {!canCompleteDay && (plantName.trim() || plantCommunication.trim()) && (
                  <div className="bg-earth/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-leaf/70">
                      Please share both your plant's name and what they communicated to complete your connection.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Complete Connection Button */}
        {canCompleteDay && !hasCompletedToday && (
          <div className="text-center mb-6">
            <Button 
              onClick={handleSaveGreeting}
              disabled={createGreetingMutation.isPending}
              className="bg-forest text-white hover:bg-forest/90 px-8 py-3 text-lg font-semibold shadow-lg"
              data-testid="button-save-greeting"
            >
              {createGreetingMutation.isPending ? (
                <>Saving...</>
              ) : (
                <>
                  <Heart className="w-4 h-4 mr-2" />
                  Share Connection with Community
                </>
              )}
            </Button>
          </div>
        )}

        {/* Group Sharing */}
        {showGroupSharing && savedGreetingId && isAuthenticated && (
          <Card className="bg-gradient-to-br from-blue-50 to-sage/10 border-sage/20 mt-6">
            <CardContent className="p-6">
              <div className="text-center mb-4">
                <h4 className="font-medium text-forest mb-2 text-lg flex items-center justify-center space-x-2">
                  <Share2 className="w-5 h-5" />
                  <span>Share with Groups</span>
                </h4>
                <p className="text-sm text-leaf/70 leading-relaxed">
                  Share your plant connection with educational groups you're part of.
                </p>
              </div>
              
              {Array.isArray(userGroups) && userGroups.filter((g: any) => g.isMember).length > 0 ? (
                <div className="space-y-4">
                  <div className="text-left">
                    <Label className="text-sm font-medium text-leaf mb-3 block">
                      Select groups to share with:
                    </Label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {userGroups
                        .filter((g: any) => g.isMember)
                        .map((group: any) => (
                          <div 
                            key={group.id}
                            className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-sage/20"
                          >
                            <Checkbox
                              id={`group-${group.id}`}
                              checked={selectedGroups.includes(group.id)}
                              onCheckedChange={(checked) => handleGroupToggle(group.id, checked === true)}
                              data-testid={`checkbox-group-${group.id}`}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                <Users className="w-4 h-4 text-blue-600" />
                                <span className="font-medium text-forest truncate">{group.name}</span>
                              </div>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                  {group.groupType?.replace('_', ' ') || 'community'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <Button
                      onClick={handleShareToGroups}
                      disabled={selectedGroups.length === 0 || shareToGroupsMutation.isPending}
                      className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
                      data-testid="button-share-to-groups"
                    >
                      {shareToGroupsMutation.isPending ? (
                        <>Sharing...</>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4 mr-2" />
                          Share to {selectedGroups.length} Group{selectedGroups.length !== 1 ? 's' : ''}
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowGroupSharing(false)}
                      data-testid="button-skip-sharing"
                    >
                      Skip
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm text-leaf/70 mb-4">
                    You're not a member of any groups yet. Join or create a group to share your plant connections with others.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setLocation("/groups")}
                    className="mr-3"
                    data-testid="button-explore-groups"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Explore Groups
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowGroupSharing(false)}
                    data-testid="button-skip-sharing-no-groups"
                  >
                    Skip
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Completion Status */}
        {hasCompletedToday && !showGroupSharing && (
          <Card className="bg-gradient-to-br from-sage/10 to-earth/10 border-sage/20 mt-6">
            <CardContent className="p-6">
              <div className="text-center">
                <h4 className="font-medium text-forest mb-3 text-lg">🌿 Plant Connection Shared!</h4>
                <p className="text-sm text-leaf/70 mb-4 leading-relaxed">
                  You've created a beautiful connection with this plant and shared it with our growing community.
                </p>
                <Button 
                  onClick={() => {
                    // Advance to next day or complete if on day 3
                    if (progress.currentDay < 3) {
                      advanceToNextDay();
                      // Ensure state is synced before navigation
                      setTimeout(() => {
                        syncState();
                        setLocation("/challenge");
                      }, 50);
                    } else {
                      // Mark as completed on day 3 and advance to day 4 (completion state)
                      const currentState = LocalStorage.getAppState();
                      currentState.progress.currentDay = 4; // Move beyond day 3
                      currentState.progress.isCompleted = true;
                      LocalStorage.saveAppState(currentState);
                      setTimeout(() => {
                        syncState();
                        setLocation("/challenge");
                      }, 50);
                    }
                  }}
                  className="bg-forest text-white hover:bg-forest/90 px-8 py-2 font-semibold shadow-lg transition-all duration-200 hover:shadow-xl"
                  data-testid="button-continue-journey"
                >
                  {progress.currentDay < 3 ? 'Next Day →' : 'Complete Journey →'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
}
