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
  const { state, addGreeting, updateProgress } = useLocalStorage();
  const [showCamera, setShowCamera] = useState(false);
  const [reflection, setReflection] = useState("");
  const [capturedPhoto, setCapturedPhoto] = useState<Blob | null>(null);

  const { progress } = state;
  const currentDayGreetings = state.greetings.filter(g => g.day === progress.currentDay);
  const currentPlantNumber = currentDayGreetings.length + 1;
  
  console.log("Current day:", progress.currentDay);
  console.log("Current day greetings:", currentDayGreetings);
  console.log("Calculated plant number:", currentPlantNumber);
  
  // Get suggestion for current plant
  const plantIndex = ((progress.currentDay - 1) * 5 + (currentPlantNumber - 1)) % plantSuggestions.length;
  const currentPlant = plantSuggestions[plantIndex];

  const handlePhotoCapture = (blob: Blob) => {
    setCapturedPhoto(blob);
    setShowCamera(false);
  };

  const handleSaveGreeting = async () => {
    console.log("Starting to save greeting...");
    console.log("Captured photo:", capturedPhoto);
    
    if (!capturedPhoto) {
      console.log("No captured photo, returning");
      return;
    }

    // Convert blob to data URL for storage
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      console.log("Data URL created, length:", dataUrl.length);
      
      const greetingData = {
        day: progress.currentDay,
        plantNumber: currentPlantNumber,
        photoPath: dataUrl, // Store as data URL instead of blob
        reflection: reflection.trim() || undefined,
      };
      
      console.log("About to save greeting:", greetingData);
      
      addGreeting(greetingData);
      
      console.log("Greeting saved successfully");

      // Check if day is complete
      if (currentPlantNumber >= 5) {
        // Day complete - check if this is the final day
        if (progress.currentDay >= 5) {
          // Final day completed - show completion message
          alert("Congratulations! You've completed all 5 days of the plant greeting challenge!");
          updateProgress({ isCompleted: true });
          setLocation("/challenge");
        } else {
          // Show option to continue to next day or finish for today
          const continueToNextDay = window.confirm("Day complete! Would you like to continue to the next day's plants, or return to overview?");
          if (continueToNextDay) {
            updateProgress({ currentDay: progress.currentDay + 1 });
            // Reset for next day
            setCapturedPhoto(null);
            setReflection("");
            return; // Stay on this page for next day
          } else {
            setLocation("/challenge");
          }
        }
      } else {
        // Reset for next plant
        setCapturedPhoto(null);
        setReflection("");
      }
    };
    
    reader.onerror = (error) => {
      console.error("Error reading file:", error);
    };
    
    reader.readAsDataURL(capturedPhoto);
  };

  const handleSkipPhoto = () => {
    addGreeting({
      day: progress.currentDay,
      plantNumber: currentPlantNumber,
      reflection: reflection.trim() || undefined,
    });

    if (currentPlantNumber >= 5) {
      setLocation("/challenge");
    } else {
      setReflection("");
    }
  };

  if (currentPlantNumber > 5) {
    setLocation("/challenge");
    return null;
  }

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
                  Plant {currentPlantNumber} of 5 • Day {progress.currentDay}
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
              
              <div className="space-y-4">
                {!capturedPhoto ? (
                  <Button 
                    onClick={() => setShowCamera(true)}
                    className="w-full bg-forest text-white hover:bg-forest/90 flex items-center justify-center space-x-2 shadow-sm"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Take Photo & Greet</span>
                  </Button>
                ) : (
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

                {!capturedPhoto && (
                  <Button 
                    variant="outline"
                    onClick={handleSkipPhoto}
                    className="w-full border-sage/30 text-leaf/70"
                  >
                    Continue without photo
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress for today */}
        <Card className="bg-gradient-to-br from-sage/10 to-earth/10 border-sage/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-forest">Today's Progress</h4>
              <span className="text-sm text-leaf/60">
                {currentDayGreetings.length} of 5 complete
              </span>
            </div>
            
            <div className="flex space-x-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-2 rounded-full ${
                    i < currentDayGreetings.length
                      ? "bg-forest"
                      : i === currentDayGreetings.length && capturedPhoto
                      ? "bg-sage"
                      : "bg-sage/30"
                  }`}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
