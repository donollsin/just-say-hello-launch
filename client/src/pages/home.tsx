import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OnboardingTutorial, useOnboardingTutorial } from "@/components/onboarding-tutorial";
import { Sprout, Heart, Settings, Gift, Camera, Users, Crown, Leaf, Calendar, HelpCircle, GraduationCap } from "lucide-react";
import { getMembershipStatus, enableDemoAccess } from "@/lib/membership";
import logoImagePath from "@assets/A6FDE0F0-7E76-4AE5-B215-88F13F6113AC_1752185938825.png";

export default function Home() {
  const membershipStatus = getMembershipStatus();
  const demoMembershipActive = localStorage.getItem('demoMembership') === 'active';
  const { isOpen, startTutorial, closeTutorial, completeTutorial } = useOnboardingTutorial();

  const handleDemoAccess = () => {
    enableDemoAccess();
    window.location.href = '/community';
  };
  
  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="px-4 pt-8 pb-6">
        <div className="max-w-md mx-auto text-center">
          <div className="w-48 h-48 flex items-center justify-center mx-auto mb-6">
            <img 
              src={logoImagePath} 
              alt="Just Say Hello to a Plant Today" 
              className="w-full h-full object-contain"
            />
          </div>
          
          <h1 className="font-nature text-3xl font-bold text-forest mb-3">
            EarthSong Movement
          </h1>
          <p className="text-lg text-leaf/70 mb-6 leading-relaxed">
            Collectively awakening humanity's conscious relationship with plants and connecting with a community of other plant lovers who honour plants as sentient beings.
          </p>
          
          <div className="space-y-3">
            <Link href="/plant-experience">
              <Button className="bg-forest hover:bg-forest/90 text-white px-8 py-3 text-lg font-semibold shadow-lg w-full">
                Plant Connection Experience
              </Button>
            </Link>
            
            <Link href="/membership">
              <Button variant="outline" className="border-forest text-forest hover:bg-forest hover:text-white px-8 py-3 text-lg font-semibold shadow-lg w-full">
                Join the Community
              </Button>
            </Link>

            {/* Course Invitation Button */}
            <Link href="/course-invitation">
              <Button className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white px-8 py-3 text-lg font-semibold shadow-lg w-full transform hover:scale-105 transition-all duration-200">
                <GraduationCap className="w-5 h-5 mr-2" />
                Discover Plant Wisdom Courses
              </Button>
            </Link>

            {/* Tutorial Button */}
            <Button 
              onClick={() => startTutorial()}
              variant="outline" 
              className="border-sage text-sage hover:bg-sage hover:text-white px-8 py-3 text-sm font-medium shadow-lg w-full"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              How EarthSong Works
            </Button>
            
            {/* Demo Access for Testers */}
            {!membershipStatus.isActive && !membershipStatus.isDemoAccess && (
              <Button 
                onClick={handleDemoAccess}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-8 py-3 text-lg font-semibold shadow-lg w-full"
              >
                <Crown className="w-5 h-5 mr-2" />
                Try Demo Access
              </Button>
            )}
            
            {/* Demo Access Active State */}
            {membershipStatus.isDemoAccess && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <Crown className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-800">Demo Access Active</span>
                </div>
                <p className="text-xs text-amber-700 text-center mb-3">
                  You can now access community features. Join as a member for full benefits.
                </p>
                <div className="flex space-x-2">
                  <Link href="/community" className="flex-1">
                    <Button size="sm" className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                      View Community
                    </Button>
                  </Link>
                  <Link href="/membership" className="flex-1">
                    <Button size="sm" variant="outline" className="w-full border-amber-600 text-amber-600 hover:bg-amber-600 hover:text-white">
                      Upgrade
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Sections */}
      <section className="px-4 pb-8">
        <div className="max-w-md mx-auto space-y-4">
          
          {/* Challenge Overview */}
          <Link href="/challenge">
            <Card className="cursor-pointer hover:shadow-md transition-shadow border-sage/20">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-forest/10 rounded-full flex items-center justify-center">
                    <Sprout className="w-6 h-6 text-forest" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-nature text-lg font-semibold text-forest">Challenge Overview</h3>
                    <p className="text-sm text-leaf/60">Track your 3-day plant connection journey</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Daily Greeting */}
          <Link href="/daily-greeting">
            <Card className="cursor-pointer hover:shadow-md transition-shadow border-sage/20">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-sage/20 rounded-full flex items-center justify-center">
                    <Camera className="w-6 h-6 text-sage" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-nature text-lg font-semibold text-forest">Daily Greeting</h3>
                    <p className="text-sm text-leaf/60">Connect with plants through mindful photography</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Gallery */}
          <Link href="/gallery">
            <Card className="cursor-pointer hover:shadow-md transition-shadow border-sage/20">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center">
                    <Heart className="w-6 h-6 text-rose-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-nature text-lg font-semibold text-forest">Your Garden Gallery</h3>
                    <p className="text-sm text-leaf/60">View your collection of plant connections</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Community Access - Members Only */}
          {membershipStatus.isActive && (
            <>
              <Link href="/community">
                <Card className="cursor-pointer hover:shadow-md transition-shadow border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-nature text-lg font-semibold text-forest">Plant Community</h3>
                          <Crown className="w-4 h-4 text-amber-600" />
                        </div>
                        <p className="text-sm text-leaf/60">Connect with fellow plant lovers worldwide</p>
                        <p className="text-xs text-amber-700 mt-1">Member Access</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Plant Communication Calendar - Members Only */}
              <Link href="/plant-calendar">
                <Card className="cursor-pointer hover:shadow-md transition-shadow border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-nature text-lg font-semibold text-emerald-700">Plant Communication Calendar</h3>
                          <Crown className="w-4 h-4 text-emerald-600" />
                        </div>
                        <p className="text-sm text-emerald-600/80">Post availability & confirm meetings directly</p>
                        <p className="text-xs text-emerald-700 mt-1">Member Access</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </>
          )}

          {/* Support Mission */}
          <Link href="/donate">
            <Card className="cursor-pointer hover:shadow-md transition-shadow border-sage/20">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <Gift className="w-6 h-6 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-nature text-lg font-semibold text-forest">Support Our Mission</h3>
                    <p className="text-sm text-leaf/60">Help us grow the movement of plant connection</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Settings */}
          <Link href="/settings">
            <Card className="cursor-pointer hover:shadow-md transition-shadow border-sage/20">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                    <Settings className="w-6 h-6 text-slate-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-nature text-lg font-semibold text-forest">Settings</h3>
                    <p className="text-sm text-leaf/60">Customize your experience and preferences</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>




        </div>
      </section>

      {/* About Section */}
      <section className="px-4 pb-8">
        <div className="max-w-md mx-auto">
          <Card className="bg-sage/10 border-sage/20">
            <CardContent className="p-6">
              <h3 className="font-nature text-lg font-semibold text-forest mb-3">About EarthSong</h3>
              <p className="text-sm text-leaf/70 leading-relaxed mb-4">
                A movement rooted in attunement, reverence, and the sacred presence of the living world. 
                Through simple practices of connection, we remember our kinship with the plant kingdom.
              </p>
              <h3 className="font-nature text-lg text-forest">
                <span className="font-semibold">Don Ollsin</span>, Herbal Elder, Tree Whisperer, M.A. Environmental Education & Communication
              </h3>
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