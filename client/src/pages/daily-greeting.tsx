import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Leaf, Sprout } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LocalStorage } from "@/lib/storage";

export default function DailyGreeting() {
  const [, setLocation] = useLocation();
  const { state, addGreeting, syncState } = useLocalStorage();
  const [reflection, setReflection] = useState("");

  // Sync state on mount to get latest data
  useEffect(() => {
    syncState();
  }, []);

  const { progress } = state;
  const currentDayGreetings = state.greetings.filter(g => g.day === progress.currentDay);
  const currentPlantNumber = currentDayGreetings.length + 1;

  const handleSaveGreeting = async () => {
    if (!reflection.trim()) return;

    const reflectionText = reflection.trim();
    console.log('About to save greeting with reflection:', reflectionText);
      
    const greetingData = {
      day: progress.currentDay,
      plantNumber: currentPlantNumber,
      reflection: reflectionText,
    };
    
    console.log('Saving greeting data:', greetingData);
    addGreeting(greetingData);

    // Sync state to ensure immediate updates
    setTimeout(() => {
      syncState();
    }, 100);

    // Reset form
    setReflection("");
    setLocation("/challenge");
  };

  const canCompleteDay = reflection.trim();
  const hasCompletedToday = currentDayGreetings.some(g => g.reflection);

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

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
                <h3 className="font-nature text-lg font-semibold text-forest">Today's Plant Connection</h3>
                <span className="text-sm text-leaf/60">
                  Day {progress.currentDay} of 3
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="relative mb-6">
                <div className="w-full h-32 bg-gradient-to-br from-sage/20 to-earth/20 rounded-xl shadow-sm flex items-center justify-center border border-sage/30">
                  <div className="text-center">
                    <Sprout className="w-12 h-12 text-sage/60 mx-auto mb-3" />
                    <p className="text-sage/70 font-medium">Find Your Plant</p>
                    <p className="text-sage/50 text-sm">Choose a plant that calls to you today</p>
                  </div>
                </div>
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-2">
                  <Leaf className="w-4 h-4 text-forest" />
                </div>
              </div>
              
              <div className="text-center mb-6">
                <h4 className="font-nature text-xl font-semibold text-forest mb-2">
                  Plant Connection #{currentPlantNumber}
                </h4>
                <p className="text-leaf/70 text-sm leading-relaxed">
                  Look around you - indoors or outdoors. Which plant draws your attention? Trust your instincts and choose one that feels right, then spend a few minutes connecting with it mindfully.
                </p>
              </div>
              
              {/* Guidance */}
              <div className="bg-sage/10 rounded-lg p-4 mb-6">
                <h5 className="font-medium text-forest mb-2">Connection Guidelines:</h5>
                <ul className="text-sm text-leaf/70 space-y-1">
                  <li>• Spend 2-3 minutes quietly observing your chosen plant</li>
                  <li>• Notice its colors, textures, patterns, and presence</li>
                  <li>• Include the plant's name/type in your reflection if you know it</li>
                  <li>• Write about what you experienced and felt</li>
                </ul>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label className="block text-sm font-medium text-leaf mb-2">
                    Your Plant Connection Reflection
                  </Label>
                  <Textarea 
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    className="resize-none focus:ring-forest/20 border-sage/20" 
                    rows={5} 
                    placeholder="What plant did you connect with? How did it make you feel? What did you notice about its colors, textures, or energy? Describe your experience..."
                    required
                  />
                  {!reflection.trim() && (
                    <p className="text-xs text-leaf/60 mt-1">
                      Share your mindful connection experience with this plant.
                    </p>
                  )}
                </div>
                
                <Button 
                  onClick={handleSaveGreeting}
                  disabled={!canCompleteDay}
                  className="w-full bg-forest text-white hover:bg-forest/90 disabled:opacity-50"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Save Plant Connection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Completion Status */}
        {hasCompletedToday && (
          <Card className="bg-gradient-to-r from-sage/20 to-earth/20 border-sage/30">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Heart className="w-5 h-5 text-forest" />
                <span className="font-medium text-forest">
                  Plant connection complete for Day {progress.currentDay}
                </span>
              </div>
              <p className="text-sm text-leaf/70 mb-3">
                Beautiful work! You've made {currentDayGreetings.length} plant connection{currentDayGreetings.length > 1 ? 's' : ''} today.
              </p>
              <Button 
                onClick={() => setLocation("/challenge")}
                variant="outline"
                className="border-forest text-forest hover:bg-forest hover:text-white"
              >
                Continue Your Journey
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}