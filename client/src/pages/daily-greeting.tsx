import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Leaf } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LocalStorage } from "@/lib/storage";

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
  const [plantName, setPlantName] = useState("");
  const [plantCommunication, setPlantCommunication] = useState("");
  const [experienceDescription, setExperienceDescription] = useState("");
  const [processReflection, setProcessReflection] = useState("");
  const [learningInsights, setLearningInsights] = useState("");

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

  // Combine all reflection parts into a single reflection text
  const getFullReflection = () => {
    const parts = [];
    if (plantCommunication.trim()) parts.push(`What the plant communicated: ${plantCommunication.trim()}`);
    if (experienceDescription.trim()) parts.push(`How the communication unfolded: ${experienceDescription.trim()}`);
    if (processReflection.trim()) parts.push(`What the process was like: ${processReflection.trim()}`);
    if (learningInsights.trim()) parts.push(`What I learned about plant communication: ${learningInsights.trim()}`);
    return parts.join('\n\n');
  };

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
      // No photo required
    };
    
    console.log('Saving greeting data:', greetingData);
    addGreeting(greetingData);

    // Sync state to ensure immediate updates
    setTimeout(() => {
      syncState();
    }, 100);
  };

  // Check if reflection is complete enough to save
  const isReflectionComplete = () => {
    return plantName.trim() && 
           (plantCommunication.trim() || experienceDescription.trim() || 
            processReflection.trim() || learningInsights.trim());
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
                
                {/* Guided Reflection Prompts */}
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
                      rows={2} 
                      placeholder="What feelings, sensations, images, or thoughts came through?"
                    />
                  </div>
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      How did the communication unfold?
                    </Label>
                    <Textarea 
                      value={experienceDescription}
                      onChange={(e) => setExperienceDescription(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={2} 
                      placeholder="Describe the flow and progression of your connection..."
                    />
                  </div>
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      What was the process like for you?
                    </Label>
                    <Textarea 
                      value={processReflection}
                      onChange={(e) => setProcessReflection(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={2} 
                      placeholder="How did it feel to open your heart to plant communication?"
                    />
                  </div>
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      What did you learn about plant communication?
                    </Label>
                    <Textarea 
                      value={learningInsights}
                      onChange={(e) => setLearningInsights(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={2} 
                      placeholder="Any insights about how plants communicate or how to receive their messages?"
                    />
                  </div>
                </div>

                {!canCompleteDay && (plantName.trim() || plantCommunication.trim() || experienceDescription.trim() || processReflection.trim() || learningInsights.trim()) && (
                  <div className="bg-earth/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-leaf/70">
                      Please share your plant's name and at least one reflection to complete your connection.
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
              className="bg-forest text-white hover:bg-forest/90 px-8 py-3 text-lg font-semibold shadow-lg"
            >
              <Heart className="w-4 h-4 mr-2" />
              Share Connection with Community
            </Button>
          </div>
        )}

        {/* Completion Status */}
        {hasCompletedToday && (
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
