import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { OnboardingTutorial, useOnboardingTutorial } from "@/components/onboarding-tutorial";
import { Sprout, Heart, Settings, Gift, Camera, Users, Crown, Leaf, Calendar, HelpCircle, GraduationCap, LogIn, Share2, Globe } from "lucide-react";
import { getMembershipStatus, enableDemoAccess } from "@/lib/membership";
import { features } from "@/config/features";
import { useAuth } from "@/hooks/useAuth";
import { useLocalStorage } from "@/hooks/use-local-storage";
const logoImagePath = "/earthsong-logo.png";

/** Rosemary Gladstar section — in-app preview so users stay on EarthSong */
const UNITED_PLANT_SAVERS_URL = "https://unitedplantsavers.org/";
const SCIENCE_AND_ART_OF_HERBALISM_URL = "https://scienceandartofherbalism.com/";

const PLANT_EMOJIS = ["🌿", "🌱", "🍃"];

async function fetchRecentPlantConnections(): Promise<
  { id: number; plantName: string | null; locationName: string | null; createdAt: string }[]
> {
  const res = await fetch("/api/map-data");
  if (!res.ok) return [];
  const data = await res.json();
  return (data || []).slice(0, 5).map((g: { id: number; plantName?: string | null; locationName?: string | null; createdAt: string }) => ({
    id: g.id,
    plantName: g.plantName ?? null,
    locationName: g.locationName ?? null,
    createdAt: g.createdAt,
  }));
}

export default function Home() {
  const [unitedPlantSaversOpen, setUnitedPlantSaversOpen] = useState(false);
  const [scienceAndArtOpen, setScienceAndArtOpen] = useState(false);
  const membershipStatus = getMembershipStatus();
  const demoMembershipActive = localStorage.getItem('demoMembership') === 'active';
  const { isOpen, startTutorial, closeTutorial, completeTutorial } = useOnboardingTutorial();
  const { user, isAuthenticated, isActiveMember } = useAuth();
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
  const { data: connectionsCountData } = useQuery({
    queryKey: ["/api/plant-connections-count"],
    queryFn: async () => {
      const res = await fetch("/api/plant-connections-count");
      if (!res.ok) return { count: 0 };
      const json = await res.json();
      return { count: Number(json?.count ?? 0) };
    },
    staleTime: 60 * 1000,
  });
  const totalConnections = connectionsCountData?.count ?? 0;

  const handleDemoAccess = () => {
    enableDemoAccess();
    window.location.href = '/community';
  };

  const handleShare = async () => {
    const shareText = `Join me in awakening humanity's conscious relationship with plants! 🌱 The EarthSong Movement connects plant lovers worldwide to honor plants as sentient beings.\n\nExperience plant connection at: ${window.location.origin}`;
    
    try {
      // Try native sharing first (mobile devices)
      if (navigator.share) {
        await navigator.share({
          title: 'EarthSong Movement - Plant Connection',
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
        <h3 style="margin: 0 0 15px 0; color: #2d5016;">Share EarthSong Movement</h3>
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

  // iPad touch fix - ensure touch events work properly
  const handleTouchStart = (e: React.TouchEvent) => {
    // Prevent zoom on double tap for iOS devices
    e.preventDefault();
  };
  
  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: '#F6F1E6' }}>
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="px-4 pt-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <div className="text-center mb-2">
            <div className="inline-block mb-2">
              <img 
                src={logoImagePath} 
                alt="Earthsong — Say hello initiative" 
                className="w-[19.2rem] h-[19.2rem]"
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

          <p className="text-center font-bold text-leaf text-xl md:text-2xl max-w-2xl mx-auto mb-6 leading-relaxed">
            EarthSong begins with remembering that we belong to the living world. All life is relational—woven together through countless quiet exchanges between plants, people, animals, soil, water, and air—the web of life.
          </p>

          <div className="max-w-2xl mx-auto mb-6 space-y-4 text-left">
            <p className="text-leaf text-lg md:text-xl leading-relaxed">
              Plants create the air we breathe, the food we eat, the coffee and tea we drink, and much of the beauty around us.
            </p>
            <p className="text-leaf text-lg md:text-xl leading-relaxed">
              Saying hello is a simple way to begin deepening that relationship.
            </p>
          </div>

      {/* Main CTA - green button */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          {nextPlant ? (
            <div className="space-y-3">
              <Link href={`/plant/${nextPlant}`}>
                <Button 
                  className="bg-forest hover:bg-forest/90 text-white px-8 py-4 text-lg font-semibold shadow-lg w-full transform hover:scale-105 transition-all duration-200"
                  onTouchStart={handleTouchStart}
                >
                  <Sprout className="w-6 h-6 mr-3" />
                  {nextPlant === 1 ? "Say hello to a plant" : "Say hello to another plant"}
                </Button>
              </Link>
              <Link href="/membership">
                <Button
                  variant="outline"
                  className="w-full border-sage/40 text-forest hover:bg-sage/10"
                  onTouchStart={handleTouchStart}
                >
                  <Users className="w-5 h-5 mr-2" />
                  Enter the Community
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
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

      {/* Why a Hello Matters — box below button */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <div className="max-w-2xl mx-auto p-6 rounded-lg border-2 border-forest bg-white/40">
            <h3 className="font-nature font-semibold text-leaf text-xl md:text-2xl mb-4 text-center">
              Why a Hello Matters
            </h3>
            <div className="text-leaf text-lg md:text-xl leading-relaxed space-y-3 text-left">
              <p>When we pause to acknowledge a plant, something subtle begins to change.</p>
              <p>Attention slows.</p>
              <p>Perception deepens.</p>
              <p>What once seemed like background becomes relationship.</p>
              <p className="italic">A simple hello is where remembering begins.</p>
            </div>
          </div>
        </div>
      </section>
        </div>
      </section>

      {/* An Elder's Invitation — combined Don Ollsin invitation */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="border-2 border-earth/60 shadow-lg" style={{ backgroundColor: '#F6F1E6' }}>
            <CardContent className="p-6 md:p-8">
              <h3 className="font-nature font-semibold text-forest text-xl md:text-2xl mb-4 text-center">
                An Elder&apos;s Invitation
              </h3>
              <div className="text-xl text-leaf leading-relaxed max-w-2xl mx-auto space-y-4 text-left [&_strong]:font-bold [&_strong]:text-leaf">
                <p>I&apos;m entering my 80th year.</p>
                <p>Most of my life has been spent as an herbalist, living and working with plants, healing with them, learning from them, and sitting quietly beside them. They have given me far more than I could ever repay.</p>
                <p>So I have a deep dream for this year.</p>
                <p>I would love to see one million hellos offered back to the plant world.</p>
                <p>Through our deliberate acts of love, we can collectively rediscover and reestablish our relationship with plants.</p>
                <p>Join the EarthSong Say Hello Initiative and help us reach one million hellos by the end of the year—December 31st, my 80th birthday.</p>
              </div>
              <div className="text-center max-w-2xl mx-auto mt-6 space-y-1 text-xl text-leaf">
                <p className="font-nature text-leaf text-xl md:text-2xl">Don Ollsin</p>
                <p className="text-leaf/90">Herbalist, Mystic, Environmental Educator, and Founder of EarthSong</p>
                <p className="text-leaf/90">MA, Environmental Education and Communication</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Rosemary Gladstar testimonial — green palette */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="border-2 border-forest/60 shadow-lg" style={{ backgroundColor: '#F6F1E6' }}>
            <CardContent className="p-6 md:p-8">
              <h3 className="font-nature font-semibold text-forest text-xl md:text-2xl mb-4 text-center">
                A Word from Rosemary Gladstar, Internationally Recognized Herbalist
              </h3>
              <blockquote className="text-xl text-leaf leading-relaxed max-w-2xl mx-auto text-left">
                <p>&quot;I&apos;ve known Don for over 40 years, and his dedication to this path has always been steady, sincere, and spirit-led. EarthSong is an invitation to remember the sacredness and healing power of the green world.&quot;</p>
              </blockquote>
              <div className="mt-4 text-xl text-leaf text-center">
                <p className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setScienceAndArtOpen(true)}
                    className="w-max max-w-full font-nature font-semibold text-leaf text-xl md:text-2xl underline decoration-forest/40 underline-offset-2 hover:text-forest/90 hover:decoration-forest/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 rounded-sm text-center"
                  >
                    Rosemary Gladstar
                  </button>
                </p>
                <p className="text-leaf/80 flex flex-wrap justify-center items-baseline gap-x-1 text-center">
                  <span>Founder of</span>
                  <button
                    type="button"
                    onClick={() => setUnitedPlantSaversOpen(true)}
                    className="text-forest font-medium underline decoration-forest/40 underline-offset-2 hover:text-forest/90 hover:decoration-forest/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 rounded-sm"
                  >
                    United Plant Savers.
                  </button>
                </p>
                <p className="mt-2 text-xl text-leaf/80 leading-relaxed text-center max-w-2xl mx-auto px-2">
                  Nonprofit protecting at-risk native medicinal plants and their habitats.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Wood Wide Web - directly below "across the planet" */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-sage/5 to-earth/5 border-2 border-sage/40 rounded-lg p-4">
            <div className="text-center mb-4 text-xl">
              <p className="font-nature font-semibold text-forest text-xl md:text-2xl">
                Our world network is expanding
              </p>
              <p className="font-nature font-bold text-forest mt-1">
                Hellos offered: {totalConnections.toLocaleString()} / 1,000,000
              </p>
            </div>
            
            <div className="bg-earth/20 rounded-lg p-3">
              <div className="text-xl text-forest/80 space-y-1">
                {recentConnections.length === 0 ? (
                  <p className="text-leaf/70 text-base md:text-lg text-center py-2">No recent plant connections yet. Be the first to share one.</p>
                ) : (
                  recentConnections.map((g, i) => {
                    const label = g.plantName
                      ? g.locationName
                        ? `A hello was shared with ${g.plantName} in ${g.locationName}`
                        : `A hello was shared with ${g.plantName}`
                      : g.locationName
                        ? `A hello was shared with a plant in ${g.locationName}`
                        : "A hello was shared";
                    return (
                      <div key={g.id} className="flex items-center justify-between">
                        <span>{PLANT_EMOJIS[i % PLANT_EMOJIS.length]} {label}</span>
                        <span className="text-lg text-leaf/60 shrink-0 ml-2">
                          {formatDistanceToNow(new Date(g.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            <div className="mt-4 text-center">
              <Link href="/world-map">
                <Button variant="outline" className="border-sage/30 text-sage hover:bg-sage hover:text-white">
                  Open the World Map
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* See and connect */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="border-2 border-forest/60 shadow-lg" style={{ backgroundColor: '#F6F1E6' }}>
            <CardContent className="p-6 md:p-8">
              <h3 className="font-nature font-semibold text-forest text-xl md:text-2xl mb-4 text-center">
                EarthSong Community
              </h3>
              <div className="text-xl text-leaf leading-relaxed max-w-2xl mx-auto space-y-4 text-left">
                <p>
                  As people around the world begin saying hello to plants, something beautiful is starting to happen.
                </p>
                <p>
                  We are discovering each other.
                </p>
                <p>
                  The EarthSong Community is a place where these simple acts of connection begin to grow into conversation, collaboration, and shared learning. Here we can reflect on our experiences, notice patterns emerging across different places, and explore ways to deepen our relationship with the living plant world together.
                </p>
                <p>
                  Over time, this is also where people can begin coordinating gatherings, walks, conversations, and local circles of plant connection.
                </p>
                <p>
                  What begins as a single hello can slowly grow into a living network of people rediscovering their relationship with plants—and with each other.
                </p>
                <p>
                  Join the EarthSong Community and be part of the growing conversation.
                </p>
              </div>
              <div className="mt-6 text-center">
                <Link href="/community">
                  <Button variant="outline" className="border-sage/30 text-sage hover:bg-sage hover:text-white">
                    Join the EarthSong Community
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Primary Actions */}
      <section className="px-4 pb-8">
        <div className="w-full max-w-4xl mx-auto">
          <div className="space-y-4">
            {/* Support the Initiative + Spreading the word */}
            {features.supportMission && (
              <Card className="bg-earth/20 border-2 border-earth/60 shadow-lg">
                <CardContent className="p-6 md:p-8 text-center space-y-6">
                  <h3 className="font-nature font-semibold text-forest text-xl md:text-2xl mb-4 text-center">
                    Spread the word
                  </h3>
                  <div className="max-w-2xl mx-auto text-xl text-leaf leading-relaxed space-y-3 text-left">
                    <p>
                      <strong>The EarthSong Say Hello Initiative is a simple idea with a big hope: to awaken a culture of gratitude toward the plant world.</strong>
                    </p>
                    <p>
                      If you feel this is a good thing for the world, you can help it grow. Please share on social media or with your audience by clicking the share button.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center items-center gap-3">
                    <Button
                      onClick={handleShare}
                      variant="outline"
                      className="border-sage/30 text-sage hover:bg-sage hover:text-white px-6 py-3 font-semibold bg-white/70"
                    >
                      <Share2 className="w-5 h-5 mr-2" />
                      Share
                    </Button>
                  </div>

                  <div className="max-w-2xl mx-auto text-left space-y-4">
                    <h4 className="font-nature font-semibold text-forest text-lg text-center">Individuals</h4>
                    <p className="text-leaf text-lg leading-relaxed">
                      Individuals can support the initiative through small monthly or one-time contributions. Your support helps sustain the map, the community, and the spreading of one million hellos.
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
                      <Link href="/donate">
                        <Button variant="outline" className="border-leaf text-leaf hover:bg-leaf hover:text-white px-6 py-3 font-semibold bg-white/70">
                          <Gift className="w-5 h-5 mr-2" />
                          Support the Initiative
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <div className="max-w-2xl mx-auto text-left space-y-3 pt-4 border-t border-earth/40">
                    <h4 className="font-nature font-semibold text-forest text-lg text-center">Sponsors and Partners</h4>
                    <p className="text-leaf text-lg leading-relaxed">
                      EarthSong is growing as a global invitation to reconnect with the living plant world.
                    </p>
                    <p className="text-leaf text-lg leading-relaxed">
                      If you know of companies, organizations, or foundations that care about plants, ecology, or environmental education and may be interested in supporting this work, we would welcome the connection.
                    </p>
                    <p className="text-leaf text-lg leading-relaxed">
                      Sponsors help us expand the project while also reaching a community of people who deeply value the living world.
                    </p>
                  </div>

                  <div className="max-w-2xl mx-auto text-left space-y-3 pt-4 border-t border-earth/40">
                    <h4 className="font-nature font-semibold text-forest text-lg text-center">EarthSong Podcast</h4>
                    <p className="text-leaf text-lg leading-relaxed">
                      EarthSong starts from a simple premise: plants are not objects. They are living participants in the shared life of Earth.
                    </p>
                    <p className="text-leaf text-lg leading-relaxed">
                      In the EarthSong Podcast, conversations explore what happens when humans begin to recognize that relationship. Herbalists, ecologists, thinkers, growers, and plant lovers share the moments when plants shifted from being resources to being teachers, companions, and partners in the living world.
                    </p>
                    <p className="text-leaf text-lg leading-relaxed">
                      These conversations move beyond plants as medicine, food, or biology. They explore listening, attention, ecology, culture, and the deeper human experience of meeting the living Earth.
                    </p>
                    <p className="text-leaf text-lg leading-relaxed">
                      Each episode returns to a simple gesture: saying hello.
                    </p>
                  </div>

                  <div className="max-w-2xl mx-auto text-left space-y-3 pt-4 border-t border-earth/40">
                    <h4 className="font-nature font-semibold text-forest text-lg text-center">Podcast Guest Speaker</h4>
                    <p className="text-leaf text-lg leading-relaxed">
                      If you host a podcast—or know of one where the EarthSong project would be a good fit—we would love the introduction.
                    </p>
                    <p className="text-leaf text-lg leading-relaxed">
                      EarthSong is about rediscovering our relationship with the living plant world, and conversations about plants, ecology, herbalism, systems thinking, and the future of our relationship with nature are always welcome.
                    </p>
                    <p className="text-leaf text-lg leading-relaxed">
                      If a podcast comes to mind, we would appreciate an introduction.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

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

      <Dialog open={unitedPlantSaversOpen} onOpenChange={setUnitedPlantSaversOpen}>
        <DialogContent className="max-w-[min(56rem,calc(100vw-1rem))] w-full h-[min(85vh,calc(100dvh-2rem))] max-h-[85dvh] p-0 gap-0 flex flex-col overflow-hidden sm:rounded-lg translate-y-[-50%]">
          <DialogHeader className="px-4 pt-12 pb-3 pr-12 shrink-0 border-b border-border/60 text-left space-y-1">
            <DialogTitle className="text-forest font-nature">United Plant Savers</DialogTitle>
            <DialogDescription className="text-left text-sm text-muted-foreground">
              Nonprofit protecting at-risk native medicinal plants and their habitats. Browse their site below without leaving EarthSong.
            </DialogDescription>
          </DialogHeader>
          <iframe
            src={UNITED_PLANT_SAVERS_URL}
            title="United Plant Savers website"
            className="w-full flex-1 min-h-0 border-0 bg-background"
            loading="lazy"
          />
          <div className="px-3 py-2 border-t bg-muted/40 text-xs text-center text-muted-foreground shrink-0">
            If the page is blank, their site may block embedding — you can still{" "}
            <a
              href={UNITED_PLANT_SAVERS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-forest underline underline-offset-2"
            >
              open United Plant Savers in a new tab
            </a>
            .
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={scienceAndArtOpen} onOpenChange={setScienceAndArtOpen}>
        <DialogContent className="max-w-[min(56rem,calc(100vw-1rem))] w-full h-[min(85vh,calc(100dvh-2rem))] max-h-[85dvh] p-0 gap-0 flex flex-col overflow-hidden sm:rounded-lg translate-y-[-50%]">
          <DialogHeader className="px-4 pt-12 pb-3 pr-12 shrink-0 border-b border-border/60 text-left space-y-1">
            <DialogTitle className="text-forest font-nature">The Science &amp; Art of Herbalism</DialogTitle>
            <DialogDescription className="text-left text-sm text-muted-foreground">
              Rosemary Gladstar&apos;s home study course and herbal education. Browse the site below without leaving EarthSong.
            </DialogDescription>
          </DialogHeader>
          <iframe
            src={SCIENCE_AND_ART_OF_HERBALISM_URL}
            title="The Science and Art of Herbalism website"
            className="w-full flex-1 min-h-0 border-0 bg-background"
            loading="lazy"
          />
          <div className="px-3 py-2 border-t bg-muted/40 text-xs text-center text-muted-foreground shrink-0">
            If the page is blank, their site may block embedding — you can still{" "}
            <a
              href={SCIENCE_AND_ART_OF_HERBALISM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-forest underline underline-offset-2"
            >
              open The Science &amp; Art of Herbalism in a new tab
            </a>
            .
          </div>
        </DialogContent>
      </Dialog>

      {/* Onboarding Tutorial */}
      <OnboardingTutorial
        isOpen={isOpen}
        onClose={closeTutorial}
        onComplete={completeTutorial}
      />
    </div>
  );
}