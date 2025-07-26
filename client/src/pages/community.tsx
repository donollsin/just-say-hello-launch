import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { ReflectionComments } from "@/components/reflection-comments";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  Globe, 
  MapPin, 
  Leaf, 
  Heart, 
  Calendar, 
  MessageSquare, 
  Crown,
  ArrowLeft,
  Search,
  ChevronDown
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getMembershipStatus, requireMembership } from "@/lib/membership";
import type { PlantGreeting } from "@/types/index";

export default function Community() {
  const [, setLocation] = useLocation();
  const [selectedGreeting, setSelectedGreeting] = useState<PlantGreeting | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const membershipStatus = getMembershipStatus();

  // Redirect non-members
  useEffect(() => {
    if (!membershipStatus.isActive) {
      setLocation("/membership");
    }
  }, [membershipStatus.isActive, setLocation]);

  // Fetch community greetings
  const { data: communityGreetings = [], isLoading: communityLoading } = useQuery({
    queryKey: ['/api/community-greetings'],
    enabled: membershipStatus.isActive
  });

  if (!membershipStatus.isActive) {
    return null; // Will redirect to membership
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Filter and paginate greetings
  const filteredGreetings = communityGreetings.filter((greeting: PlantGreeting) => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      greeting.plantName?.toLowerCase().includes(query) ||
      greeting.locationName?.toLowerCase().includes(query) ||
      greeting.reflection?.toLowerCase().includes(query)
    );
  });

  const displayedGreetings = showAll ? filteredGreetings : filteredGreetings.slice(0, 10);
  const hasMoreGreetings = filteredGreetings.length > 10;

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />
      
      <div className="max-w-md mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h1 className="font-nature text-xl font-bold text-forest">Plant Community</h1>
              <div className="flex items-center space-x-2 text-sm text-amber-700">
                <Crown className="w-3 h-3" />
                <span>Member Access</span>
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/")}
            className="border-sage/30 text-sage hover:bg-sage/10"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Home
          </Button>
        </div>

        {/* Welcome Message */}
        <Card className="mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
          <CardContent className="p-4">
            <h2 className="font-nature text-lg font-semibold text-forest mb-2">
              Welcome to the Community!
            </h2>
            <p className="text-sm text-leaf/80 leading-relaxed">
              Connect with fellow plant lovers from around the world. Explore shared reflections, 
              comment on meaningful moments, and discover the beautiful connections others have made with nature.
            </p>
          </CardContent>
        </Card>

        {/* Community Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="border-sage/20">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Globe className="w-5 h-5 text-forest" />
              </div>
              <div className="font-semibold text-forest">{communityGreetings.length}</div>
              <div className="text-xs text-leaf/60">Shared Reflections</div>
            </CardContent>
          </Card>
          <Card className="border-sage/20">
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <MessageSquare className="w-5 h-5 text-forest" />
              </div>
              <div className="font-semibold text-forest">Active</div>
              <div className="text-xs text-leaf/60">Community</div>
            </CardContent>
          </Card>
        </div>

        {/* Community Greetings */}
        <Card className="border-sage/20">
          <CardContent className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Leaf className="w-5 h-5 text-forest" />
              <h3 className="font-nature text-lg font-semibold text-forest">
                Recent Plant Connections
              </h3>
            </div>

            {/* Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-sage" />
              <Input
                placeholder="Search plants, locations, or reflections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-sage/30 focus:border-forest"
              />
            </div>

            {communityLoading ? (
              <div className="text-center py-8 text-leaf/60">
                Loading community reflections...
              </div>
            ) : communityGreetings.length === 0 ? (
              <div className="text-center py-8">
                <Leaf className="w-8 h-8 mx-auto mb-3 text-sage/50" />
                <p className="text-leaf/60 text-sm">
                  No community reflections yet. Be the first to share!
                </p>
              </div>
            ) : filteredGreetings.length === 0 ? (
              <div className="text-center py-8">
                <Search className="w-8 h-8 mx-auto mb-3 text-sage/50" />
                <p className="text-leaf/60 text-sm">
                  No connections found matching "{searchQuery}"
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedGreetings.map((greeting: PlantGreeting) => (
                  <Card 
                    key={greeting.id}
                    className="cursor-pointer hover:shadow-md transition-shadow border-sage/10"
                    onClick={() => setSelectedGreeting(greeting)}
                  >
                    <CardContent className="p-4">
                      <div className="flex space-x-3">
                        {greeting.photoPath && (
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                              src={greeting.photoPath}
                              alt={`Plant connection`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <Leaf className="w-3 h-3 text-forest flex-shrink-0" />
                            <span className="text-xs font-medium text-forest truncate">
                              {greeting.plantName || `Plant ${greeting.plantNumber}`}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 mb-2">
                            <MapPin className="w-3 h-3 text-sage flex-shrink-0" />
                            <span className="text-xs text-leaf/70 truncate">
                              {greeting.locationName}
                            </span>
                          </div>
                          <p className="text-sm text-leaf/80 line-clamp-2 mb-2">
                            {greeting.reflection}
                          </p>
                          <div className="flex items-center justify-between text-xs text-leaf/50">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-3 h-3" />
                              <span>Day {greeting.day}</span>
                            </div>
                            <span>{formatDate(greeting.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {/* More Button */}
                {hasMoreGreetings && !showAll && (
                  <div className="text-center pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAll(true)}
                      className="border-sage/30 text-sage hover:bg-sage/10"
                    >
                      <ChevronDown className="w-4 h-4 mr-1" />
                      Show {filteredGreetings.length - 10} more connections
                    </Button>
                  </div>
                )}
                
                {/* Show Less Button */}
                {showAll && hasMoreGreetings && (
                  <div className="text-center pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAll(false)}
                      className="border-sage/30 text-sage hover:bg-sage/10"
                    >
                      Show less
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Plant Communication Calendar Feature Highlight */}
        <Card className="mt-6 mb-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <h3 className="font-nature text-lg font-semibold text-emerald-700">
                Plant Communication Calendar
              </h3>
            </div>
            <p className="text-sm text-emerald-700/80 leading-relaxed mb-3">
              Connect directly with other members to discuss your plant communication experiences. 
              Post your availability or confirm meetings with fellow plant lovers to share insights, 
              successes, and learn together about plant consciousness.
            </p>
            <div className="text-xs text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full inline-block">
              Schedule meetings • Auto-generated links • Direct member connections
            </div>
          </CardContent>
        </Card>

        {/* Quick Access Links */}
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full border-sage/30 text-sage hover:bg-sage/10"
            onClick={() => setLocation("/gallery")}
          >
            <Heart className="w-4 h-4 mr-2" />
            View Your Garden Gallery
          </Button>
          <Button
            onClick={() => setLocation('/plant-calendar')}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-medium"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Plant Communication Calendar
          </Button>
          <Button
            variant="outline"
            className="w-full border-forest/30 text-forest hover:bg-forest/10"
            onClick={() => setLocation("/daily-greeting")}
          >
            <Leaf className="w-4 h-4 mr-2" />
            Share a New Plant Connection
          </Button>
        </div>
      </div>

      {/* Greeting Detail Modal with Comments */}
      {selectedGreeting && (
        <Dialog open={!!selectedGreeting} onOpenChange={() => setSelectedGreeting(null)}>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-forest font-nature">
                Community Plant Connection
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="text-sm text-leaf/70">
                <div className="flex items-center space-x-2 mb-2">
                  <MapPin className="w-4 h-4 text-sage" />
                  <span>{selectedGreeting.locationName}</span>
                </div>
                <div className="flex items-center space-x-2 mb-3">
                  <Calendar className="w-4 h-4 text-sage" />
                  <span>Day {selectedGreeting.day} • Plant {selectedGreeting.plantNumber}</span>
                </div>
              </div>
              
              {selectedGreeting.photoPath && (
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img
                    src={selectedGreeting.photoPath}
                    alt={`Plant ${selectedGreeting.plantNumber} from day ${selectedGreeting.day}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              {selectedGreeting.reflection && (
                <ReflectionComments 
                  greetingId={selectedGreeting.id} 
                  reflection={selectedGreeting.reflection}
                />
              )}
              
              <div className="text-center">
                <p className="text-xs text-leaf/60">
                  Shared by a fellow plant lover • {formatDate(selectedGreeting.createdAt)}
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}