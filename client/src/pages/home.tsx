import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { OnboardingTutorial, useOnboardingTutorial } from "@/components/onboarding-tutorial";
import { Sprout, Heart, Settings, Gift, Camera, Users, Crown, Leaf, Calendar, HelpCircle, GraduationCap, LogIn, Share2, Globe, Bell } from "lucide-react";
import { getMembershipStatus, enableDemoAccess } from "@/lib/membership";
import { useAuth } from "@/hooks/useAuth";
import { NotificationManager } from "@/lib/notifications";
import { useState } from "react";
import logoImagePath from "@assets/8BB99201-C740-4D17-8E5E-41A188A7D656 2.png";

export default function Home() {
  const membershipStatus = getMembershipStatus();
  const demoMembershipActive = localStorage.getItem('demoMembership') === 'active';
  const { isOpen, startTutorial, closeTutorial, completeTutorial } = useOnboardingTutorial();
  const { user, isAuthenticated, isActiveMember } = useAuth();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState({
    dailyReminders: false,
    communityUpdates: false,
    weeklyDigest: false
  });

  const handleDemoAccess = () => {
    enableDemoAccess();
    window.location.href = '/community';
  };

  const handleSaveNotificationPrefs = async () => {
    const hasAnyEnabled = Object.values(notificationPrefs).some(Boolean);
    
    if (!hasAnyEnabled) {
      setIsNotificationModalOpen(false);
      return;
    }
    
    try {
      const granted = await NotificationManager.requestPermission();
      if (granted) {
        NotificationManager.setPreferences({ 
          enabled: true,
          ...notificationPrefs
        });
        setIsNotificationModalOpen(false);
        
        // Show a confirmation
        const confirmationModal = document.createElement('div');
        confirmationModal.style.cssText = `
          position: fixed; top: 0; left: 0; right: 0; bottom: 0; 
          background: rgba(0,0,0,0.5); z-index: 1000; display: flex; 
          align-items: center; justify-content: center; padding: 20px;
        `;
        
        const enabledFeatures = [];
        if (notificationPrefs.dailyReminders) enabledFeatures.push('daily plant reminders');
        if (notificationPrefs.communityUpdates) enabledFeatures.push('community updates');
        if (notificationPrefs.weeklyDigest) enabledFeatures.push('weekly digest');
        
        confirmationModal.innerHTML = `
          <div style="background: white; padding: 25px; border-radius: 12px; max-width: 350px; text-align: center; border: 2px solid #2d5016;">
            <div style="color: #2d5016; font-size: 48px; margin-bottom: 15px;">🌱</div>
            <h3 style="margin: 0 0 15px 0; color: #2d5016; font-size: 18px;">Notifications Enabled!</h3>
            <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px;">You'll receive ${enabledFeatures.join(', ')}. Your voice is now part of the Song of the Earth.</p>
            <button onclick="this.closest('div').parentElement.remove()" style="background: #2d5016; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 500;">Beautiful! ✨</button>
          </div>
        `;
        
        document.body.appendChild(confirmationModal);
        setTimeout(() => confirmationModal.remove(), 5000);
      } else {
        alert('Please allow notifications in your browser settings to receive your selected updates.');
      }
    } catch (error) {
      console.error('Error enabling notifications:', error);
      alert('There was an issue setting up notifications. Please try again.');
    }
  };

  const handleNotificationPrefChange = (type: keyof typeof notificationPrefs, checked: boolean) => {
    setNotificationPrefs(prev => ({
      ...prev,
      [type]: checked
    }));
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
      <section className="px-4 pt-8 pb-6">
        <div className="w-full max-w-4xl mx-auto">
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
            
            <h1 className="font-nature text-4xl md:text-5xl lg:text-7xl font-bold text-forest mb-2">
              EarthSong Movement
            </h1>
            <h2 className="font-nature text-2xl md:text-3xl lg:text-5xl font-semibold text-forest mb-6">
              learn and share plant communication
            </h2>
            <p className="text-lg text-leaf mb-8 leading-relaxed max-w-2xl mx-auto">
              Collectively awakening humanity's conscious relationship with plants and connecting with a community of other plant lovers who honour plants as sentient beings.
            </p>
          </div>
        </div>
      </section>

      {/* Social Proof with Live Activity */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-sage/5 to-earth/5 border border-sage/20 rounded-lg p-4">
            <div className="text-center mb-4">
              <p className="text-sm text-forest/80 mb-2">
                <span className="font-semibold">2,847 plant connections</span> shared today across <span className="font-semibold">73 countries</span>
              </p>
              <div className="text-xs text-leaf/60">
                🌿 Join thousands connecting with plants worldwide
              </div>
            </div>
            
            <div className="bg-earth/20 rounded-lg p-3">
              <div className="text-sm text-forest/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span>🌿 Someone connected with an Oak in Portland</span>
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
          </div>
        </div>
      </section>

      {/* Journey Description Section */}
      <section className="px-4 pb-6">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="bg-earth/20 border border-earth/40 shadow-lg">
            <CardContent className="p-6">
              <h3 className="text-xl font-nature font-semibold text-forest mb-4 text-center">
                The EarthSong Plant Journey
              </h3>
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div className="space-y-2">
                  <h4 className="font-semibold text-forest">Connect</h4>
                  <p className="text-sm text-leaf">
                    Tune into your houseplants, garden friends, or community plants through daily greetings
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-forest">Share</h4>
                  <p className="text-sm text-leaf">
                    Share experiences on our interactive world map and connect with plant lovers globally
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-forest">Grow</h4>
                  <p className="text-sm text-leaf">
                    Make your plant journey easy, deep, meaningful, and rich with our guided experience
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Primary Actions */}
      <section className="px-4 pb-8">
        <div className="w-full max-w-4xl mx-auto">
          <div className="space-y-4">
            {/* Main CTA */}
            <Link href="/plant-experience">
              <Button 
                className="bg-forest hover:bg-forest/90 text-white px-8 py-4 text-lg font-semibold shadow-lg w-full transform hover:scale-105 transition-all duration-200"
                onTouchStart={handleTouchStart}
              >
                <Sprout className="w-6 h-6 mr-3" />
                Start Your Plant Connection Journey
              </Button>
            </Link>

            {/* Secondary Actions */}
            <div className="grid md:grid-cols-2 gap-4">
              <Link href="/membership">
                <Button variant="outline" className="border-leaf text-leaf hover:bg-leaf hover:text-white px-6 py-3 font-semibold w-full bg-white/70">
                  <Users className="w-5 h-5 mr-2" />
                  Join Community
                </Button>
              </Link>
              
              {!membershipStatus.isActive && !membershipStatus.isDemoAccess && (
                <Button 
                  onClick={handleDemoAccess}
                  className="bg-leaf hover:bg-leaf/90 text-white px-6 py-3 font-semibold w-full"
                >
                  <Crown className="w-5 h-5 mr-2" />
                  Try Demo
                </Button>
              )}

              {isAuthenticated && (
                <Link href="/courses">
                  <Button className="bg-leaf hover:bg-leaf/90 text-white px-6 py-3 font-semibold w-full">
                    <GraduationCap className="w-5 h-5 mr-2" />
                    My Courses
                  </Button>
                </Link>
              )}

              {!isAuthenticated && (
                <Link href="/course-invitation">
                  <Button variant="outline" className="border-forest text-forest hover:bg-forest hover:text-white px-6 py-3 font-semibold w-full bg-white/70">
                    <GraduationCap className="w-5 h-5 mr-2" />
                    Plant Wisdom Courses
                  </Button>
                </Link>
              )}
            </div>

            {/* Demo Access Active State */}
            {membershipStatus.isDemoAccess && (
              <div className="bg-earth/20 border border-earth/40 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 mb-3">
                  <Crown className="w-4 h-4 text-leaf" />
                  <span className="text-sm font-medium text-leaf">Demo Access Active</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/community">
                    <Button size="sm" className="w-full bg-forest hover:bg-forest/90 text-white">
                      View Community
                    </Button>
                  </Link>
                  <Link href="/membership">
                    <Button size="sm" variant="outline" className="w-full border-leaf text-leaf hover:bg-leaf hover:text-white bg-white/70">
                      Upgrade
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Secondary Actions */}
      <section className="px-4 pb-8">
        <div className="w-full max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Daily Reminders */}
            <Dialog open={isNotificationModalOpen} onOpenChange={setIsNotificationModalOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline"
                  className="border-sage/30 text-sage hover:bg-sage hover:text-white px-3 py-4 font-medium w-full bg-white/50 h-auto"
                  onTouchStart={handleTouchStart}
                >
                  <div className="text-center">
                    <Bell className="w-4 h-4 mx-auto mb-2" />
                    <div className="text-xs">Daily Reminders</div>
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
                    Choose how you'd like to stay connected to this living ceremony and add your voice to the great Song of the Earth.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 pt-6">
                  <div className="flex items-center space-x-3">
                    <Checkbox 
                      id="dailyReminders"
                      checked={notificationPrefs.dailyReminders}
                      onCheckedChange={(checked) => handleNotificationPrefChange('dailyReminders', checked as boolean)}
                    />
                    <label htmlFor="dailyReminders" className="text-sm text-forest font-medium cursor-pointer">
                      Daily plant greeting reminders
                    </label>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Checkbox 
                      id="communityUpdates"
                      checked={notificationPrefs.communityUpdates}
                      onCheckedChange={(checked) => handleNotificationPrefChange('communityUpdates', checked as boolean)}
                    />
                    <label htmlFor="communityUpdates" className="text-sm text-forest font-medium cursor-pointer">
                      Daily community updates
                    </label>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Checkbox 
                      id="weeklyDigest"
                      checked={notificationPrefs.weeklyDigest}
                      onCheckedChange={(checked) => handleNotificationPrefChange('weeklyDigest', checked as boolean)}
                    />
                    <label htmlFor="weeklyDigest" className="text-sm text-forest font-medium cursor-pointer">
                      Weekly community digest
                    </label>
                  </div>
                </div>
                
                <div className="flex justify-center pt-6">
                  <Button 
                    onClick={handleSaveNotificationPrefs}
                    className="bg-forest hover:bg-forest/90 text-white px-8 py-3 text-base font-semibold shadow-lg"
                  >
                    <Bell className="w-5 h-5 mr-2" />
                    Save My Preferences
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Share */}
            <Button 
              onClick={handleShare}
              variant="outline" 
              className="border-sage/30 text-sage hover:bg-sage hover:text-white px-3 py-4 font-medium w-full bg-white/50 h-auto"
            >
              <div className="text-center">
                <Share2 className="w-4 h-4 mx-auto mb-2" />
                <div className="text-xs">Share</div>
              </div>
            </Button>

            {/* Gallery */}
            <Link href="/gallery">
              <Button 
                variant="outline"
                className="border-sage/30 text-sage hover:bg-sage hover:text-white px-3 py-4 font-medium w-full bg-white/50 h-auto"
              >
                <div className="text-center">
                  <Heart className="w-4 h-4 mx-auto mb-2" />
                  <div className="text-xs">My Gallery</div>
                </div>
              </Button>
            </Link>

            {/* World Map */}
            <Link href="/world-map">
              <Button 
                variant="outline"
                className="border-sage/30 text-sage hover:bg-sage hover:text-white px-3 py-4 font-medium w-full bg-white/50 h-auto"
              >
                <div className="text-center">
                  <Globe className="w-4 h-4 mx-auto mb-2" />
                  <div className="text-xs">World Map</div>
                </div>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="px-4 pb-12">
        <div className="w-full max-w-4xl mx-auto">
          <Card className="bg-earth/30 border-earth/40 shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-10 h-10 bg-white/60 rounded-full flex items-center justify-center mr-3">
                  <Leaf className="w-5 h-5 text-forest" />
                </div>
                <h3 className="font-nature text-2xl font-semibold text-forest">About EarthSong</h3>
              </div>
              
              <p className="text-leaf leading-relaxed mb-6 max-w-2xl mx-auto">
                A movement rooted in attunement, reverence, and the sacred presence of the living world. 
                Through simple practices of connection, we remember our kinship with the plant kingdom.
              </p>
              
              <div className="bg-white/40 rounded-lg p-4 max-w-sm mx-auto border border-sage/20">
                <div className="text-center">
                  <h4 className="font-medium text-forest">Don Ollsin</h4>
                  <p className="text-sm text-leaf/80">Herbal Elder, Tree Whisperer</p>
                  <p className="text-sm text-leaf/60 mt-1">MA in Environmental Education and Communication</p>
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