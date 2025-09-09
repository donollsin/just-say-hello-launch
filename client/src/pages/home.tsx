import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { OnboardingTutorial, useOnboardingTutorial } from "@/components/onboarding-tutorial";
import { Sprout, Heart, Settings, Gift, Camera, Users, Crown, Leaf, Calendar, HelpCircle, GraduationCap, LogIn, Share2, Globe, Bell } from "lucide-react";
import { getMembershipStatus, enableDemoAccess } from "@/lib/membership";
import { useAuth } from "@/hooks/useAuth";
import { NotificationManager } from "@/lib/notifications";
import { useState } from "react";
import logoImagePath from "@assets/2C0F8B31-1B80-4161-9256-3D6862B59E77_1754767415810.png";

export default function Home() {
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
          <div style="background: white; padding: 25px; border-radius: 12px; max-width: 350px; text-align: center; border: 2px solid #2d5016;">
            <div style="color: #2d5016; font-size: 48px; margin-bottom: 15px;">🌱</div>
            <h3 style="margin: 0 0 15px 0; color: #2d5016; font-size: 18px;">Daily Reminders Enabled!</h3>
            <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px;">You'll receive gentle daily reminders to say hello to the plants. Your voice is now part of the Song of the Earth.</p>
            <button onclick="this.closest('div').parentElement.remove()" style="background: #2d5016; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 500;">Beautiful! ✨</button>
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
    <div className="min-h-screen bg-natural w-full">
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="px-4 pt-8 pb-12">
        <div className="w-full">
          {/* Force mobile layout on all touch devices */}
          <div className="block space-y-8">
            {/* Logo and Text - Always centered on touch devices */}
            <div className="text-center">
              <img 
                src={logoImagePath} 
                alt="Just Say Hello to a Plant Today" 
                className="w-64 h-64 mx-auto mb-6 drop-shadow-lg"
                style={{
                  mixBlendMode: 'multiply',
                  filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.15))'
                }}
              />
              
              <h1 className="font-nature text-4xl md:text-5xl lg:text-7xl font-bold text-forest mb-4">
                EarthSong Movement
              </h1>
              <p className="text-lg text-leaf mb-8 leading-relaxed max-w-2xl mx-auto">
                Collectively awakening humanity's conscious relationship with plants and connecting with a community of other plant lovers who honour plants as sentient beings.
              </p>
            </div>

            {/* Right Column - Action Buttons */}
            <div className="space-y-4">
              {/* Primary Action */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <Link href="/plant-experience">
                  <Button 
                    className="bg-forest hover:bg-forest/90 text-white px-3 sm:px-8 py-4 text-base sm:text-lg md:text-xl font-semibold shadow-lg w-full sm:transform sm:hover:scale-105 transition-all duration-200"
                    onTouchStart={handleTouchStart}
                  >
                    <Sprout className="w-4 h-4 sm:w-6 sm:h-6 mr-2 sm:mr-3" />
                    Plant Connection Experience
                  </Button>
                </Link>
              </div>

              {/* Course Actions */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <div className="grid gap-3">
                  <Link href="/course-invitation">
                    <Button 
                      className="bg-forest hover:bg-forest/90 text-white px-3 sm:px-6 py-3 text-sm sm:text-base md:text-lg font-semibold shadow-lg w-full sm:transform sm:hover:scale-105 transition-all duration-200"
                      onTouchStart={handleTouchStart}
                    >
                      <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                      Discover Plant Wisdom Courses
                    </Button>
                  </Link>

                  {/* Course Access Button - Show for authenticated users */}
                  {isAuthenticated && (
                    <Link href="/courses">
                      <Button className="bg-leaf hover:bg-leaf/90 text-white px-3 sm:px-6 py-3 text-sm sm:text-base md:text-lg font-semibold shadow-lg w-full sm:transform sm:hover:scale-105 transition-all duration-200">
                        <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                        Access My Courses
                      </Button>
                    </Link>
                  )}

                  {/* Sign In Button - Show for non-authenticated users */}
                  {!isAuthenticated && (
                    <Link href="/login">
                      <Button variant="outline" className="border-leaf text-leaf hover:bg-leaf hover:text-white px-3 sm:px-6 py-3 text-sm sm:text-base md:text-lg font-semibold shadow-lg w-full bg-white/70">
                        <LogIn className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
                        Course Student? Sign In Here
                      </Button>
                    </Link>
                  )}
                </div>
              </div>

              {/* Live Community Activity */}
              <div className="bg-gradient-to-br from-sage/10 to-earth/5 border border-sage/30 rounded-xl p-4 sm:p-6 shadow-lg mb-4">
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-3">
                    <Globe className="w-5 h-5 text-forest animate-pulse" />
                    <h3 className="text-lg font-semibold text-forest">Growing Community</h3>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-center mb-4">
                    <div className="bg-white/60 rounded-lg p-3">
                      <div className="text-2xl font-bold text-forest">2,847</div>
                      <div className="text-xs text-leaf/70">Plant Hellos Today</div>
                    </div>
                    <div className="bg-white/60 rounded-lg p-3">
                      <div className="text-2xl font-bold text-forest">156</div>
                      <div className="text-xs text-leaf/70">Active Communities</div>
                    </div>
                    <div className="bg-white/60 rounded-lg p-3">
                      <div className="text-2xl font-bold text-forest">73</div>
                      <div className="text-xs text-leaf/70">Countries</div>
                    </div>
                  </div>
                  
                  <div className="bg-earth/20 rounded-lg p-3 mb-4">
                    <div className="text-sm text-forest/80 space-y-1">
                      <div className="flex items-center justify-between">
                        <span>🌿 Someone connected with an Oak in Seattle</span>
                        <span className="text-xs text-leaf/60">2 min ago</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>🌱 New member joined in Stockholm</span>
                        <span className="text-xs text-leaf/60">5 min ago</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>🍃 Peace Lily greeting shared in Tokyo</span>
                        <span className="text-xs text-leaf/60">8 min ago</span>
                      </div>
                    </div>
                  </div>
                  
                  <Link href="/world-map">
                    <Button variant="outline" className="border-forest text-forest hover:bg-forest hover:text-white px-6 py-2 text-sm font-semibold bg-white/70 w-full">
                      <Globe className="w-4 h-4 mr-2" />
                      View Live World Map
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Community Actions */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <div className="grid md:grid-cols-2 gap-3">
                  <Link href="/membership">
                    <Button variant="outline" className="border-leaf text-leaf hover:bg-leaf hover:text-white px-6 py-3 text-base font-semibold shadow-lg w-full bg-white/70">
                      <Users className="w-5 h-5 mr-2" />
                      Join Community
                    </Button>
                  </Link>
                  
                  {/* Demo Access for Testers */}
                  {!membershipStatus.isActive && !membershipStatus.isDemoAccess && (
                    <Button 
                      onClick={handleDemoAccess}
                      className="bg-leaf hover:bg-leaf/90 text-white px-6 py-3 text-base font-semibold shadow-lg w-full"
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
                  className="border-forest text-forest hover:bg-forest hover:text-white px-6 py-3 text-base font-semibold shadow-lg w-full bg-white/70"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Share EarthSong Movement
                </Button>
              </div>

              {/* Daily Reminders Button */}
              <div className="bg-earth border border-earth/60 rounded-xl p-3 sm:p-6 shadow-lg">
                <Dialog open={isNotificationModalOpen} onOpenChange={setIsNotificationModalOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="bg-leaf hover:bg-leaf/90 text-white px-4 py-6 text-sm sm:text-base font-semibold shadow-lg w-full h-auto leading-relaxed"
                      onTouchStart={handleTouchStart}
                    >
                      <div className="flex items-center justify-center w-full">
                        <Bell className="w-5 h-5 mr-3 flex-shrink-0" />
                        <span className="text-center flex-1">
                          Awaken Daily with the Plants<br />
                          Join the Song of the Earth
                        </span>
                      </div>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-earth border border-earth/60 max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-forest font-nature text-xl text-center">
                        Awaken Daily with the Plants
                      </DialogTitle>
                      <DialogDescription className="text-leaf text-center leading-relaxed pt-4">
                        Every day, people around the world pause to say hello to the plants.
                        <br /><br />
                        By turning on daily reminders, you'll be gently called to join this living ceremony — adding your voice to the great Song of the Earth.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-center pt-4">
                      <Button 
                        onClick={handleEnableDailyReminders}
                        className="bg-forest hover:bg-forest/90 text-white px-8 py-3 text-base font-semibold shadow-lg"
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
              <h3 className="text-2xl md:text-3xl font-nature font-semibold text-forest mb-6 text-center">
                The EarthSong Plant Journey
              </h3>
              <div className="grid md:grid-cols-3 gap-6 text-center">
                <div className="space-y-3">
                  <div className="w-16 h-16 bg-white/60 rounded-full flex items-center justify-center mx-auto">
                    <Sprout className="w-8 h-8 text-forest" />
                  </div>
                  <h4 className="font-semibold text-forest">Connect</h4>
                  <p className="text-sm text-leaf">
                    Tune into your houseplants, garden friends, or community plants through daily greetings
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-green-800">Share</h4>
                  <p className="text-sm text-gray-700">
                    Share experiences on our interactive world map and connect with plant lovers globally
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Heart className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-green-800">Grow</h4>
                  <p className="text-sm text-gray-700">
                    Make your plant journey easy, deep, meaningful, and rich with our guided experience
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
          <h2 className="text-2xl md:text-3xl font-nature font-bold text-forest text-center mb-8">
            Explore Your Plant Connection Tools
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Gallery */}
            <Link href="/gallery">
              <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-earth/60 bg-earth h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-white/60 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-8 h-8 text-forest" />
                  </div>
                  <h3 className="font-nature text-lg font-semibold text-forest mb-2">Your Garden Gallery</h3>
                  <p className="text-sm text-leaf">View your collection of plant connections and memories</p>
                </CardContent>
              </Card>
            </Link>

            {/* World Map */}
            <Link href="/world-map">
              <Card className="cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-earth/60 bg-earth h-full">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-white/60 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Globe className="w-8 h-8 text-forest" />
                  </div>
                  <h3 className="font-nature text-lg font-semibold text-forest mb-2">World Plant Map</h3>
                  <p className="text-sm text-leaf">Explore plant connections from around the globe</p>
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
                    <h3 className="font-nature text-lg font-semibold text-forest mb-2">Plant Community</h3>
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
                    <h3 className="font-nature text-lg font-semibold text-emerald-700 mb-2">Communication Calendar</h3>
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

      {/* Onboarding Tutorial */}
      <OnboardingTutorial
        isOpen={isOpen}
        onClose={closeTutorial}
        onComplete={completeTutorial}
      />
    </div>
  );
}