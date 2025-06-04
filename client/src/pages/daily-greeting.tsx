import { useState } from "react";
import { useLocation } from "wouter";
import { Camera, ArrowLeft, Heart, Leaf } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { CameraCapture } from "@/components/camera-capture";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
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
  const { state, addGreeting, advanceToNextDay } = useLocalStorage();
  const [showCamera, setShowCamera] = useState(false);
  const [reflection, setReflection] = useState("");
  const [capturedPhoto, setCapturedPhoto] = useState<Blob | null>(null);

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
    if (!capturedPhoto) return;

    // Convert blob to data URL for storage
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      
      addGreeting({
        day: progress.currentDay,
        plantNumber: currentPlantNumber,
        photoPath: dataUrl, // Store as data URL instead of blob
        reflection: reflection.trim() || undefined,
      });

      // Check if day is complete (no limit on plants per day for 3-day format)
      setLocation("/challenge");
    };
    reader.readAsDataURL(capturedPhoto);
  };

  const handleSaveReflectionOnly = () => {
    if (!reflection.trim()) return;
    
    addGreeting({
      day: progress.currentDay,
      plantNumber: currentPlantNumber,
      reflection: reflection.trim(),
    });

    setLocation("/challenge");
  };

  const canCompleteDay = capturedPhoto && reflection.trim();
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

      <div className="max-w-md mx-auto px-4 py-6">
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
                  You can take one photo per plant per day. All photos are stored privately on your device.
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
                
                {hasPhotoToday && !capturedPhoto && (
                  <div className="text-center p-4 bg-sage/10 rounded-lg">
                    <p className="text-sm text-leaf/70 mb-3">
                      You've already taken a photo today. You can still add more reflections.
                    </p>
                    <Button 
                      onClick={handleSaveReflectionOnly}
                      disabled={!reflection.trim()}
                      className="bg-sage text-white hover:bg-sage/90 disabled:opacity-50"
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      Save Reflection
                    </Button>
                  </div>
                )}
                
                {capturedPhoto && (
                  <div className="flex space-x-3">
                    <Button 
                      variant="outline"
                      onClick={() => setCapturedPhoto(null)}
                      className="flex-1 border-sage/30"
                    >
                      Retake Photo
                    </Button>
                    <Button 
                      onClick={handleSaveGreeting}
                      className="flex-1 bg-forest text-white hover:bg-forest/90"
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      Save Greeting
                    </Button>
                  </div>
                )}
                
                <div className="bg-sage/10 rounded-xl p-4">
                  <Label className="block text-sm font-medium text-leaf mb-2">
                    Optional Reflection
                  </Label>
                  <Textarea 
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    className="resize-none focus:ring-forest/20 border-sage/20" 
                    rows={3} 
                    placeholder="How did this plant make you feel? What did you notice?"
                  />
                </div>

                {!capturedPhoto && !hasPhotoToday && reflection.trim() && (
                  <Button 
                    onClick={handleSaveReflectionOnly}
                    className="w-full bg-sage text-white hover:bg-sage/90"
                  >
                    <Heart className="w-4 h-4 mr-2" />
                    Save Reflection & Continue
                  </Button>
                )}

                {!canCompleteDay && (
                  <div className="bg-earth/10 rounded-lg p-3 text-center">
                    <p className="text-xs text-leaf/70">
                      Please take a photo or write a reflection to continue your journey.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Day Completion Status */}
        {hasCompletedToday && (
          <Card className="bg-gradient-to-br from-sage/10 to-earth/10 border-sage/20">
            <CardContent className="p-4">
              <div className="text-center">
                <h4 className="font-medium text-forest mb-2">Day {progress.currentDay} Complete</h4>
                <p className="text-sm text-leaf/70 mb-3">
                  You've connected with nature today. Take time to let this experience settle.
                </p>
                {progress.currentDay < 3 && (
                  <Button 
                    onClick={() => {
                      advanceToNextDay();
                      setLocation("/challenge");
                    }}
                    className="bg-sage text-white hover:bg-sage/90"
                  >
                    Begin Day {progress.currentDay + 1}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
