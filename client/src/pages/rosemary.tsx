import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { OnboardingTutorial, useOnboardingTutorial } from "@/components/onboarding-tutorial";
import { Sprout, Heart, Settings, Gift, Camera, Users, Crown, Leaf, Calendar, HelpCircle, GraduationCap, LogIn, Share2, Globe, Bell, Star, ExternalLink } from "lucide-react";
import { getMembershipStatus, enableDemoAccess } from "@/lib/membership";
import { useAuth } from "@/hooks/useAuth";
import { useInfluencer } from "@/hooks/useInfluencer";
import { NotificationManager } from "@/lib/notifications";
import { useState } from "react";
import logoImagePath from "@assets/8BB99201-C740-4D17-8E5E-41A188A7D656 2.png";

export default function Rosemary() {
  const influencerConfig = useInfluencer();
  const membershipStatus = getMembershipStatus();
  const demoMembershipActive = localStorage.getItem('demoMembership') === 'active';
  const { isOpen, startTutorial, closeTutorial, completeTutorial } = useOnboardingTutorial();
  const { user, isAuthenticated, isActiveMember } = useAuth();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

  const handleDemoAccess = () => {
    enableDemoAccess();
    window.location.href = '/community';
  };

  const handleEnableDailyReminders = async () => {
    try {
      const granted = await NotificationManager.requestPermission();
      if (granted) {
        NotificationManager.setPreferences({ enabled: true });
        setIsNotificationModalOpen(false);
        
        // Show a confirmation
        const confirmationModal = document.createElement('div');
        confirmationModal.style.cssText = `
          position: fixed; top: 0; left: 0; right: 0; bottom: 0; 
          background: rgba(0,0,0,0.5); z-index: 1000; display: flex; 
          align-items: center; justify-content: center; padding: 20px;
        `;
        
        confirmationModal.innerHTML = `
          <div style="background: white; padding: 25px; border-radius: 12px; max-width: 350px; text-align: center; border: 2px solid hsl(var(--primary));">
            <div style="color: hsl(var(--primary)); font-size: 48px; margin-bottom: 15px;">🌱</div>
            <h3 style="margin: 0 0 15px 0; color: hsl(var(--primary)); font-size: 18px;">Daily Reminders Enabled!</h3>
            <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px;">You'll receive gentle daily reminders to say hello to the plants. Your voice is now part of the Song of the Earth.</p>
            <button onclick="this.closest('div').parentElement.remove()" style="background: hsl(var(--primary)); color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 500;">Beautiful! ✨</button>
          </div>
        `;
        
        document.body.appendChild(confirmationModal);
        setTimeout(() => confirmationModal.remove(), 5000);
      } else {
        alert('Please allow notifications in your browser settings to receive daily plant reminders.');
      }
    } catch (error) {
      console.error('Error enabling notifications:', error);
      alert('There was an issue setting up notifications. Please try again.');
    }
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
        <h3 style="margin: 0 0 15px 0; color: hsl(var(--primary));">Share EarthSong Movement</h3>
        <textarea readonly style="width: 100%; height: 120px; padding: 10px; border: 1px solid #ccc; border-radius: 6px; font-size: 14px; resize: none;">${shareText}</textarea>
        <div style="margin-top: 15px;">
          <button onclick="navigator.clipboard.writeText('${shareText.replace(/'/g, "\\'")}').then(() => alert('Copied to clipboard!')).catch(() => alert('Please copy the text manually'))" style="background: hsl(var(--primary)); color: white; border: none; padding: 8px 16px; border-radius: 6px; margin-right: 10px; cursor: pointer;">Copy Text</button>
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
    <div className="min-h-screen bg-natural w-full">
      <NavigationHeader />
      
      {/* Rosemary's Banner */}
      <section className="px-4 pt-8 pb-6">
        <div className="w-full">
          <Card className="bg-gradient-to-r from-green-800 to-green-700 border border-green-600/60 shadow-xl text-white">
            <CardContent className="p-8">
              <div className="text-center">
                {/* Herbal leaf icon */}
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Leaf className="w-10 h-10 text-white" />
                </div>
                
                <h1 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                  {influencerConfig.displayName}
                </h1>
                <p className="text-white/90 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
                  {influencerConfig.tagline}
                </p>
                <p className="text-white/80 text-sm mt-4 max-w-xl mx-auto">
                  Herbalism is for everyone interested in self-health, well being, and healing and is easy for everyone to learn. I look forward to sharing your journey into the Green Nations with you.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Featured Course */}
      <section className="px-4 pb-8">
        <div className="w-full">
          <Card className="bg-white border border-green-200 shadow-xl">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-8 h-8 text-green-700" />
                </div>
                
                <p className="text-green-700 text-sm font-medium mb-2">Join Rosemary Gladstar in...</p>
                
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-green-800 mb-4">
                  {influencerConfig.featuredCourse.title}
                </h2>
                
                <p className="text-sm text-green-600 font-medium mb-4 italic">
                  An Outstanding Herbal Home Study Course
                </p>
                
                <p className="text-gray-700 leading-relaxed mb-6 max-w-2xl mx-auto text-sm md:text-base">
                  {influencerConfig.featuredCourse.summary}
                </p>
                
                <a 
                  href={influencerConfig.featuredCourse.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button 
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg font-semibold shadow-lg transform hover:scale-105 transition-all duration-200"
                  >
                    <ExternalLink className="w-5 h-5 mr-2" />
                    {influencerConfig.featuredCourse.ctaLabel}
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Daily Plant Hello Section - Reused from Home */}
      <section className="px-4 pb-12">
        <div className="w-full">
          <div className="block space-y-8">
            {/* Logo and Text - Always centered on touch devices */}
            <div className="text-center">
              <div className="inline-block mb-6" style={{ background: 'transparent' }}>
                <img 
                  src={logoImagePath} 
                  alt="Just Say Hello to a Plant Today" 
                  className="w-64 h-64"
                  style={{
                    filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.15))',
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    display: 'block',
                    objectFit: 'contain',
                    padding: 0,
                    margin: 0
                  }}
                />
              </div>
              
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-green-800 mb-4">
                Plant Connection Experience
              </h1>
              <p className="text-lg text-green-700 mb-8 leading-relaxed max-w-2xl mx-auto">
                Join Rosemary's community in developing a deeper relationship with the plant kingdom through daily connection, mindful observation, and heartfelt communication with our green allies.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              {/* Primary Action */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <Link href="/plant-experience">
                  <Button 
                    className="bg-green-700 hover:bg-green-800 text-white px-3 sm:px-8 py-4 text-base sm:text-lg md:text-xl font-semibold shadow-lg w-full sm:transform sm:hover:scale-105 transition-all duration-200"
                    onTouchStart={handleTouchStart}
                  >
                    <Sprout className="w-4 h-4 sm:w-6 sm:h-6 mr-2 sm:mr-3" />
                    Begin Plant Connection Journey
                  </Button>
                </Link>
              </div>

              {/* Course Actions */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <div className="grid gap-3">
                  <Link href="/course-invitation">
                    <Button 
                      className="bg-green-700 hover:bg-green-800 text-white px-3 sm:px-6 py-3 text-sm sm:text-base md:text-lg font-semibold shadow-lg w-full sm:transform sm:hover:scale-105 transition-all duration-200"
                      onTouchStart={handleTouchStart}
                    >
                      <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                      Explore Herbal Wisdom Courses
                    </Button>
                  </Link>

                  {/* Sign In Button - Show for non-authenticated users */}
                  {!isAuthenticated && (
                    <Link href="/login">
                      <Button variant="outline" className="border-purple-600 text-purple-700 hover:bg-purple-600 hover:text-white px-3 sm:px-6 py-3 text-sm sm:text-base md:text-lg font-semibold shadow-lg w-full bg-white/70">
                        <LogIn className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                        Herbal Student? Sign In Here
                      </Button>
                    </Link>
                  )}
                </div>
              </div>

              {/* Community Actions */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <div className="grid md:grid-cols-2 gap-3">
                  <Link href="/membership">
                    <Button variant="outline" className="border-green-600 text-green-700 hover:bg-green-600 hover:text-white px-6 py-3 text-base font-semibold shadow-lg w-full bg-white/70">
                      <Users className="w-5 h-5 mr-2" />
                      Join Herbal Community
                    </Button>
                  </Link>
                  
                  {/* Demo Access for Testers */}
                  {!membershipStatus.isActive && !membershipStatus.isDemoAccess && (
                    <Button 
                      onClick={handleDemoAccess}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 text-base font-semibold shadow-lg w-full"
                    >
                      <Crown className="w-5 h-5 mr-2" />
                      Try Demo
                    </Button>
                  )}
                </div>
              </div>

              {/* Share Button */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <Button 
                  onClick={handleShare}
                  variant="outline" 
                  className="border-green-700 text-green-700 hover:bg-green-700 hover:text-white px-6 py-3 text-base font-semibold shadow-lg w-full bg-white/70"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Share Rosemary's Plant Connection
                </Button>
              </div>

              {/* Daily Reminders Button */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <Dialog open={isNotificationModalOpen} onOpenChange={setIsNotificationModalOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-6 text-sm sm:text-base font-semibold shadow-lg w-full h-auto leading-relaxed"
                      onTouchStart={handleTouchStart}
                    >
                      <div className="flex items-center justify-center w-full">
                        <Bell className="w-5 h-5 mr-3 flex-shrink-0" />
                        <span className="text-center flex-1">
                          Daily Herbal Greetings<br />
                          Connect with Your Plant Allies
                        </span>
                      </div>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-earth border border-earth/60 max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-green-800 font-serif text-xl text-center">
                        Daily Herbal Greetings
                      </DialogTitle>
                      <DialogDescription className="text-green-700 text-center leading-relaxed pt-4">
                        Join Rosemary's tradition of greeting your plant allies each day.
                        <br /><br />
                        Daily connection with plants deepens your understanding of their wisdom and strengthens your relationship with the green nations around you.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-center pt-4">
                      <Button 
                        onClick={handleEnableDailyReminders}
                        className="bg-green-700 hover:bg-green-800 text-white px-8 py-3 text-base font-semibold shadow-lg"
                      >
                        <Bell className="w-5 h-5 mr-2" />
                        Enable Daily Reminders
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Demo Access Active State */}
              {membershipStatus.isDemoAccess && (
                <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <Crown className="w-4 h-4 text-leaf" />
                    <span className="text-sm font-medium text-leaf">Demo Access Active</span>
                  </div>
                  <p className="text-xs text-leaf text-center mb-3">
                    You can now access community features. Join as a member for full benefits.
                  </p>
                  <div className="flex space-x-2">
                    <Link href="/community" className="flex-1">
                      <Button size="sm" className="w-full bg-forest hover:bg-forest/90 text-white">
                        View Community
                      </Button>
                    </Link>
                    <Link href="/membership" className="flex-1">
                      <Button size="sm" variant="outline" className="w-full border-leaf text-leaf hover:bg-leaf hover:text-white bg-white/70">
                        Upgrade
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Journey Description Section */}
      <section className="px-4 pb-8">
        <div className="w-full">
          <Card className="bg-earth border border-earth/60 shadow-xl">
            <CardContent className="p-8">
              <h3 className="text-2xl md:text-3xl font-serif font-semibold text-green-800 mb-6 text-center">
                The Herbal Connection Journey
              </h3>
              <div className="grid md:grid-cols-3 gap-6 text-center">
                <div className="space-y-3">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Sprout className="w-8 h-8 text-green-700" />
                  </div>
                  <h4 className="font-semibold text-green-800">Connect</h4>
                  <p className="text-sm text-green-700">
                    Develop relationships with medicinal herbs, garden allies, and wild plant teachers through daily greetings
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Users className="w-8 h-8 text-green-700" />
                  </div>
                  <h4 className="font-semibold text-green-800">Share</h4>
                  <p className="text-sm text-green-700">
                    Join Rosemary's herbal community and share your plant wisdom with fellow green allies worldwide
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Heart className="w-8 h-8 text-green-700" />
                  </div>
                  <h4 className="font-semibold text-green-800">Learn</h4>
                  <p className="text-sm text-green-700">
                    Deepen your herbal knowledge through authentic connection and time-honored plant wisdom traditions
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 pb-12">
        <div className="max-w-full sm:max-w-6xl lg:max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-green-800 text-center mb-8">
            Your Herbal Connection Tools
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Gallery */}
            <Link href="/gallery">
              <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-green-200 bg-green-50 h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-8 h-8 text-green-700" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-green-800 mb-2">Your Herbal Gallery</h3>
                  <p className="text-sm text-green-700">Document your plant allies and herbal connections</p>
                </CardContent>
              </Card>
            </Link>

            {/* World Map */}
            <Link href="/world-map">
              <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-green-200 bg-green-50 h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Globe className="w-8 h-8 text-green-700" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-green-800 mb-2">Global Herbal Map</h3>
                  <p className="text-sm text-green-700">Discover medicinal plants and herbal wisdom worldwide</p>
                </CardContent>
              </Card>
            </Link>

            {/* Community Access - Members Only */}
            {membershipStatus.isActive && (
              <Link href="/community">
                <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 h-full">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 relative">
                      <Users className="w-8 h-8 text-amber-600" />
                      <Crown className="w-4 h-4 text-amber-600 absolute -top-1 -right-1" />
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-green-800 mb-2">Herbal Community</h3>
                    <p className="text-sm text-amber-700/80">Connect with fellow plant lovers worldwide</p>
                    <span className="inline-block mt-2 px-2 py-1 bg-amber-200 text-xs font-medium text-amber-800 rounded-full">
                      Member Access
                    </span>
                  </CardContent>
                </Card>
              </Link>
            )}

            {/* Plant Communication Calendar - Members Only */}
            {membershipStatus.isActive && (
              <Link href="/plant-calendar">
                <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 h-full">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4 relative">
                      <Calendar className="w-8 h-8 text-white" />
                      <Crown className="w-4 h-4 text-emerald-600 absolute -top-1 -right-1" />
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-emerald-700 mb-2">Herbal Wisdom Sessions</h3>
                    <p className="text-sm text-emerald-600/80">Schedule plant communication meetings</p>
                    <span className="inline-block mt-2 px-2 py-1 bg-emerald-200 text-xs font-medium text-emerald-800 rounded-full">
                      Member Access
                    </span>
                  </CardContent>
                </Card>
              </Link>
            )}

            {/* Support Mission */}
            <Link href="/donate">
              <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-earth/60 bg-earth h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-white/60 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Gift className="w-8 h-8 text-forest" />
                  </div>
                  <h3 className="font-nature text-lg font-semibold text-forest mb-2">Support Our Mission</h3>
                  <p className="text-sm text-leaf">Help us grow the movement of plant connection</p>
                </CardContent>
              </Card>
            </Link>

            {/* Settings */}
            <Link href="/settings">
              <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-earth/60 bg-earth h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-white/60 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Settings className="w-8 h-8 text-forest" />
                  </div>
                  <h3 className="font-nature text-lg font-semibold text-forest mb-2">Settings</h3>
                  <p className="text-sm text-leaf">Customize your experience and preferences</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="px-4 pb-12">
        <div className="max-w-full sm:max-w-6xl lg:max-w-7xl mx-auto">
          <Card className="bg-earth border-earth/60 shadow-lg">
            <CardContent className="p-8 md:p-12">
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start mb-6">
                  <div className="w-12 h-12 bg-white/60 rounded-full flex items-center justify-center mr-4">
                    <Leaf className="w-6 h-6 text-forest" />
                  </div>
                  <h3 className="font-nature text-2xl md:text-3xl lg:text-4xl font-semibold text-forest">About EarthSong</h3>
                </div>
                
                <p className="text-base md:text-lg lg:text-xl text-leaf leading-relaxed mb-8 max-w-4xl">
                  A movement rooted in attunement, reverence, and the sacred presence of the living world. 
                  Through simple practices of connection, we remember our kinship with the plant kingdom.
                </p>
                
                <div className="bg-white/50 rounded-lg p-6 border border-sage/30">
                  <div className="flex items-center justify-center md:justify-start">
                    <div className="w-16 h-16 bg-forest/10 rounded-full flex items-center justify-center mr-4">
                      <Users className="w-8 h-8 text-forest" />
                    </div>
                    <div className="text-center md:text-left">
                      <h4 className="font-nature text-xl font-semibold text-forest">Don Ollsin</h4>
                      <p className="text-sm md:text-base text-leaf/80">
                        Herbal Elder, Tree Whisperer
                      </p>
                      <p className="text-xs md:text-sm text-leaf/60">
                        M.A. Environmental Education & Communication
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Tutorial Component */}
      <OnboardingTutorial 
        isOpen={isOpen} 
        onClose={closeTutorial}
        onComplete={completeTutorial}
      />
    </div>
  );
}