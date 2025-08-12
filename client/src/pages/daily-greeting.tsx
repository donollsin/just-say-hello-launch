import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Camera, ArrowLeft, Heart, Leaf } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { CameraCapture } from "@/components/camera-capture";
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
  const [showCamera, setShowCamera] = useState(false);
  const [reflection, setReflection] = useState("");
  const [plantName, setPlantName] = useState("");
  const [capturedPhoto, setCapturedPhoto] = useState<Blob | null>(null);

  // Sync state on mount to get latest data
  useEffect(() => {
    syncState();
  }, []);

  const { progress } = state;
  const currentDayGreetings = state.greetings.filter(g => g.day === progress.currentDay);
  const currentPlantNumber = currentDayGreetings.length + 1;
  
  // Check if user already has a photo for today
  const hasPhotoToday = currentDayGreetings.some(g => g.photoPath);
  

  
  // Get suggestion for current plant
  const plantIndex = ((progress.currentDay - 1) * 5 + (currentPlantNumber - 1)) % plantSuggestions.length;
  const currentPlant = plantSuggestions[plantIndex];

  const handlePhotoCapture = (blob: Blob) => {
    setCapturedPhoto(blob);
    setShowCamera(false);
  };

  const handleSaveGreeting = async () => {
    if (!capturedPhoto || !reflection.trim() || !plantName.trim()) return;

    const reflectionText = reflection.trim();
    const plantNameText = plantName.trim();
    console.log('About to save greeting with reflection:', reflectionText);

    // Convert blob to data URL for storage
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      
      const greetingData = {
        day: progress.currentDay,
        plantNumber: currentPlantNumber,
        plantName: plantNameText,
        photoPath: dataUrl,
        reflection: reflectionText,
      };
      
      console.log('Saving greeting data:', greetingData);
      addGreeting(greetingData);

      // Sync state to ensure immediate updates
      setTimeout(() => {
        syncState();
      }, 100);

      // Keep the form data so user can see what they submitted
      // The completion status will show below
    };
    reader.readAsDataURL(capturedPhoto);
  };

  const handleSaveReflectionOnly = () => {
    if (!reflection.trim() || !plantName.trim()) return;
    
    addGreeting({
      day: progress.currentDay,
      plantNumber: currentPlantNumber,
      plantName: plantName.trim(),
      reflection: reflection.trim(),
    });

    setLocation("/challenge");
  };

  const canCompleteDay = capturedPhoto && reflection.trim() && plantName.trim();
  const hasCompletedToday = currentDayGreetings.some(g => g.photoPath && g.reflection);



  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      {showCamera && (
        <CameraCapture
          onCapture={handlePhotoCapture}
          onCancel={() => setShowCamera(false)}
        />
      )}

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

        {/* Daily Plant Greeting */}
        <Card className="shadow-sm border-sage/10 mb-6">
          <CardContent className="p-0">
            <div className="p-4 border-b border-sage/10">
              <div className="flex items-center justify-between">
                <h3 className="font-nature text-lg font-semibold text-forest">Today's Plant</h3>
                <span className="text-sm text-leaf/60">
                  Day {progress.currentDay} of 3
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="relative mb-6">
                {capturedPhoto ? (
                  <img
                    src={URL.createObjectURL(capturedPhoto)}
                    alt="Your plant photo"
                    className="w-full h-48 object-cover rounded-xl shadow-sm"
                  />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-sage/20 to-earth/20 rounded-xl shadow-sm flex items-center justify-center border-2 border-dashed border-sage/30">
                    <div className="text-center">
                      <Camera className="w-12 h-12 text-sage/60 mx-auto mb-3" />
                      <p className="text-sage/70 font-medium">Choose Your Plant</p>
                      <p className="text-sage/50 text-sm">Find a plant that calls to you</p>
                    </div>
                  </div>
                )}
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-2">
                  <Leaf className="text-forest text-sm" />
                </div>
              </div>
              
              <div className="text-center mb-6">
                <h4 className="font-nature text-xl font-semibold text-forest mb-2">
                  {capturedPhoto ? "Your Plant Friend" : "Find Your Plant"}
                </h4>
                <p className="text-leaf/70 text-sm leading-relaxed">
                  {capturedPhoto 
                    ? "Beautiful! Take a moment to appreciate this living being and the connection you've made."
                    : "Look around you - indoors or outdoors. Which plant draws your attention? Trust your instincts and choose one that feels right."
                  }
                </p>
              </div>
              
              {/* Privacy Notice */}
              <div className="bg-earth/10 rounded-lg p-3 mb-4">
                <p className="text-xs text-leaf/70 text-center leading-relaxed">
                  Please take both a photo and write a reflection to complete your plant connection. Photos are stored privately on your device - only your reflection and plant name are shared with the community.
                </p>
              </div>

              {/* Reflection Reminder */}
              <div className="bg-sage/10 rounded-lg p-3 mb-4">
                <p className="text-sm text-forest text-center italic leading-relaxed">
                  <strong>Remember:</strong> a photo captures a moment, but your reflection deepens the relationship.
                </p>
              </div>
              
              <div className="space-y-4">
                {!capturedPhoto && !hasPhotoToday && (
                  <Button 
                    onClick={() => setShowCamera(true)}
                    className="w-full bg-forest text-white hover:bg-forest/90 flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Take Photo & Greet</span>
                  </Button>
                )}
                

                
                {capturedPhoto && (
                  <div className="flex justify-center">
                    <Button 
                      variant="outline"
                      onClick={() => setCapturedPhoto(null)}
                      className="border-sage/30"
                    >
                      Retake Photo
                    </Button>
                  </div>
                )}
                
                <div className="bg-sage/10 rounded-xl p-4 space-y-4">
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      Plant Name/Type (Required)
                    </Label>
                    <Input 
                      value={plantName}
                      onChange={(e) => setPlantName(e.target.value)}
                      className="focus:ring-forest/20 border-sage/20" 
                      placeholder="e.g., Oak Tree, Peace Lily, Rose Bush..."
                      required
                    />
                    {!plantName.trim() && capturedPhoto && (
                      <p className="text-xs text-leaf/60 mt-1">
                        Please tell us what plant you're connecting with.
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <Label className="block text-sm font-medium text-leaf mb-2">
                      Reflection (Required)
                    </Label>
                    <Textarea 
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      className="resize-none focus:ring-forest/20 border-sage/20" 
                      rows={3} 
                      placeholder="How did this plant make you feel? What did you notice?"
                      required
                    />
                    {!reflection.trim() && capturedPhoto && (
                      <p className="text-xs text-leaf/60 mt-1">
                        Please write a reflection to complete your connection.
                      </p>
                    )}
                  </div>
                </div>

                {!canCompleteDay && (capturedPhoto || reflection.trim() || plantName.trim()) && (
                  <div className="bg-earth/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-leaf/70">
                      {!capturedPhoto 
                        ? "Please take a photo to complete your connection." 
                        : !plantName.trim() 
                        ? "Please tell us what plant you're connecting with."
                        : "Please write a reflection to complete your connection."}
                    </p>
                  </div>
                )}

                {!capturedPhoto && !reflection.trim() && !plantName.trim() && (
                  <div className="bg-earth/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-leaf/70">
                      Please take a photo, name your plant, and write a reflection to complete your connection.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Complete Connection Button - moved here above completion message */}
        {capturedPhoto && canCompleteDay && !hasCompletedToday && (
          <div className="text-center mb-6">
            <Button 
              onClick={handleSaveGreeting}
              className="bg-forest text-white hover:bg-forest/90 px-8 py-3 text-lg font-semibold shadow-lg"
            >
              <Heart className="w-4 h-4 mr-2" />
              Complete Connection
            </Button>
          </div>
        )}

        {/* Completion Status */}
        {hasCompletedToday && (
          <Card className="bg-gradient-to-br from-sage/10 to-earth/10 border-sage/20 mt-6">
            <CardContent className="p-6">
              <div className="text-center">
                <h4 className="font-medium text-forest mb-3 text-lg">🌿 Plant Connection Complete!</h4>
                <p className="text-sm text-leaf/70 mb-4 leading-relaxed">
                  You've created a beautiful connection with this plant. Your photo and reflection capture this sacred moment.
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
