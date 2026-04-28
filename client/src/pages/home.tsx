import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OnboardingTutorial, useOnboardingTutorial } from "@/components/onboarding-tutorial";
import { Sprout, Gift, Users, Crown, GraduationCap, Globe } from "lucide-react";
import { getMembershipStatus, enableDemoAccess } from "@/lib/membership";
import { features } from "@/config/features";
import { useAuth } from "@/hooks/useAuth";
import { useLocalStorage } from "@/hooks/use-local-storage";
const logoImagePath = "/earthsong-home-logo-round.png";

const PLANT_EMOJIS = ["🌿", "🌱", "🍃"];

async function fetchRecentPlantConnections(): Promise<
  { id: number; plantName: string | null; locationName: string | null; createdAt: string }[]
> {
  const res = await fetch("/api/map-data");
  if (!res.ok) return [];
  const data = await res.json();
  return (data || []).slice(0, 3).map((g: { id: number; plantName?: string | null; locationName?: string | null; createdAt: string }) => ({
    id: g.id,
    plantName: g.plantName ?? null,
    locationName: g.locationName ?? null,
    createdAt: g.createdAt,
  }));
}

export default function Home() {
  const membershipStatus = getMembershipStatus();
  const { isOpen, closeTutorial, completeTutorial } = useOnboardingTutorial();
  const { isAuthenticated } = useAuth();
  const { state, resetChallenge } = useLocalStorage();

  // Determine next plant based on completed greetings (stored in localStorage)
  const hasPlant1 = state.greetings.some((g) => g.day === 1);
  const hasPlant2 = state.greetings.some((g) => g.day === 2);
  const hasPlant3 = state.greetings.some((g) => g.day === 3);
  const nextPlant = !hasPlant1 ? 1 : !hasPlant2 ? 2 : !hasPlant3 ? 3 : null;

  const { data: recentConnections = [] } = useQuery({
    // Keep a distinct cache key from WorldMap's full marker payload.
    queryKey: ["/api/map-data", "recent-connections"],
    queryFn: fetchRecentPlantConnections,
    staleTime: 60 * 1000,
  });
  const totalConnections = recentConnections.length;

  const handleDemoAccess = () => {
    enableDemoAccess();
    window.location.href = '/community';
  };

  // iPad touch fix - ensure touch events work properly
  const handleTouchStart = (e: React.TouchEvent) => {
    // Prevent zoom on double tap for iOS devices
    e.preventDefault();
  };
  
  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: '#F6E8C9' }}>
      {/* Hero Section */}
      <section className="px-4 pt-8 pb-6">
        <div className="w-full max-w-4xl mx-auto text-center">
          <div className="text-center mb-2">
            <div className="inline-block mb-2">
              <img 
                src={logoImagePath} 
                alt="Earthsong — Say hello initiative" 
                className="w-[15rem] h-[15rem] md:w-[19.2rem] md:h-[19.2rem]"
                style={{
                  filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.15))',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  display: 'block',
                  objectFit: 'contain',
                  padding: 0,
                  margin: 0,
                }}
              />
            </div>
          </div>

          <p className="text-center font-bold text-leaf text-xl md:text-2xl max-w-xl mx-auto mb-6 leading-relaxed">
            Saying hello is where the relationship begins.
          </p>

          <blockquote className="max-w-xl mx-auto mb-6 text-center text-leaf text-lg md:text-xl leading-relaxed italic">
            &quot;This is not about what plants give us. It&apos;s about what changes when we are in relationship with them.&quot;
          </blockquote>
          {nextPlant ? (
            <div className="space-y-3 max-w-4xl mx-auto">
              <Link href={`/plant/${nextPlant}`}>
                <Button 
                  className={`bg-forest hover:bg-forest/90 text-white px-8 py-4 text-lg font-semibold shadow-lg transform hover:scale-105 transition-all duration-200 ${nextPlant === 1 ? "w-[60%] mx-auto" : "w-full"}`}
                  onTouchStart={handleTouchStart}
                >
                  <Sprout className="w-6 h-6 mr-3" />
                  {nextPlant === 1 ? "Enter the experience" : "Say hello to another plant"}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3 max-w-4xl mx-auto">
              <Link href="/world-map?completed=1">
                <Button 
                  className="bg-forest hover:bg-forest/90 text-white px-8 py-4 text-lg font-semibold shadow-lg w-full transform hover:scale-105 transition-all duration-200"
                  onTouchStart={handleTouchStart}
                >
                  <Sprout className="w-6 h-6 mr-3" />
                  You&apos;ve completed all three — View World Map
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full border-sage/30 text-leaf hover:bg-sage/10"
                onTouchStart={handleTouchStart}
                onClick={() => {
                  resetChallenge();
                  window.location.reload();
                }}
              >
                Start new journey
              </Button>
            </div>
          )}

        </div>
      </section>

      {/* Recent hellos summary */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-sage/5 to-earth/5 border-2 border-sage/40 rounded-lg p-4">
            <div className="text-center mb-4 text-xl">
              <p className="font-nature font-bold text-forest mt-1">
                {totalConnections.toLocaleString()} hellos offered
              </p>
            </div>

            <div className="bg-earth/20 rounded-lg p-3">
              <div className="text-xl text-forest/80 space-y-2">
                {recentConnections.length === 0 ? (
                  <p className="text-leaf/70 text-base md:text-lg text-center py-2">No recent plant connections yet. Be the first to share one.</p>
                ) : (
                  recentConnections.map((g, i) => {
                    const label = g.plantName
                      ? g.locationName
                        ? `${g.plantName} — ${g.locationName}`
                        : `${g.plantName}`
                      : g.locationName
                        ? `A plant — ${g.locationName}`
                        : "A hello was shared";
                    return (
                      <div key={g.id} className="flex items-start">
                        <span>{PLANT_EMOJIS[i % PLANT_EMOJIS.length]} {label}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* An Elder's Invitation */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="border-2 border-earth/60 shadow-lg" style={{ backgroundColor: '#F6E8C9' }}>
            <CardContent className="p-6 md:p-8">
              <h3 className="font-nature font-semibold text-forest text-xl md:text-2xl mb-4 text-center">
                An Elder&apos;s Invitation
              </h3>
              <div className="text-xl text-leaf leading-relaxed max-w-2xl mx-auto space-y-4 text-left">
                <p>I&apos;ve spent my life with plants. They&apos;ve given me more than I can repay.</p>
                <p>Help us reach one million hellos by December 31, 2026, my 80th birthday.</p>
              </div>
              <div className="text-center max-w-2xl mx-auto mt-6 space-y-1 text-xl text-leaf">
                <p className="font-nature text-leaf text-xl md:text-2xl">Don Ollsin</p>
                <p className="text-leaf/90">Founder, EarthSong</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Rosemary Gladstar quote */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <div className="max-w-2xl mx-auto text-center text-xl text-leaf leading-relaxed space-y-4">
            <blockquote className="text-left">
              <p>&quot;I&apos;ve known Don for over 40 years. His dedication has always been steady, sincere, and spirit-led. EarthSong is an invitation to remember the sacredness and healing power of the green world.&quot;</p>
            </blockquote>
            <div className="space-y-1">
              <p className="font-nature font-semibold text-leaf text-xl md:text-2xl">Rosemary Gladstar</p>
              <p className="text-leaf/90">Founder, United Plant Savers</p>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Actions */}
      <section className="px-4 pb-8">
        <div className="w-full max-w-4xl mx-auto">
          <div className="space-y-4">
            {/* Secondary Actions - other buttons (community, courses, etc.) */}
            <div className="flex flex-wrap justify-center gap-4">
              {features.community && (
                <Link href="/membership">
                  <Button variant="outline" className="border-leaf text-leaf hover:bg-leaf hover:text-white px-6 py-3 font-semibold w-full bg-white/70">
                    <Users className="w-5 h-5 mr-2" />
                    Enter the Community
                  </Button>
                </Link>
              )}
              {features.community && !membershipStatus.isActive && !membershipStatus.isDemoAccess && (
                <Button 
                  onClick={handleDemoAccess}
                  className="bg-leaf hover:bg-leaf/90 text-white px-6 py-3 font-semibold w-full"
                >
                  <Crown className="w-5 h-5 mr-2" />
                  Try Demo
                </Button>
              )}
              {features.courses && isAuthenticated && (
                <Link href="/courses">
                  <Button className="bg-leaf hover:bg-leaf/90 text-white px-6 py-3 font-semibold w-full">
                    <GraduationCap className="w-5 h-5 mr-2" />
                    My Courses
                  </Button>
                </Link>
              )}
              {features.courses && !isAuthenticated && (
                <Link href="/course-invitation">
                  <Button variant="outline" className="border-forest text-forest hover:bg-forest hover:text-white px-6 py-3 font-semibold w-full bg-white/70">
                    <GraduationCap className="w-5 h-5 mr-2" />
                    Plant Wisdom Courses
                  </Button>
                </Link>
              )}
            </div>

            {/* Demo Access Active State - only when community is enabled */}
            {features.community && membershipStatus.isDemoAccess && (
              <div className="bg-earth/20 border-2 border-earth/60 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 mb-3">
                  <Crown className="w-4 h-4 text-leaf" />
                  <span className="text-lg font-medium text-leaf">Demo Access Active</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/community">
                    <Button size="sm" className="w-full bg-forest hover:bg-forest/90 text-white">
                      View Community
                    </Button>
                  </Link>
                  <Link href="/membership">
                    <Button size="sm" variant="outline" className="w-full border-leaf text-leaf hover:bg-leaf hover:text-white bg-white/70">
                      Community welcome
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Onboarding Tutorial */}
      <OnboardingTutorial
        isOpen={isOpen}
        onClose={closeTutorial}
        onComplete={completeTutorial}
      />
    </div>
  );
}