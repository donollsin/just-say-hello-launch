import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, RotateCcw, Info } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useToast } from "@/hooks/use-toast";
import { NotificationSetup } from "@/components/notification-setup";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { state, resetChallenge } = useLocalStorage();
  const { toast } = useToast();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleReset = () => {
    if (showResetConfirm) {
      resetChallenge();
      setShowResetConfirm(false);
      setLocation("/welcome");
      toast({
        title: "Experience reset",
        description: "Your progress has been cleared. Ready for a fresh start!",
      });
    } else {
      setShowResetConfirm(true);
    }
  };

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 py-6">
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
          {/* Notification Setup */}
          <NotificationSetup />
          
          {/* Challenge Info */}
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest">Challenge Info</CardTitle>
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
                      This 3-day healing walk invites you to greet one plant per day.
                      A single photo or reflection is your doorway. Slowness is the medicine.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reset Challenge */}
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest">Reset Challenge</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-leaf/70 text-sm mb-4">
                Start fresh with a new 3-day plant greeting experience. This will clear all your progress and photos.
              </p>

              <Button
                variant={showResetConfirm ? "destructive" : "outline"}
                onClick={handleReset}
                className={showResetConfirm ? "" : "border-sage/30 text-leaf/70"}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                {showResetConfirm ? "Confirm Reset" : "Reset Challenge"}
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
