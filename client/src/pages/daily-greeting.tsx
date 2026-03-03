import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Leaf, Users, Share2, MapPin, MapPinOff } from "lucide-react";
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
  const [shareWithCommunity, setShareWithCommunity] = useState(false);
  
  // Location sharing state
  const [shareLocation, setShareLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<{latitude: number; longitude: number; locationName: string} | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  // Sync state on mount to get latest data
  useEffect(() => {
    syncState();
  }, []);

  // Get user's location when they enable location sharing
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn't support location services.",
        variant: "destructive",
      });
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Get location name using reverse geocoding
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await response.json();
          
          // Build location string with city + province/state + country for better context
          const city = data.city || data.locality || data.localityInfo?.administrative?.[0]?.name;
          const region = data.principalSubdivision || data.localityInfo?.administrative?.[1]?.name; // Province/State
          const country = data.countryName || data.countryCode;
          
          // Format: "Victoria, BC, Canada" or "Victoria, Canada" if no region
          let locationParts = [];
          if (city) locationParts.push(city);
          if (region) locationParts.push(region);
          if (country && (!region || locationParts.length < 2)) locationParts.push(country);
          
          const locationName = locationParts.length > 0 ? locationParts.join(', ') : 'Your Location';
          
          setUserLocation({
            latitude,
            longitude,
            locationName
          });
          
          setLocationLoading(false);
        } catch (error) {
          console.error('Error getting location name:', error);
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationName: 'Your Location'
          });
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        setLocationLoading(false);
        toast({
          title: "Location access denied",
          description: "Please allow location access to share your plant greeting location.",
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  // Get location when user enables location sharing
  useEffect(() => {
    if (shareLocation && !userLocation) {
      getCurrentLocation();
    }
  }, [shareLocation]);

  const { progress } = state;
  const currentDayGreetings = state.greetings.filter(g => g.day === progress.currentDay);
  const currentPlantNumber = currentDayGreetings.length + 1;
  
  // Check if user has completed reflection for today
  // Allow multiple greetings per day - only hide button after saving this specific one
  const hasCompletedToday = savedGreetingId !== null;
  

  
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
    onSuccess: (data) => {
      console.log('🎉 Greeting saved successfully:', data);
      setSavedGreetingId(data.id);
      setShowGroupSharing(true); // Always show group sharing interface
      console.log('📤 Group sharing interface should now be visible');
      toast({
        title: "Connection saved!",
        description: isAuthenticated 
          ? "Your plant greeting has been saved to the community."
          : "Your plant greeting has been saved locally. Sign in to share with the community.",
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
      
      // Advance to next day after successful sharing
      setTimeout(() => {
        console.log('🚀 Advancing to next day from day:', progress.currentDay);
        if (progress.currentDay < 3) {
          console.log('📅 Advancing to day:', progress.currentDay + 1);
          advanceToNextDay();
          // Ensure state is synced before navigation
          setTimeout(() => {
            syncState();
            console.log('🧭 Navigating to /challenge');
            setLocation("/challenge");
          }, 50);
        } else {
          console.log('🏁 Completing journey on day 3');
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
      }, 1000); // Small delay to let the user see the success message
      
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
      day: progress.currentDay,
      plantNumber: currentPlantNumber,
      plantName: plantNameText,
      reflection: fullReflection,
      isPublic: shareWithCommunity, // Only public if user chooses to share
      // Include location data if user chose to share location
      latitude: shareLocation && userLocation ? userLocation.latitude.toString() : null,
      longitude: shareLocation && userLocation ? userLocation.longitude.toString() : null,
      locationName: shareLocation && userLocation ? userLocation.locationName : null,
      isLocationShared: shareLocation,
      // Note: userId will be set by server from auth session
    };
    
    console.log('Saving greeting data:', greetingData);
    
    // Save locally first
    addGreeting(greetingData);

    // 1. Build the combined reflection text for Mighty Networks
    // (plant name + main reflection + optional insight)
    const reflectionForCommunity = `
🌿 *Plant Greeting Reflection* 🌿

**Plant:** ${plantNameText}

**What the plant communicated:**  
${plantCommunication.trim()}

**Other insights:**  
${optionalInsights.trim() || "(none)"}
`.trim();

    // 2. If user checked "Share with Community", redirect them to Mighty Networks
    if (shareWithCommunity === true) {
      const postUrl = buildMightyNetworksPostUrl(reflectionForCommunity);

      // Save locally so you don't lose anything on redirect
      localStorage.setItem("earthsong_last_reflection", reflectionForCommunity);

      // Hard redirect into Mighty Networks
      window.location.href = postUrl;
      return; // Exit early to prevent normal flow
    }

    // Always call the mutation to trigger the group sharing interface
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

  // Build Mighty Networks create-post URL
  const buildMightyNetworksPostUrl = (reflectionText: string) => {
    const base = "https://the-healing-journey-herbal-mentroship.mn.co/share";
    const encoded = encodeURIComponent(reflectionText);
    return `${base}?text=${encoded}`;
  };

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
                        Share with the global plant community
                      </Label>
                      <p className="text-xs text-leaf/70 mt-1 leading-relaxed">
                        Would you like to let this reflection join the chorus of voices on the EarthSong map? Every hello strengthens the web of connection.
                      </p>
                    </div>
                  </div>
                  
                  {/* Share with Community Explanation */}
                  <div className="mt-3 pt-3 border-t border-blue-200/50">
                    <p className="text-xs font-medium text-forest mb-1">
                      Share with the Community
                    </p>
                    <p className="text-xs text-leaf/70 leading-relaxed">
                      Your reflection will be copied automatically. When you continue, you'll go to the EarthSong Community to paste and post it. If you're not signed in, Mighty Networks will guide you through a quick login first.
                    </p>
                  </div>
                  
                  {/* Location Sharing Toggle - only show if sharing with community */}
                  {shareWithCommunity && (
                    <div className="mt-4 p-3 bg-sage/5 rounded-lg border border-sage/20">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id="share-location"
                          checked={shareLocation}
                          onCheckedChange={(checked) => setShareLocation(checked === true)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <Label htmlFor="share-location" className="text-sm font-medium text-forest cursor-pointer flex items-center">
                            <MapPin className="w-4 h-4 mr-2 text-sage" />
                            Include my location on the world map
                          </Label>
                          <p className="text-xs text-leaf/70 mt-1 leading-relaxed">
                            Share your location to help others see where plant connections are happening around the world. Your exact location is approximate for privacy.
                          </p>
                          
                          {/* Location Status */}
                          {shareLocation && (
                            <div className="mt-2 p-2 bg-white/50 rounded border border-sage/30">
                              {locationLoading ? (
                                <div className="flex items-center text-xs text-leaf/60">
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-sage mr-2"></div>
                                  Getting your location...
                                </div>
                              ) : userLocation ? (
                                <div className="flex items-center text-xs text-leaf/80">
                                  <MapPin className="w-3 h-3 mr-1 text-sage" />
                                  <span>{userLocation.locationName}</span>
                                </div>
                              ) : (
                                <div className="flex items-center text-xs text-leaf/60">
                                  <MapPinOff className="w-3 h-3 mr-1 text-leaf/40" />
                                  <span>Location not available</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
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
                You've just added your {plantName.trim() || 'plant'} to the global EarthSong community. 
                See where your connection appears alongside greetings from plant lovers around the world!
              </p>
              <Button
                onClick={() => setLocation(`/world-map?greetingId=${savedGreetingId}`)}
                className="bg-forest text-white hover:bg-forest/90"
              >
                <MapPin className="w-4 h-4 mr-2" />
                View Your Greeting on the Map
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Group Sharing */}
        {showGroupSharing && savedGreetingId && (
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
                        // Advance to next day when skipping
                        setTimeout(() => {
                          console.log('⏭️ Skipping groups, advancing from day:', progress.currentDay);
                          if (progress.currentDay < 3) {
                            console.log('📅 Skip: Advancing to day:', progress.currentDay + 1);
                            advanceToNextDay();
                            setTimeout(() => {
                              syncState();
                              console.log('🧭 Skip: Navigating to /challenge');
                              setLocation("/challenge");
                            }, 50);
                          } else {
                            console.log('🏁 Skip: Completing journey on day 3');
                            const currentState = LocalStorage.getAppState();
                            currentState.progress.currentDay = 4;
                            currentState.progress.isCompleted = true;
                            LocalStorage.saveAppState(currentState);
                            setTimeout(() => {
                              syncState();
                              console.log('🧭 Skip: Navigating to /challenge');
                              setLocation("/challenge");
                            }, 50);
                          }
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
