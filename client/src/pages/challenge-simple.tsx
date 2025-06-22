import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Plus, Camera, Settings, Share2, Heart } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { ProgressRing } from "@/components/progress-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LocalStorage } from "@/lib/storage";
import pathImagePath from "@assets/Don_Path.jpeg";

export default function Challenge() {
  const [, setLocation] = useLocation();
  const [showOakStoryModal, setShowOakStoryModal] = useState(false);
  const { state, advanceToNextDay, setCurrentDay } = useLocalStorage();
  const progress = state.progress || { currentDay: 1, plantsGreeted: 0, totalPlants: 1 };
  const greetings = state.greetings || [];

  // New logic to determine story day
  const lastGreetingDay = greetings[greetings.length - 1]?.day;
  const activeDay = progress.currentDay || lastGreetingDay || 1;

  // Check if current day has been completed
  const currentDayGreetings = greetings.filter(g => g.day === progress.currentDay);
  const hasCompletedCurrentDay = currentDayGreetings.some(g => g.photoPath && g.reflection);

  // Calculate progress
  const totalDaysCompleted = [1, 2, 3].filter(day => 
    greetings.some(g => g.day === day && g.photoPath && g.reflection)
  ).length;

  const progressPercentage = Math.round((totalDaysCompleted / 3) * 100);

  const StorySection = () => {
    return (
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

              {activeDay === 1 && (
                <div className="text-leaf leading-relaxed mb-4">
                  <p className="mb-3">
                    <strong>Morning "Just Say Hello" Ritual</strong>
                  </p>
                  <p className="mb-3">
                    Each morning, I start by making my coffee. Then I walk slowly through the house, saying hello to the plants that live with us. I look out the window and say hello to the trees nearby. I don't always speak out loud—but I pause, feel, and make sure my heart is in it. Then I sit down with my coffee. And that's when I thank the mother coffee trees in Ethiopia. I've never been there, but I know the connection is real. Spirit moves across distance. A sincere thank you, even from far away, carries meaning. This quiet ritual helps me begin the day in relationship—with the plants, with the trees, and with something greater. This is how the EarthSong "Just Say Hello" Movement begins: One heartfelt hello at a time.
                  </p>
                </div>
              )}

              {activeDay === 2 && (
                <div className="text-leaf leading-relaxed mb-4">
                  <p className="mb-3">
                    <strong>Attuning with a dear friend (almost 40 years later)</strong>
                  </p>
                  <p className="mb-3">
                    Recently I was having coffee with Stan outside of our local coffee shop. We were attuning to the plum tree growing in the concrete patio. It was a deeply nourishing and satisfying experience to share our reflections with each other. Try it with a friend sometime. Also tune into plants that grow in your favourite hangouts like a coffee shop.
                  </p>
                  <p className="mb-3">
                    Remember too, that coffee is a plant, so say "hello" to the coffee tree that provided its beans and say "thank you". I do this every morning with my 1st cup of coffee. Yes, you can attune and communicate from a distance.
                  </p>
                </div>
              )}

              {activeDay === 3 && (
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
    );
  };

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />
      {/* Other sections... */}
      <StorySection />
      {/* Other sections... */}
    </div>
  );
}
