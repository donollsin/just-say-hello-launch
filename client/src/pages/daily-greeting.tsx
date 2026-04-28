import { useState, useEffect } from "react";
import { useLocation, useParams, useSearch } from "wouter";
import { ArrowLeft, Globe, Heart, Leaf, Users, Share2, MapPin } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
      "Find a plant near you.",
      "Pause for a moment.",
      "Look at the plant without trying to name or analyze it.",
      "When you're ready, quietly say hello.",
      "Out loud or silently.",
      "Then notice what happens in you.",
      "Do you feel anything shift, even slightly?",
      "Attention, mood, body, breath—anything at all.",
      "There is no right answer.",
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
      "Offer your hello again, and notice what shifts in you.",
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
      "Be with the plant, and offer your hello once more.",
      "Simply rest there.",
      "Pay attention to what you notice.",
      "When you're ready, widen your awareness.",
      "Notice the plants around the one you're with.",
      "Say hello to them too.",
      "There is no right experience.",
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
  const search = useSearch();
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
  const [savedGreetingIsPublic, setSavedGreetingIsPublic] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const [shareWithCommunity, setShareWithCommunity] = useState(false);
  
  // City-only location (no geolocation): user types their city for the world map
  const [shareLocation, setShareLocation] = useState(false);
  const [cityName, setCityName] = useState("");

  // Sync state on mount to get latest data
  useEffect(() => {
    syncState();
  }, []);

  // Reset per-plant form and modal state when moving to a new plant.
  useEffect(() => {
    setPlantName("");
    setPlantCommunication("");
    setOptionalInsights("");
    setShowGroupSharing(false);
    setSavedGreetingId(null);
    setSavedGreetingIsPublic(false);
    setSelectedGroups([]);
    setShareWithCommunity(false);
    setShareLocation(false);
    setCityName("");
  }, [plantNum]);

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
  const usesSimpleReflection = plantNum === 1 || plantNum === 2 || plantNum === 3;
  const previewCompletionDialog = plantNum === 3 && new URLSearchParams(search).get("preview") === "complete";

  const completeJourneyStep = () => {
    if (plantNum < 3) {
      advanceToNextDay();
    } else {
      updateProgress({ currentDay: 4, isCompleted: true });
    }
    syncState();
  };

  const viewGreetingOnMap = () => {
    const qs = new URLSearchParams();
    if (savedGreetingId) qs.set("greetingId", String(savedGreetingId));
    if (plantNum < 3) qs.set("nextPlant", String(plantNum + 1));
    if (plantNum >= 3) qs.set("completed", "1");
    setLocation(`/world-map?${qs.toString()}`);
  };

  const continueJourney = () => {
    if (plantNum < 3) {
      setLocation(`/plant/${plantNum + 1}`);
      return;
    }
    viewGreetingOnMap();
  };

  const handleShareInitiative = async () => {
    const shareText = `The EarthSong Say Hello Initiative is a simple idea with a big hope: to awaken a culture of gratitude toward the plant world.\n\nIf this feels like a good thing for the world, please share it.\n\n${window.location.origin}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "EarthSong Movement",
          text: shareText,
          url: window.location.origin,
        });
        return;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      toast({
        title: "Copied to clipboard",
        description: "The EarthSong share text is ready to paste.",
      });
    } catch {
      toast({
        title: "Couldn't open sharing",
        description: "Please copy the page URL from your browser and share it manually.",
        variant: "destructive",
      });
    }
  };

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
      setSavedGreetingIsPublic(!!variables?.isPublic);
      completeJourneyStep();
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
      if (features.groups) {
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
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/b3155206-788c-44fa-a49a-899883a9271a',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'daily-greeting.tsx:groupRedirect',message:'group share redirect',data:{savedGreetingId},timestamp:Date.now(),hypothesisId:'H5'})}).catch(()=>{});
        // #endregion
        continueJourney();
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
      locationName: shareWithCommunity && cityName.trim() ? cityName.trim() : undefined,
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
                <h4 className="font-nature text-xl font-semibold text-forest mb-4">
                  {introCopy.title}
                </h4>
                {plantNum === 1 ? (
                  <div className="space-y-4 text-leaf text-base leading-relaxed">
                    <div className="space-y-2">
                      <p>{introCopy.paragraphs[0]}</p>
                      <p>{introCopy.paragraphs[1]}</p>
                    </div>
                    <div className="rounded-lg border border-sage/20 bg-sage/5 p-4 space-y-3">
                      {introCopy.paragraphs.slice(2).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-leaf text-base leading-relaxed">
                    {introCopy.paragraphs.map((p, i) => (
                      <p key={i}>
                        {plantNum === 1 && i === 1 ? <strong>{p}</strong> : p}
                      </p>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="space-y-6">
                {/* Plant Name — keep it welcoming even if the exact species isn't known */}
                <div>
                  <Label className="block text-sm font-medium text-leaf mb-2">
                    {plantNum === 3 ? "Main plant name (if you know it) / type" : "Plant name (if you know it) / type"}
                  </Label>
                  <Input 
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    className="focus:ring-forest/20 border-sage/20" 
                    placeholder={plantNum === 3 ? "e.g., Oak / tree or Gardenia / houseplant" : "e.g., Oak / tree or Gardenia / houseplant"}
                    spellCheck={true}
                    autoCorrect="on"
                    autoCapitalize="words"
                  />
                </div>
                
                {/* Plant Connection Reflection */}
                <div className="bg-sage/5 rounded-xl p-4 space-y-4">
                  {!usesSimpleReflection && (
                    <h5 className="font-medium text-forest mb-4">Plant Connection Reflection</h5>
                  )}
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      {usesSimpleReflection ? "What changed in you when you said hello?" : "What did you notice or feel?"}
                    </Label>
                    <Textarea 
                      value={plantCommunication}
                      onChange={(e) => setPlantCommunication(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={3} 
                      placeholder={usesSimpleReflection ? "Write a few words, or simply notice." : "You might describe feelings, sensations, images, or thoughts that arose during your hello."}
                      data-testid="input-plant-communication"
                      spellCheck={true}
                      autoCorrect="on"
                      autoCapitalize="sentences"
                    />
                    {usesSimpleReflection && (
                      <p className="mt-2 text-xs text-leaf/60">
                        This begins with relationship, but it becomes real when you notice being affected.
                      </p>
                    )}
                  </div>
                  
                  {!usesSimpleReflection && plantNum !== 3 && (
                    <div>
                      <Label className="block text-sm font-medium text-leaf mb-2">
                        Any other insights? (Optional)
                      </Label>
                      <Textarea 
                        value={optionalInsights}
                        onChange={(e) => setOptionalInsights(e.target.value)}
                        className="resize-none focus:ring-forest/20 border-sage/20" 
                        rows={3} 
                        placeholder={plantNum === 3 ? "What surprised you, if anything?" : "What approaches worked? What didn't feel right? What would you try differently? This helps our community learn together."}
                        data-testid="input-optional-insights"
                        spellCheck={true}
                        autoCorrect="on"
                        autoCapitalize="sentences"
                      />
                    </div>
                  )}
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
                  {plantNum === 1 ? "Record Your Hello" : shareWithCommunity ? "Save & Share with Community" : "Save Connection"}
                </>
              )}
            </Button>
          </div>
        )}

        {/* Post-save next step */}
        <Dialog open={!!savedGreetingId || previewCompletionDialog}>
          <DialogContent
            className="w-[calc(100vw-2rem)] max-w-md border-[#E8D8B0] bg-gradient-to-br from-[#FFFDF7] via-[#F8F4E8] to-[#F5F1E6] p-0 shadow-2xl [&>button]:hidden"
            onEscapeKeyDown={(event) => event.preventDefault()}
            onPointerDownOutside={(event) => event.preventDefault()}
          >
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-[#F4F3DA] to-[#E7E7C4] rounded-full flex items-center justify-center mx-auto shadow-sm">
                <MapPin className="w-8 h-8 text-forest" />
              </div>
              <DialogHeader className="space-y-2">
                <DialogTitle className="font-nature text-[2rem] font-bold text-forest text-center leading-tight">
                  {plantNum < 3 ? "Your hello was recorded." : "Your three-plant journey is complete."}
                </DialogTitle>
                <DialogDescription className="text-base text-leaf/80 max-w-md mx-auto text-center leading-relaxed">
                  {plantNum < 3
                    ? "The next plant is ready when you are."
                    : "Take a moment to see your hello in the wider field, then step into the community when you're ready."}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3">
                <Button
                  onClick={continueJourney}
                  className="h-14 rounded-2xl bg-gradient-to-r from-[#476F1F] to-[#5F8828] text-white shadow-lg hover:from-[#3F641B] hover:to-[#557A24]"
                >
                  {plantNum >= 3 && <Globe className="w-5 h-5 mr-2" />}
                  {plantNum < 3 ? `Continue to Plant ${plantNum + 1}` : "View the World Map"}
                </Button>
                {plantNum >= 3 && (
                  <div className="rounded-2xl border border-[#E8C98A] bg-gradient-to-b from-[#FFF9EE] to-[#F8EFD9] p-5 text-center space-y-4 shadow-md">
                    <p className="text-[1.05rem] font-medium text-[#6A4A12] leading-relaxed">
                      If this feels like a good thing for the world, share EarthSong and help us grow.
                    </p>
                    <Button
                      onClick={() => {
                        void handleShareInitiative();
                      }}
                      className="h-14 w-full rounded-2xl bg-gradient-to-r from-[#9C5C23] to-[#B97733] text-white shadow-md hover:from-[#8C521F] hover:to-[#A96B2D]"
                    >
                      <Share2 className="w-5 h-5 mr-2" />
                      Share EarthSong
                    </Button>
                  </div>
                )}
                {savedGreetingIsPublic && plantNum < 3 && (
                  <Button
                    variant="outline"
                    onClick={viewGreetingOnMap}
                    className="border-forest/30 text-forest hover:bg-forest/5"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    See it on the Map
                  </Button>
                )}
                {plantNum >= 3 && (
                  <Button
                    onClick={() => setLocation("/community")}
                    className="h-14 rounded-2xl bg-gradient-to-r from-[#63C515] to-[#6FBF18] text-white shadow-lg hover:from-[#59B712] hover:to-[#66AF16]"
                  >
                    <Users className="w-5 h-5 mr-2" />
                    Enter the Community
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={() => setLocation("/")}
                  className="text-leaf hover:bg-transparent hover:text-forest"
                >
                  <Leaf className="w-4 h-4 mr-2 text-sage" />
                  Back to Home Page
                  <Leaf className="w-4 h-4 ml-2 text-sage" />
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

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
                          continueJourney();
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
                      continueJourney();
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

      </div>
    </div>
  );
}
