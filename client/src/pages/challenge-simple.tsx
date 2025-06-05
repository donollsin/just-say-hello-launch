import { Link, useLocation } from "wouter";
import { Plus, Camera, Settings, Share2, Heart } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { ProgressRing } from "@/components/progress-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LocalStorage } from "@/lib/storage";
import pathImagePath from "@assets/Don_Path.jpeg";

export default function Challenge() {
  const [, setLocation] = useLocation();
  const { state, advanceToNextDay, setCurrentDay } = useLocalStorage();
  const progress = state.progress || { currentDay: 1, plantsGreeted: 0, totalPlants: 1 };
  const greetings = state.greetings || [];

  const handleShare = async () => {
    const shareData = {
      title: 'EarthSong Movement - Plant Connection Journey',
      text: `I just completed a 3-day sacred plant connection journey! 🌱 I connected with ${greetings.length} plants and created meaningful reflections. Join me in awakening a reciprocal relationship with the plant world.`,
      url: window.location.origin
    };

    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback to copying to clipboard
        await navigator.clipboard.writeText(
          `${shareData.text}\n\nExperience your own plant connection journey at: ${shareData.url}`
        );
        
        // Show feedback - you could add a toast notification here
        alert('Journey details copied to clipboard! Share with friends and family.');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      // Fallback - copy to clipboard
      try {
        await navigator.clipboard.writeText(
          `${shareData.text}\n\nExperience your own plant connection journey at: ${shareData.url}`
        );
        alert('Journey details copied to clipboard! Share with friends and family.');
      } catch (clipboardError) {
        console.error('Clipboard error:', clipboardError);
        alert('Please share manually: I completed a 3-day plant connection journey with EarthSong Movement!');
      }
    }
  };

  // Check if current day has been completed
  const currentDayGreetings = greetings.filter(g => g.day === progress.currentDay);
  const hasCompletedCurrentDay = currentDayGreetings.some(g => g.photoPath && g.reflection);
  
  // Calculate overall progress across all 3 days
  const totalDaysCompleted = [1, 2, 3].filter(day => 
    greetings.some(g => g.day === day && g.photoPath && g.reflection)
  ).length;
  const progressPercentage = Math.round((totalDaysCompleted / 3) * 100);
  
  // Debug logging
  console.log('Challenge page debug:', {
    currentDay: progress.currentDay,
    totalDaysCompleted,
    isCompleted: progress.isCompleted,
    shouldShowCompletion: (progress.currentDay > 3 || totalDaysCompleted === 3) && progress.isCompleted
  });

  // Show completion state if all 3 days are done OR marked as completed
  if ((progress.currentDay > 3 || totalDaysCompleted === 3) && progress.isCompleted) {
    return (
      <div className="min-h-screen bg-natural">
        <NavigationHeader />
        
        {/* Completion Hero */}
        <section className="px-4 pt-8 pb-6">
          <div className="max-w-md mx-auto text-center">
            <div className="relative mb-6 rounded-3xl overflow-hidden shadow-lg">
              <img 
                src={pathImagePath}
                alt="Peaceful forest path through nature" 
                className="w-full h-48 object-cover object-bottom"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/30 to-transparent"></div>
              <div className="absolute bottom-2 left-4 right-4">
                <h2 className="text-white font-nature text-2xl font-bold mb-2 text-center">Journey Complete!</h2>
              </div>
            </div>
            
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-forest mb-2">Sacred Connection Achieved</h3>
              <p className="text-leaf/70 text-sm leading-relaxed">
                You have successfully created a meaningful connection with the plant world. 
                Your photo and reflection are now part of your personal gallery.
              </p>
            </div>
            
            <div className="space-y-3">
              <Link href="/gallery">
                <Button className="w-full bg-sage text-white hover:bg-sage/90">
                  View Your Gallery
                </Button>
              </Link>
              
              <Button 
                onClick={handleShare}
                className="w-full bg-earth text-white hover:bg-earth/90 flex items-center justify-center space-x-2"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Your Journey</span>
              </Button>
              
              <Link href="/donate">
                <Button className="w-full bg-forest text-white hover:bg-forest/90">
                  Support Our Mission
                </Button>
              </Link>
              
              <Button 
                onClick={() => {
                  LocalStorage.resetChallenge();
                  window.location.reload();
                }}
                variant="outline" 
                className="w-full border-sage text-sage hover:bg-sage/10"
              >
                Start New Journey
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      {/* Welcome Hero */}
      <section className="px-4 pt-8 pb-6">
        <div className="max-w-md mx-auto text-center">
          <div className="relative mb-6 rounded-3xl overflow-hidden shadow-lg">
            <img 
              src={pathImagePath}
              alt="Peaceful forest path through nature" 
              className="w-full h-48 object-cover object-bottom"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest/30 to-transparent"></div>
            <div className="absolute bottom-2 left-4 right-4">
              <h2 className="text-white font-nature text-2xl font-bold mb-2 text-center">Your Journey Continues</h2>
            </div>
          </div>
        </div>
      </section>

      {/* Day Navigation */}
      <section className="px-4 pb-4">
        <div className="max-w-md mx-auto">
          <div className="flex justify-center space-x-2 mb-4">
            {[1, 2, 3].map(day => {
              const dayGreetings = greetings.filter(g => g.day === day);
              const hasGreetings = dayGreetings.length > 0;
              const isCurrent = day === progress.currentDay;
              const isAccessible = day <= progress.currentDay;
              
              return (
                <Button
                  key={day}
                  variant={isCurrent ? "default" : "outline"}
                  size="sm"
                  className={`w-12 h-12 rounded-full ${
                    isCurrent 
                      ? "bg-forest text-white" 
                      : hasGreetings
                      ? "bg-sage/20 text-sage border-sage/40"
                      : isAccessible
                      ? "border-leaf/40 text-leaf/60"
                      : "border-leaf/20 text-leaf/30 cursor-not-allowed"
                  }`}
                  onClick={() => isAccessible ? setCurrentDay(day) : undefined}
                  disabled={!isAccessible}
                >
                  {day}
                </Button>
              );
            })}
          </div>
          <p className="text-xs text-center text-leaf/60 mb-2">
            Return to any day to add more reflections
          </p>
        </div>
      </section>

      {/* Progress Overview */}
      <section className="px-4 pb-6">
        <div className="max-w-md mx-auto">
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-6">
              <h2 className="text-xl font-nature font-semibold text-forest mb-6 text-center">
                Plant Connection Experience
              </h2>
              
              <div className="flex items-center justify-center mb-6">
                <ProgressRing percentage={progressPercentage} size={128} />
              </div>
              
              <div className="text-center">
                {totalDaysCompleted === 0 ? (
                  <Link href="/daily-greeting">
                    <Button className="w-full bg-forest text-white hover:bg-forest/90">
                      Begin Plant Connection
                    </Button>
                  </Link>
                ) : progress.currentDay <= 3 ? (
                  <div className="space-y-3">
                    <h3 className="font-medium text-forest mb-2">Day {progress.currentDay} of 3</h3>
                    <p className="text-sm text-leaf/70 mb-4">
                      {hasCompletedCurrentDay 
                        ? progress.currentDay < 3 
                          ? `Day ${progress.currentDay} complete! Ready for Day ${progress.currentDay + 1}`
                          : "All days complete! View your journey."
                        : `Ready for Day ${progress.currentDay} plant connection.`
                      }
                    </p>
                    
                    {hasCompletedCurrentDay && progress.currentDay < 3 ? (
                      // Show next day button if current day is complete
                      <Button 
                        onClick={() => {
                          advanceToNextDay();
                          setLocation("/daily-greeting");
                        }}
                        className="w-full bg-forest text-white hover:bg-forest/90"
                      >
                        Start Day {progress.currentDay + 1} →
                      </Button>
                    ) : (
                      // Show current day button if not complete
                      <Link href="/daily-greeting">
                        <Button className="w-full bg-sage text-white hover:bg-sage/90">
                          {hasCompletedCurrentDay ? 'Add More Connections' : `Begin Day ${progress.currentDay}`}
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-forest font-medium">
                      Plant Connection Complete!
                    </p>
                    <p className="text-xs text-leaf/60 leading-relaxed">
                      You've created a beautiful sacred connection. Your photo and reflection capture this special moment.
                    </p>
                    <Link href="/gallery">
                      <Button className="w-full bg-sage text-white hover:bg-sage/90">
                        View Your Connection
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Daily Insight */}
      <section className="px-4 pb-6">
        <div className="max-w-md mx-auto">
          <Card className="bg-gradient-to-br from-sage/10 to-earth/10 border-sage/20">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-forest/10 rounded-full flex items-center justify-center">
                  <div className="text-forest text-lg">💡</div>
                </div>
                <div>
                  <h3 className="font-nature text-lg font-semibold text-forest">Helpful Tip</h3>
                </div>
              </div>
              
              <p className="text-leaf leading-relaxed mb-4">
                <strong>Pause. Become present.</strong><br/>
                Reach out with your heart.<br/>
                Notice where the plant lives, and the beings it shares its space with.<br/>
                Feel into the connection.<br/>
                Then, inwardly or aloud, just say hello.
              </p>
              

            </CardContent>
          </Card>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="px-4 pb-6">
        <div className="max-w-md mx-auto">
          <div className="grid grid-cols-2 gap-4">
            <Link href="/gallery">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <Heart className="w-6 h-6 text-sage mx-auto mb-2" />
                  <p className="text-sm font-medium text-forest">View Gallery</p>
                  <p className="text-xs text-leaf/60">{greetings.length} memories</p>
                </CardContent>
              </Card>
            </Link>
            
            <Link href="/settings">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <Settings className="w-6 h-6 text-sage mx-auto mb-2" />
                  <p className="text-sm font-medium text-forest">Settings</p>
                  <p className="text-xs text-leaf/60">Customize</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <Link href="/daily-greeting">
          <Button 
            size="lg"
            className="w-14 h-14 bg-forest text-white rounded-full shadow-lg hover:bg-forest/90 transition-all duration-300 hover:scale-105 animate-float"
          >
            <Camera className="w-6 h-6" />
          </Button>
        </Link>
      </div>
    </div>
  );
}