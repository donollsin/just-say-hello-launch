import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Heart, Users, Share2, MapPin } from "lucide-react";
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
import { features } from "@/config/features";

// Intro copy for each plant in the three-hello journey
const PLANT_INTRO_COPY: Record<number, { title: string; paragraphs: string[] }> = {
  1: {
    title: "Plant 1 — Your First Hello",
    paragraphs: [
      "Before you begin, take a moment to consider:",
      "What is your relationship with plants right now?",
      "Pause and notice a plant near you.",
      "It might be a tree, a houseplant, moss, or even your morning coffee.",
      "Offer a simple hello.",
      "You can say it aloud or silently.",
      "Then pause.",
      "Notice what you notice.",
      "There is no right experience.",
    ],
  },
  2: {
    title: "Plant 2 — A Moment of Attention",
    paragraphs: [
      "Take a little longer this time.",
      "Look closely at the plant.",
      "Notice its shape, its colors, the way it holds itself.",
      "Look at the place it is growing.",
      "Is it in a room, a garden, a café, or along a street?",
      "Offer your hello again, noticing your heart and how it feels.",
      "Pause.",
      "Pay attention to what you notice.",
      "There is no right experience.",
    ],
  },
  3: {
    title: "Plant 3 — A Moment of Presence",
    paragraphs: [
      "Choose a third plant.",
      "Take a moment to fully experience the plant — seeing it, sensing it, being with it.",
      "Notice its form, its life, and the place it occupies.",
      "Giving the plant your presence, offer your hello once more.",
      "Simply rest there.",
      "Pay attention to what you notice.",
      "When you're ready, look at the plants around the plant you're with. Say hello to them too.",
      "There is no right experience.",
      "Please place your hello for the main plant on the EarthSong World Map. In the reflection, share what you experienced with the main plant, and also what you experienced with the other plants. We've found that writing or sharing it deepens the experience. If you didn't this time, that's okay. When you're ready, saying hello to the plants nearby often brings two realizations: how many plants are there, and that they live in community with each other.",
      "Join us in acknowledging the plants that sustain life on Earth.",
    ],
  },
};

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
  const params = useParams<{ plantNum?: string }>();
  // Plant 1–3 from URL; default to 1 when on /daily-greeting
  const plantNum = Math.min(3, Math.max(1, parseInt(params?.plantNum ?? "1", 10) || 1));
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
  const [shareWithCommunity, setShareWithCommunity] = useState(false);
  
  // City-only location (no geolocation): user types their city for the world map
  const [shareLocation, setShareLocation] = useState(false);
  const [cityName, setCityName] = useState("");

  // Sync state on mount to get latest data
  useEffect(() => {
    syncState();
  }, []);

  const { progress } = state;
  // Use plant from URL as source of truth for this page
  const currentPlantNumber = plantNum;
  
  // Check if user has completed reflection for today
  // Allow multiple greetings per day - only hide button after saving this specific one
  const hasCompletedToday = savedGreetingId !== null;
  

  
  // Get suggestion for current plant
  const plantIndex = (plantNum - 1) % plantSuggestions.length;
  const currentPlant = plantSuggestions[plantIndex];
  const introCopy = PLANT_INTRO_COPY[plantNum] ?? PLANT_INTRO_COPY[1];

  // Combine reflection parts into a single reflection text
  const getFullReflection = () => {
    const parts = [];
    if (plantCommunication.trim()) parts.push(`What the plant communicated: ${plantCommunication.trim()}`);
    if (optionalInsights.trim()) parts.push(`Additional insights: ${optionalInsights.trim()}`);
    return parts.join('\n\n');
  };

  // Query for user's groups (skipped when groups feature is off — keeps network quiet; UI is hidden)
  const { data: userGroups } = useQuery({
    queryKey: ["/api/groups"],
    enabled: isAuthenticated && features.groups,
    // Provide mock groups for offline mode
    initialData: isAuthenticated ? undefined : [
      {
        id: 1,
        name: "Plant Connection Beginners",
        groupType: "educational",
        isMember: true
      },
      {
        id: 2,
        name: "Nature Meditation Circle",
        groupType: "community",
        isMember: true
      },
      {
        id: 3,
        name: "Urban Gardeners",
        groupType: "community",
        isMember: false
      }
    ]
  });

  // Mutation for creating plant greeting
  const createGreetingMutation = useMutation({
    mutationFn: async (greetingData: any) => {
      // Always call API so shared greetings appear on the global map
      // Server supports anonymous greetings (userId nullable)
      return await apiRequest("/api/greetings", "POST", greetingData);
    },
    onSuccess: (data, variables) => {
      console.log('🎉 Greeting saved successfully:', data);
      setSavedGreetingId(data.id);
      queryClient.invalidateQueries({ queryKey: ["/api/plant-connections-count"] });
      queryClient.invalidateQueries({ queryKey: ["/api/map-data"] });
      toast({
        title: "Connection saved!",
        description: variables?.isPublic 
          ? "Your hello has been saved and shared to the World Map."
          : isAuthenticated 
            ? "Your plant greeting has been saved to the community."
            : "Your plant greeting has been saved locally. Sign in to share with the community.",
      });
      // When shared with global community, redirect to World Map with next plant prompt
      if (variables?.isPublic) {
        const day = variables?.day ?? 1;
        const nextPlant = day < 3 ? day + 1 : null;
        const completed = day >= 3;
        const qs = new URLSearchParams({ greetingId: String(data.id) });
        if (nextPlant) qs.set("nextPlant", String(nextPlant));
        if (completed) qs.set("completed", "1");
        const url = `/world-map?${qs.toString()}`;
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/b3155206-788c-44fa-a49a-899883a9271a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'daily-greeting.tsx:redirect',message:'public share redirect',data:{url,greetingId:String(data.id),isPublic:variables?.isPublic},timestamp:Date.now(),hypothesisId:'H2'})}).catch(()=>{});
        // #endregion
        setTimeout(() => setLocation(url), 800);
      } else if (features.groups) {
        setShowGroupSharing(true);
      }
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
      // In offline mode, simulate API call
      if (!isAuthenticated) {
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve(groupIds.map(id => ({ id, success: true })));
          }, 500);
        });
      }
      const promises = groupIds.map(groupId =>
        apiRequest(`/api/groups/${groupId}/posts`, "POST", { plantGreetingId })
      );
      return await Promise.all(promises);
    },
    onSuccess: () => {
      console.log('🎉 Group sharing successful! Current day:', progress.currentDay);
      setShowGroupSharing(false);
      toast({
        title: "Shared to groups!",
        description: isAuthenticated 
          ? `Your plant connection has been shared to ${selectedGroups.length} group(s).`
          : `Your plant connection has been shared to ${selectedGroups.length} group(s) locally. Sign in to sync with the community.`,
      });
      
      // After group sharing, go to World Map with next plant prompt (same flow as public share)
      setTimeout(() => {
        const nextPlant = plantNum < 3 ? plantNum + 1 : null;
        const completed = plantNum >= 3;
        const qs = new URLSearchParams();
        if (nextPlant) qs.set("nextPlant", String(nextPlant));
        if (completed) qs.set("completed", "1");
        // #region agent log
        const hasGreetingId = !!savedGreetingId;
        fetch('http://127.0.0.1:7242/ingest/b3155206-788c-44fa-a49a-899883a9271a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'daily-greeting.tsx:groupRedirect',message:'group share redirect',data:{qsString:qs.toString(),savedGreetingId,hasGreetingIdInQs:qs.has('greetingId')},timestamp:Date.now(),hypothesisId:'H5'})}).catch(()=>{});
        // #endregion
        if (plantNum < 3) advanceToNextDay();
        else {
          const currentState = LocalStorage.getAppState();
          currentState.progress.currentDay = 4;
          currentState.progress.isCompleted = true;
          LocalStorage.saveAppState(currentState);
        }
        setTimeout(() => {
          syncState();
          setLocation(`/world-map?${qs.toString()}`);
        }, 50);
      }, 1000);
      
      // Invalidate relevant queries only if authenticated
      if (isAuthenticated) {
        queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
        selectedGroups.forEach(groupId => {
          queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId, "posts"] });
        });
      }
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
    console.log('🔥 Share button clicked!');
    const fullReflection = getFullReflection();
    if (!fullReflection.trim() || !plantName.trim()) {
      console.log('❌ Missing required fields:', { plantName: plantName.trim(), reflection: fullReflection.trim() });
      return;
    }

    const plantNameText = plantName.trim();
    console.log('✅ About to save greeting with reflection:', fullReflection);

    const greetingData = {
      day: plantNum,
      plantNumber: currentPlantNumber,
      plantName: plantNameText,
      reflection: fullReflection,
      isPublic: shareWithCommunity, // Only public if user chooses to share
      // City-only: send city name; server geocodes to lat/lng for the map
      latitude: null,
      longitude: null,
      locationName: shareWithCommunity && cityName.trim() ? cityName.trim() : null,
      isLocationShared: shareWithCommunity && !!cityName.trim(),
      // Note: userId will be set by server from auth session
    };
    
    console.log('Saving greeting data:', greetingData);
    
    // Save locally first
    addGreeting(greetingData);

    // Save greeting via API; when shareWithCommunity is true, isPublic is set and it appears on the World Map
    createGreetingMutation.mutate(greetingData);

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
    const hasName = plantName.trim();
    const hasCommunication = plantCommunication.trim();
    console.log('🔍 Reflection check:', { hasName, hasCommunication, canComplete: hasName && hasCommunication });
    return hasName && hasCommunication;
  };

  const canCompleteDay = isReflectionComplete();

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 py-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-4 text-leaf hover:bg-sage/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Overview
        </Button>

        {/* Daily Plant Connection */}
        <Card className="shadow-sm border-sage/10 mb-6">
          <CardContent className="p-0">
            <div className="p-6">
              <div className="mb-6">
                <p className="text-leaf text-base leading-relaxed mb-4 font-bold">
                  This experience unfolds through three simple hellos.
                </p>
                <h4 className="font-nature text-xl font-semibold text-forest mb-4">
                  {introCopy.title}
                </h4>
                <div className="space-y-3 text-leaf text-base leading-relaxed">
                  {introCopy.paragraphs.map((p, i) => (
                    <p key={i}>
                      {plantNum === 1 && i === 1 ? <strong>{p}</strong> : p}
                    </p>
                  ))}
                </div>
              </div>
              
              <div className="space-y-6">
                {/* Plant Name — for Plant 3, "Main plant" since they may have greeted neighbors too */}
                <div>
                  <Label className="block text-sm font-medium text-leaf mb-2">
                    {plantNum === 3 ? "Main plant name/type" : "Plant Name/Type"}
                  </Label>
                  <Input 
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    className="focus:ring-forest/20 border-sage/20" 
                    placeholder={plantNum === 3 ? "e.g., Oak Tree (the plant you were with)" : "e.g., Oak Tree, Peace Lily, Rose Bush..."}
                  />
                </div>
                
                {/* Plant Connection Reflection */}
                <div className="bg-sage/5 rounded-xl p-4 space-y-4">
                  <h5 className="font-medium text-forest mb-4">Plant Connection Reflection</h5>
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      What did you notice or feel?
                    </Label>
                    <Textarea 
                      value={plantCommunication}
                      onChange={(e) => setPlantCommunication(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={3} 
                      placeholder={plantNum === 3 ? "Share what you experienced with the other plants." : "You might describe feelings, sensations, images, or thoughts that arose during your hello."}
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

                {/* Community Sharing Option */}
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="share-with-community"
                      checked={shareWithCommunity}
                      onCheckedChange={(checked) => setShareWithCommunity(checked === true)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label htmlFor="share-with-community" className="text-sm font-medium text-forest cursor-pointer">
                        Share with the Global Plant Community
                      </Label>
                      <p className="text-xs text-leaf/70 mt-1 leading-relaxed">
                        Each hello becomes part of a living map of human–plant connection across the Earth.
                      </p>
                      <p className="text-xs font-medium text-forest mt-2">
                        Add your city so your hello appears on the World Map:
                      </p>
                      <div className="mt-2">
                        <Input
                          value={cityName}
                          onChange={(e) => setCityName(e.target.value)}
                          placeholder="e.g. Victoria, BC or London, UK"
                          className="text-sm border-sage/20 focus:ring-forest/20"
                          data-testid="input-city-name"
                        />
                      </div>
                      <p className="text-xs text-leaf/60 mt-1">
                        We only show the city, not your exact location.
                      </p>
                    </div>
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
                  {shareWithCommunity ? "Save & Share with Community" : "Save Connection"}
                </>
              )}
            </Button>
          </div>
        )}

        {/* View on Map CTA after saving */}
        {savedGreetingId && (
          <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200 mb-6">
            <CardContent className="p-6 text-center space-y-3">
              <div className="w-16 h-16 bg-gradient-to-br from-sage/30 to-earth/30 rounded-full flex items-center justify-center mx-auto mb-2">
                <MapPin className="w-8 h-8 text-forest" />
              </div>
              <h3 className="font-nature text-xl font-bold text-forest">
                🎉 Your Plant Connection is on the Map!
              </h3>
              <p className="text-sm text-leaf/70 max-w-md mx-auto">
                You've just added your {plantName.trim() || 'plant'} to the global EarthSong Community.
                See where your connection appears alongside greetings from plant lovers around the world!
              </p>
              <Button
                onClick={() => {
                  const qs = new URLSearchParams({ greetingId: String(savedGreetingId) });
                  if (plantNum < 3) qs.set("nextPlant", String(plantNum + 1));
                  if (plantNum >= 3) qs.set("completed", "1");
                  setLocation(`/world-map?${qs.toString()}`);
                }}
                className="bg-forest text-white hover:bg-forest/90"
              >
                <MapPin className="w-4 h-4 mr-2" />
                View Your Greeting on the Map
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Group Sharing — gated by features.groups */}
        {features.groups && showGroupSharing && savedGreetingId && (
          <Card className="bg-gradient-to-br from-blue-50 to-sage/10 border-sage/20 mt-6">
            <CardContent className="p-6">
              <div className="text-center mb-4">
                <h4 className="font-medium text-forest mb-2 text-lg flex items-center justify-center space-x-2">
                  <Share2 className="w-5 h-5" />
                  <span>Share with Groups</span>
                </h4>
                <p className="text-sm text-leaf/70 leading-relaxed">
                  {isAuthenticated 
                    ? "Share your plant connection with educational groups you're part of."
                    : "Share your plant connection with sample groups (offline mode). Sign in to share with real groups."
                  }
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
                      onClick={() => {
                        setShowGroupSharing(false);
                        setTimeout(() => {
                          const nextPlant = plantNum < 3 ? plantNum + 1 : null;
                          const completed = plantNum >= 3;
                          const qs = new URLSearchParams();
                          if (nextPlant) qs.set("nextPlant", String(nextPlant));
                          if (completed) qs.set("completed", "1");
                          if (plantNum < 3) advanceToNextDay();
                          else {
                            const currentState = LocalStorage.getAppState();
                            currentState.progress.currentDay = 4;
                            currentState.progress.isCompleted = true;
                            LocalStorage.saveAppState(currentState);
                          }
                          setTimeout(() => {
                            syncState();
                            setLocation(`/world-map?${qs.toString()}`);
                          }, 50);
                        }, 500);
                      }}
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
                    onClick={() => {
                      setShowGroupSharing(false);
                      const nextPlant = plantNum < 3 ? plantNum + 1 : null;
                      const completed = plantNum >= 3;
                      const qs = new URLSearchParams();
                      if (nextPlant) qs.set("nextPlant", String(nextPlant));
                      if (completed) qs.set("completed", "1");
                      if (plantNum < 3) advanceToNextDay();
                      else {
                        const currentState = LocalStorage.getAppState();
                        currentState.progress.currentDay = 4;
                        currentState.progress.isCompleted = true;
                        LocalStorage.saveAppState(currentState);
                      }
                      syncState();
                      setLocation(`/world-map?${qs.toString()}`);
                    }}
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
                    const nextPlant = plantNum < 3 ? plantNum + 1 : null;
                    const completed = plantNum >= 3;
                    const qs = new URLSearchParams();
                    if (nextPlant) qs.set("nextPlant", String(nextPlant));
                    if (completed) qs.set("completed", "1");
                    if (plantNum < 3) advanceToNextDay();
                    else {
                      const currentState = LocalStorage.getAppState();
                      currentState.progress.currentDay = 4;
                      currentState.progress.isCompleted = true;
                      LocalStorage.saveAppState(currentState);
                    }
                    syncState();
                    setLocation(`/world-map?${qs.toString()}`);
                  }}
                  className="bg-forest text-white hover:bg-forest/90 px-8 py-2 font-semibold shadow-lg transition-all duration-200 hover:shadow-xl"
                  data-testid="button-continue-journey"
                >
                  {plantNum < 3 ? 'Next Plant →' : 'Complete Journey →'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
}
