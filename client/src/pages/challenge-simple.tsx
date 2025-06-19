import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Plus, Camera, Settings, Share2, Heart } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { ProgressRing } from "@/components/progress-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LocalStorage } from "@/lib/storage";
import pathImagePath from "@assets/Don_Path.jpeg";

export default function Challenge() {
  const [, setLocation] = useLocation();
  const [showOakStoryModal, setShowOakStoryModal] = useState(false);
  const { state, advanceToNextDay, setCurrentDay } = useLocalStorage();
  const progress = state.progress || { currentDay: 1, plantsGreeted: 0, totalPlants: 1 };
  const greetings = state.greetings || [];

  const handleShare = async () => {
    const shareText = `I just completed a 3-day sacred plant connection journey with EarthSong Movement! 🌱 I connected with ${totalDaysCompleted} plants and created meaningful reflections. Join me in awakening a reciprocal relationship with the plant world.\n\nExperience your own plant connection journey at: ${window.location.origin}`;
    
    try {
      // Try native sharing first (mobile devices)
      if (navigator.share) {
        await navigator.share({
          title: 'EarthSong Movement - Plant Connection Journey',
          text: shareText,
          url: window.location.origin
        });
        return;
      }
    } catch (error) {
      console.log('Native sharing not available or cancelled');
    }

    // Fallback: Create shareable text and show modal
    const shareModal = document.createElement('div');
    shareModal.style.cssText = `
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; 
      background: rgba(0,0,0,0.5); z-index: 1000; display: flex; 
      align-items: center; justify-content: center; padding: 20px;
    `;
    
    shareModal.innerHTML = `
      <div style="background: white; padding: 20px; border-radius: 12px; max-width: 400px; text-align: center;">
        <h3 style="margin: 0 0 15px 0; color: #2d5016;">Share Your Journey</h3>
        <textarea readonly style="width: 100%; height: 120px; padding: 10px; border: 1px solid #ccc; border-radius: 6px; font-size: 14px; resize: none;">${shareText}</textarea>
        <div style="margin-top: 15px;">
          <button onclick="navigator.clipboard.writeText('${shareText.replace(/'/g, "\\'")}').then(() => alert('Copied to clipboard!')).catch(() => alert('Please copy the text manually'))" style="background: #2d5016; color: white; border: none; padding: 8px 16px; border-radius: 6px; margin-right: 10px; cursor: pointer;">Copy Text</button>
          <button onclick="this.closest('div').parentElement.remove()" style="background: #6b7280; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Close</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(shareModal);
    shareModal.onclick = (e) => {
      if (e.target === shareModal) shareModal.remove();
    };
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
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <NavigationHeader />
        
        {/* Bright Forest Celebration */}
        <section className="px-4 pt-8 pb-6">
          <div className="max-w-md mx-auto text-center">
            {/* Vibrant celebration header with forest image */}
            <div className="relative mb-8 rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={pathImagePath}
                alt="Peaceful forest path through nature" 
                className="w-full h-56 object-cover object-bottom"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-800/40 via-transparent to-emerald-300/20"></div>
              

              
              <div className="absolute bottom-4 left-4 right-4">
                <div className="text-center">
                  <h2 className="text-white font-nature text-3xl font-bold mb-2 drop-shadow-lg">Journey Complete!</h2>
                </div>
              </div>
            </div>
            
            {/* Celebration content */}
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 mb-8 shadow-lg border border-emerald-200">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <Heart className="w-6 h-6 text-rose-500" />
                <span className="text-2xl font-bold text-emerald-800">{totalDaysCompleted}</span>
                <span className="text-emerald-700 font-medium">Plant Connections</span>
              </div>
              <p className="text-emerald-800 text-sm leading-relaxed">
                You have awakened a sacred relationship with the plant world through mindful photography and heartfelt reflection. 
                Your journey creates ripples of connection that extend beyond yourself.
              </p>
            </div>
            
            {/* Action buttons */}
            <div className="space-y-8">
              <Link href="/gallery">
                <Button className="w-full bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-700 hover:to-orange-800 text-white shadow-lg font-semibold py-3 text-lg">
                  View Your Garden Gallery
                </Button>
              </Link>
              
              <Button 
                onClick={handleShare}
                className="gap-2 whitespace-nowrap rounded-md ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 px-4 w-full bg-gradient-to-r from-lime-500 to-green-600 hover:from-lime-600 hover:to-green-700 text-white shadow-lg font-semibold py-3 text-lg flex items-center justify-center space-x-2 pt-[12px] pb-[12px] mt-[17px] mb-[17px]"
              >
                <Share2 className="w-5 h-5" />
                <span>Share Your Journey</span>
              </Button>
              
              <Link href="/donate">
                <Button className="w-full bg-gradient-to-r from-green-800 to-emerald-900 hover:from-green-900 hover:to-emerald-950 text-white shadow-lg font-semibold py-3 text-lg mt-[20px] mb-[20px]">
                  Support Our Mission
                </Button>
              </Link>
              
              <Button 
                onClick={() => {
                  LocalStorage.resetChallenge();
                  window.location.reload();
                }}
                className="w-full bg-gradient-to-r from-amber-900 to-yellow-900 hover:from-amber-950 hover:to-yellow-950 text-white shadow-lg font-medium py-3 pt-[12px] pb-[12px] mt-[5px] mb-[5px]"
              >
                Begin New Journey
              </Button>
            </div>
            
            {/* Floating elements for forest atmosphere */}
            <div className="fixed top-32 right-8 animate-float-delayed">
              <div className="text-xl opacity-50">🌿</div>
            </div>
            <div className="fixed bottom-32 left-8 animate-float-slow">
              <div className="text-lg opacity-40">🌱</div>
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
              
              <div className="mb-6 text-left">
                <h3 className="font-medium text-forest mb-4 text-center">Begin your day by saying hello.</h3>
                <div className="text-sm text-leaf/80 leading-relaxed space-y-3">
                  <p>
                    Each morning, I start by making my coffee. Then I walk slowly through the house, saying hello to the plants that live with us. I look out the window and say hello to the trees nearby. I don't always speak out loud—but I pause, feel, and make sure my heart is in it. Then I sit down with my coffee. And that's when I thank the mother coffee trees in Ethiopia. I've never been there, but I know the connection is real. Spirit moves across distance. A sincere thank you, even from far away, carries meaning.
                  </p>
                  <p>
                    This quiet ritual helps me begin the day in relationship—with the plants, with the trees, and with something greater. This is how the EarthSong "Just Say Hello" Movement begins: One heartfelt hello at a time.
                  </p>
                </div>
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
                      (<Button 
                        onClick={() => {
                          advanceToNextDay();
                          setLocation("/daily-greeting");
                        }}
                        className="w-full bg-forest text-white hover:bg-forest/90"
                      >Start Day {progress.currentDay + 1}→
                                              </Button>)
                    ) : (
                      // Show current day button if not complete
                      (<Link href="/daily-greeting">
                        <Button className="w-full bg-sage text-white hover:bg-sage/90">
                          {hasCompletedCurrentDay ? 'Add More Connections' : `Begin Day ${progress.currentDay}`}
                        </Button>
                      </Link>)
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
      {/* Daily Story */}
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
                    <strong>Attuning with a dear friend (almost 40 years later)</strong>
                  </p>
                  <p className="mb-3">Recently I was having coffee with Stan outside of our local coffee shop. We were attuning to the plum tree growing in the concrete patio. It was a deeply nourishing and satisfying experience to share our reflections with each other. Try it with a friend sometime. Also tune into plants that grow in your favourite hangouts like a coffee shop. If you have not read the Deva story yet, click on the link below. Remember too, that coffee is a plant, so say "hello" to the coffee tree that provided its beans and say "thank you". I do this every morning with my 1st cup of coffee. Yes, you can attune and communicate from a distance.</p>
                  
                  <p className="mb-3">
                    <button 
                      onClick={() => setShowOakStoryModal(true)}
                      className="underline text-[#12733f] hover:text-[#12733f]/80 text-left"
                    >
                      Meeting a Deva story →
                    </button>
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
      {/* Oak Tree Deva Story Modal */}
      {showOakStoryModal && (
        <Dialog open={showOakStoryModal} onOpenChange={setShowOakStoryModal}>
          <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-forest font-nature">The Night the Oak Deva Said Goodbye</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm text-leaf leading-relaxed">
              <p>
                It was a snowy night in 1969. My friend Stan and I had just left a powerful healing class, still resonating with the energy of his deer antler dance and Devil's Club salve. Rather than go home, I felt called to visit my oak tree in Beacon Hill Park—a tree I had been attuning to for years. It was the first plant I ever truly listened to.
              </p>
              <p>
                As we walked through the park, snow falling softly through the oaks, we crested a small hill—and there she was. Fallen. My heart leapt into my throat. The great tree lay on the ground, broken.
              </p>
              <p>
                Then I saw it: a soft blue glow at the base where the trunk had snapped. Hovering in the light was a luminous female presence—the Oak Deva. She looked at me, smiled, and spoke:
              </p>
              <p className="italic pl-4 border-l-2 border-sage/30">
                "I called you here to say goodbye. I could not leave without saying goodbye. Thank you for your love and friendship. I am now finished here and ready to move on. Goodbye."
              </p>
              <p>
                I stood in silence, held in wonder and grief. And then she was gone.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}