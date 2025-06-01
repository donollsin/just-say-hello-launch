import { Link } from "wouter";
import { Plus, Camera, Settings, Share2, Heart, RotateCcw } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { ProgressRing } from "@/components/progress-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import pathImagePath from "@assets/Don_Path.jpeg";

export default function Challenge() {
  const { state, resetChallenge } = useLocalStorage();
  
  if (!state?.progress || !state?.greetings) {
    return <div className="min-h-screen bg-natural flex items-center justify-center">
      <p>Loading...</p>
    </div>;
  }

  const { progress, greetings } = state;
  const progressPercentage = Math.max(0, Math.min(100, (progress.plantsGreeted / progress.totalPlants) * 100));

  const getDayProgress = (day: number) => {
    const dayGreetings = greetings.filter(g => g && g.day === day);
    return {
      completed: dayGreetings.length,
      total: 5,
    };
  };

  const todaysProgress = getDayProgress(progress.currentDay);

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

      {/* Progress Overview */}
      <section className="px-4 pb-6">
        <div className="max-w-md mx-auto">
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-nature text-lg font-semibold text-forest">Your Progress</h3>
                <span className="text-sm text-leaf/60">Day {progress.currentDay} of 5</span>
              </div>
              
              <div className="flex items-center justify-center mb-6">
                <ProgressRing percentage={progressPercentage} size={128} />
              </div>
              
              <div className="grid grid-cols-5 gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((day) => {
                  const dayProg = getDayProgress(day);
                  const isActive = day === progress.currentDay;
                  const isCompleted = day < progress.currentDay || dayProg.completed === 5;
                  
                  return (
                    <div key={day} className="flex flex-col items-center space-y-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                        isActive 
                          ? "bg-forest text-white" 
                          : isCompleted
                          ? "bg-sage text-white"
                          : "bg-sage/30 text-leaf/60"
                      }`}>
                        {day}
                      </div>
                      <div className={`text-xs font-medium ${
                        isActive ? "text-forest" : "text-leaf/60"
                      }`}>
                        Day {day}
                      </div>
                      <div className="flex space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-1.5 h-1.5 rounded-full ${
                              i < dayProg.completed ? "bg-forest" : "bg-sage/30"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="text-center">
                <p className="text-sm text-leaf/60 mb-4">
                  {todaysProgress.completed} of {todaysProgress.total} plants greeted today
                </p>
                {todaysProgress.completed < todaysProgress.total ? (
                  <Link href="/daily-greeting">
                    <Button className="w-full bg-forest text-white hover:bg-forest/90">
                      Continue Day {progress.currentDay}
                    </Button>
                  </Link>
                ) : progress.currentDay < 5 ? (
                  <div className="space-y-2">
                    <p className="text-sm text-forest font-medium">
                      Day {progress.currentDay} complete! 🌱
                    </p>
                    <Button 
                      className="w-full bg-sage text-white hover:bg-sage/90"
                      onClick={() => {
                        // This would be handled by the app state
                        window.location.reload();
                      }}
                    >
                      Start Day {progress.currentDay + 1}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-forest font-medium">
                      Challenge Complete! 🎉
                    </p>
                    <div className="flex space-x-2">
                      <Link href="/donate" className="flex-1">
                        <Button className="w-full bg-forest text-white hover:bg-forest/90">
                          <Heart className="w-4 h-4 mr-2" />
                          Support Our Mission
                        </Button>
                      </Link>
                      <Button className="flex-1 bg-earth text-white hover:bg-earth/90">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Photo Gallery Preview */}
      <section className="px-4 pb-6">
        <div className="max-w-md mx-auto">
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-nature text-lg font-semibold text-forest">Your Garden</h3>
                <span className="text-sm text-leaf/60">{greetings.length} photos</span>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {greetings.slice(-2).map((greeting) => (
                  <div key={greeting.id} className="relative aspect-square rounded-lg overflow-hidden shadow-sm">
                    {greeting.photoBlob ? (
                      <img
                        src={URL.createObjectURL(greeting.photoBlob)}
                        alt={`Plant greeting from day ${greeting.day}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-sage/10 flex items-center justify-center">
                        <Camera className="w-6 h-6 text-sage/50" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-1 left-1 text-white text-xs">
                        Day {greeting.day}
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="aspect-square rounded-lg border-2 border-dashed border-sage/30 flex items-center justify-center">
                  <Plus className="text-sage/50 text-xl" />
                </div>
              </div>
              
              <Link href="/gallery">
                <Button variant="ghost" className="w-full mt-4 text-forest hover:bg-sage/10">
                  View All Photos
                </Button>
              </Link>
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
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-leaf/60">Tip {progress.currentDay} of 5</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Settings Preview */}
      <section className="px-4 pb-8">
        <div className="max-w-md mx-auto">
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-nature text-lg font-semibold text-forest">Settings & Sharing</h3>
                  <p className="text-sm text-leaf/60">Customize your experience</p>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-sage/30"
                    onClick={() => {
                      if (window.confirm("Reset your progress? This will delete all photos and start over.")) {
                        // Force clear all storage
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  <Link href="/settings">
                    <Button variant="outline" size="sm" className="border-sage/30">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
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
