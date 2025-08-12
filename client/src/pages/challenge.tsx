import { Link } from "wouter";
import { Plus, Camera, Settings, Share2, Heart } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { ProgressRing } from "@/components/progress-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LocalStorage } from "@/lib/storage";
import pathImagePath from "@assets/Don_Path.jpeg";
import { useEffect } from "react";

export default function Challenge() {
  const { state, advanceToNextDay, setCurrentDay, syncState } = useLocalStorage();
  
  // Sync state when component mounts to ensure fresh data
  useEffect(() => {
    syncState();
  }, []);
  
  if (!state?.progress || !state?.greetings) {
    return <div className="min-h-screen bg-natural flex items-center justify-center">
      <p>Loading...</p>
    </div>;
  }

  const { progress, greetings } = state;
  const progressPercentage = (progress.currentDay / 3) * 100;

  const getDayProgress = (day: number) => {
    const dayGreetings = greetings.filter(g => g && g.day === day);
    return {
      completed: dayGreetings.length,
      total: 1, // At least one plant per day
    };
  };

  const todaysProgress = getDayProgress(progress.currentDay);

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      {/* Welcome Hero */}
      <section className="px-4 pt-8 pb-6">
        <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto text-center">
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
        <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto">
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

        </div>
      </section>

      {/* Progress Overview */}
      <section className="px-4 pb-6">
        <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto">
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-nature text-lg font-semibold text-forest">Your Progress</h3>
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
                        {[...Array(3)].map((_, i) => (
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

                {todaysProgress.completed < todaysProgress.total ? (
                  <Link href="/daily-greeting">
                    <Button className="w-full bg-forest text-white hover:bg-forest/90">
                      Continue Day {progress.currentDay}
                    </Button>
                  </Link>
                ) : progress.currentDay < 3 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-forest font-medium">
                      Day {progress.currentDay} reflections complete
                    </p>
                    <p className="text-xs text-leaf/60 leading-relaxed">
                      Take time to let today's connections settle. When you're ready, continue your journey.
                    </p>
                    <Button 
                      className="w-full bg-sage text-white hover:bg-sage/90"
                      onClick={() => {
                        advanceToNextDay();
                        // Force state sync to update the daily tips immediately
                        setTimeout(() => {
                          syncState();
                        }, 50);
                      }}
                    >
                      Begin Day {progress.currentDay + 1}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-forest font-medium">
                      Your 3-day journey is complete
                    </p>
                    <p className="text-xs text-leaf/60 leading-relaxed">
                      You've cultivated beautiful connections with the plant world. Your reflections are a gift.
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
        <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto">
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
                  <div className="text-forest text-lg">🌿</div>
                </div>
                <div>
                  <h3 className="font-nature text-lg font-semibold text-forest">Today's Story</h3>
                </div>
              </div>
              
              {progress.currentDay === 1 && (
                <div className="text-leaf leading-relaxed mb-4">
                  <p className="mb-3">
                    <strong>Begin your day by saying hello.</strong>
                  </p>
                  <p className="mb-3">
                    Each morning, I start by making my coffee. Then I walk slowly through the house, saying hello to the plants that live with us. I look out the window and say hello to the trees nearby. I don't always speak out loud—but I pause, feel, and make sure my heart is in it.
                  </p>
                  <p className="mb-3">
                    Then I sit down with my coffee. And that's when I thank the mother coffee trees in Ethiopia.
                  </p>
                  <p className="mb-3">
                    I've never been there, but I know the connection is real. Spirit moves across distance. A sincere thank you, even from far away, carries meaning.
                  </p>
                  <p className="mb-3">
                    This quiet ritual helps me begin the day in relationship—with the plants, with the trees, and with something greater.
                  </p>
                  <p>
                    This is how the EarthSong "Just Say Hello" Movement begins:<br/>
                    One heartfelt hello at a time.
                  </p>
                </div>
              )}

              {progress.currentDay === 2 && (
                <div className="text-leaf leading-relaxed mb-4">
                  <p className="mb-3">
                    <strong>The Language of Leaves</strong>
                  </p>
                  <p className="mb-3">
                    Yesterday, you opened the door. Today, you deepen the conversation. Plants speak in ways we've forgotten—through the rustle of leaves, the way light dances on their surface, the subtle energy that shifts when you truly pay attention.
                  </p>
                  <p className="mb-3">
                    As you approach your plant friend today, notice: How does it feel different from yesterday? What is it trying to tell you? Sometimes the message comes as a feeling, sometimes as a knowing, sometimes as pure presence.
                  </p>
                  <p>
                    Trust what you receive. The plants have been waiting patiently for us to remember this ancient dialogue.
                  </p>
                </div>
              )}

              {progress.currentDay === 3 && (
                <div className="text-leaf leading-relaxed mb-4">
                  <p className="mb-3">
                    <strong>The Circle Completes</strong>
                  </p>
                  <p className="mb-3">
                    On this final day, you carry the wisdom of connection. You've learned to pause, to listen, to speak with the green world. This isn't an ending—it's a beginning.
                  </p>
                  <p className="mb-3">
                    As you greet your plant companions today, do so as family returning to family. Notice how natural it feels now, how right. This is remembering.
                  </p>
                  <p>
                    Take this practice with you. Every plant you pass, every tree that shares your path—they're all waiting for a simple hello.
                  </p>
                </div>
              )}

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
                <Link href="/settings">
                  <Button variant="outline" size="sm" className="border-sage/30">
                    <Settings className="w-4 h-4" />
                  </Button>
                </Link>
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
