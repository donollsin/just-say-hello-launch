import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Bell, Volume2, Share2, UserPlus, RotateCcw, Info } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { state, updateProgress, resetChallenge } = useLocalStorage();
  const { toast } = useToast();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleToggleReminders = (enabled: boolean) => {
    updateProgress({ remindersEnabled: enabled });
    toast({
      title: enabled ? "Reminders enabled" : "Reminders disabled",
      description: enabled 
        ? "You'll receive gentle daily reminders at 9:00 AM"
        : "You won't receive any reminder notifications",
    });
  };

  const handleToggleSounds = (enabled: boolean) => {
    updateProgress({ soundsEnabled: enabled });
    toast({
      title: enabled ? "Sounds enabled" : "Sounds disabled",
      description: enabled 
        ? "You'll hear gentle nature sounds during interactions"
        : "All sounds are now muted",
    });
  };

  const handleShare = () => {
    const shareText = `I'm on a peaceful 3-day healing walk, connecting with plants through mindful greetings! 🌱 Join me in this transformative plant connection journey.`;
    
    if (navigator.share) {
      navigator.share({
        title: "EarthSong Movement - 3-Day Plant Connection",
        text: shareText,
        url: window.location.origin,
      });
    } else {
      navigator.clipboard.writeText(`${shareText} ${window.location.origin}`);
      toast({
        title: "Copied to clipboard",
        description: "Share link copied! Paste it anywhere to invite friends.",
      });
    }
  };

  const resetJourney = async () => {
    try {
      // Reset database storage via API
      const response = await fetch('/api/reset', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Reset API failed: ${response.status}`);
      }
      
      // Clear relevant local storage keys
      localStorage.removeItem('currentDay');
      localStorage.removeItem('plantEntries');
      localStorage.removeItem('sessionComplete');
      localStorage.removeItem('photoTaken');
      localStorage.removeItem('plantGreetingApp'); // Our main app storage key
      
      // Clear any sessionStorage as well
      sessionStorage.clear();
      
      // Reset the hook's state to Day 1
      resetChallenge();
      
      // Show confirmation message
      toast({
        title: "Your journey has been reset",
        description: "Welcome back to Day 1.",
        duration: 4000,
      });
      
      // Redirect to welcome screen
      setTimeout(() => {
        window.location.href = '/welcome';
      }, 1000);
      
    } catch (error) {
      console.error('Reset failed:', error);
      toast({
        title: "Reset failed",
        description: "Something went wrong. Please refresh the page or try again.",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    if (showResetConfirm) {
      resetJourney();
      setShowResetConfirm(false);
    } else {
      setShowResetConfirm(true);
    }
  };

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      <div className="max-w-md mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/challenge")}
            className="text-leaf hover:bg-sage/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="font-nature text-xl font-bold text-forest">Settings</h1>
          <div className="w-16"></div> {/* Spacer for centering */}
        </div>

        <div className="space-y-6">
          {/* Notification Settings */}
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest">Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-leaf font-medium">Daily Reminders</Label>
                  <p className="text-sm text-leaf/60">
                    Gentle notifications at 9:00 AM
                  </p>
                </div>
                <Switch
                  checked={state.progress.remindersEnabled}
                  onCheckedChange={handleToggleReminders}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-leaf font-medium">Sound Effects</Label>
                  <p className="text-sm text-leaf/60">
                    Gentle nature sounds during interactions
                  </p>
                </div>
                <Switch
                  checked={state.progress.soundsEnabled}
                  onCheckedChange={handleToggleSounds}
                />
              </div>
            </CardContent>
          </Card>

          {/* Sharing */}
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest">Share Your Journey</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-leaf/70 text-sm mb-4 leading-relaxed">
                Inspire others to connect with nature by sharing your mindful plant greeting experience.
              </p>
              
              <div className="flex space-x-3">
                <Button 
                  onClick={handleShare}
                  className="flex-1 bg-sage/20 text-forest hover:bg-sage/30 border-0"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Progress
                </Button>
                <Button 
                  onClick={handleShare}
                  className="flex-1 bg-earth/20 text-leaf hover:bg-earth/30 border-0"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Invite Friends
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Journey Info */}
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest">Journey Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-sage/10 rounded-lg p-3">
                  <div className="text-2xl font-bold text-forest">{state.progress.plantsGreeted}</div>
                  <div className="text-xs text-leaf/60">Plants Greeted</div>
                </div>
                <div className="bg-sage/10 rounded-lg p-3">
                  <div className="text-2xl font-bold text-forest">{state.progress.currentDay}</div>
                  <div className="text-xs text-leaf/60">Current Day</div>
                </div>
              </div>
              
              <div className="bg-earth/10 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Info className="w-5 h-5 text-earth flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-leaf mb-1">About This Challenge</h4>
                    <p className="text-sm text-leaf/70 leading-relaxed">
                      This 3-day healing walk encourages you to slow down and connect 
                      with the natural world around you, one plant at a time.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reset Healing Walk */}
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest">Reset Healing Walk</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-leaf/70 text-sm mb-4">
                Start fresh with a new 3-day healing walk. This will completely clear all your progress, photos, and reflections from your device.
              </p>
              
              <Button
                variant={showResetConfirm ? "destructive" : "outline"}
                onClick={handleReset}
                className={showResetConfirm ? "" : "border-sage/30 text-leaf/70"}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                {showResetConfirm ? "Confirm Reset" : "Reset Healing Walk"}
              </Button>
              
              {showResetConfirm && (
                <Button
                  variant="ghost"
                  onClick={() => setShowResetConfirm(false)}
                  className="ml-2 text-leaf/60"
                >
                  Cancel
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
