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

  // Sample demo data for testing
  const demoGreetings: PlantGreeting[] = [
    {
      id: "demo-1",
      day: 1,
      plantNumber: 1,
      plantName: "Japanese Maple",
      photoPath: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "This beautiful Japanese maple spoke to me today. Its red leaves seem to hold ancient wisdom, and I felt a deep sense of peace sitting beneath its branches.",
      locationName: "Zen Garden, Portland",
      createdAt: "2025-01-25T10:30:00Z"
    },
    {
      id: "demo-2", 
      day: 2,
      plantNumber: 1,
      plantName: "Peace Lily",
      photoPath: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "My indoor peace lily has been my meditation companion for months. Today I noticed how its white blooms seem to glow with inner light. It reminds me to find stillness.",
      locationName: "Home Office",
      createdAt: "2025-01-24T14:15:00Z"
    },
    {
      id: "demo-3",
      day: 1,
      plantNumber: 2,
      plantName: "Ancient Oak",
      photoPath: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "Standing next to this 200-year-old oak, I felt connected to generations past. Its massive trunk and sprawling canopy made me feel both small and part of something eternal.",
      locationName: "Central Park, NYC",
      createdAt: "2025-01-23T16:45:00Z"
    },
    {
      id: "demo-4",
      day: 3,
      plantNumber: 1,
      plantName: "Sunflower",
      photoPath: "https://images.unsplash.com/photo-1597848212624-e19eb8b1e6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "This towering sunflower in my neighbor's garden always turns toward the light. Today it reminded me to keep reaching for what brings me joy, no matter how far it seems.",
      locationName: "Community Garden",
      createdAt: "2025-01-22T08:20:00Z"
    },
    {
      id: "demo-5",
      day: 2,
      plantNumber: 2,
      plantName: "Lavender Bush",
      photoPath: "https://images.unsplash.com/photo-1622318707490-e9c94f6d7f4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "The scent of this lavender instantly calms my nervous system. I spent time breathing deeply beside it, feeling my anxiety melt away with each purple bloom I touched.",
      locationName: "Herb Garden, Berkeley",
      createdAt: "2025-01-21T17:30:00Z"
    },
    {
      id: "demo-6",
      day: 1,
      plantNumber: 3,
      plantName: "Weeping Willow",
      photoPath: "https://images.unsplash.com/photo-1520637836862-4d197d17c11a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "Sitting beneath this graceful willow by the pond, I felt held by its drooping branches. The gentle rustle of leaves created a natural symphony that brought tears of gratitude.",
      locationName: "Riverside Park",
      createdAt: "2025-01-20T19:00:00Z"
    },
    {
      id: "demo-7",
      day: 3,
      plantNumber: 2,
      plantName: "Rose Garden",
      photoPath: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "Among dozens of roses, one deep red bloom caught my attention. Despite the thorns, I felt its message about beauty requiring protection and the courage to be vulnerable.",
      locationName: "Botanical Gardens",
      createdAt: "2025-01-19T12:10:00Z"
    },
    {
      id: "demo-8",
      day: 2,
      plantNumber: 3,
      plantName: "Pine Tree",
      photoPath: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "This tall pine stands strong despite winter winds. Touching its rough bark, I felt its resilience and determination. It reminded me of my own ability to weather life's storms.",
      locationName: "Mountain Trail, Colorado",
      createdAt: "2025-01-18T11:25:00Z"
    },
    {
      id: "demo-9",
      day: 1,
      plantNumber: 4,
      plantName: "Fiddle Leaf Fig",
      photoPath: "https://images.unsplash.com/photo-1545239705-1564e58b9e4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "My fiddle leaf fig has grown so tall this year. Each large leaf is unique, and today I appreciated how it purifies not just air but also my living space's energy.",
      locationName: "Living Room",
      createdAt: "2025-01-17T15:40:00Z"
    },
    {
      id: "demo-10",
      day: 3,
      plantNumber: 3,
      plantName: "Cherry Blossom Tree",
      photoPath: "https://images.unsplash.com/photo-1522383225653-ed111181a951?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "Though the cherry blossoms have fallen, the tree's bare branches hold promise. I felt the cycle of seasons and the beauty in both bloom and dormancy.",
      locationName: "Japanese Garden",
      createdAt: "2025-01-16T13:55:00Z"
    },
    {
      id: "demo-11",
      day: 2,
      plantNumber: 4,
      plantName: "Eucalyptus Tree",
      photoPath: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "The medicinal scent of eucalyptus cleared both my sinuses and my mind. I felt its healing properties and remembered how indigenous peoples have honored plant medicine for millennia.",
      locationName: "Hiking Trail, California",
      createdAt: "2025-01-15T09:15:00Z"
    },
    {
      id: "demo-12",
      day: 1,
      plantNumber: 5,
      plantName: "Succulent Garden",
      photoPath: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
      reflection: "This collection of succulents amazed me with their water-storing wisdom. Each one has adapted perfectly to survive with minimal resources - a lesson in resilience and self-sufficiency.",
      locationName: "Desert Garden, Arizona",
      createdAt: "2025-01-14T16:20:00Z"
    }
  ];

  // Fetch community greetings or use demo data
  const { data: fetchedGreetings = [], isLoading: communityLoading } = useQuery({
    queryKey: ['/api/community-greetings'],
    enabled: !membershipStatus.isDemoAccess && membershipStatus.isActive
  });

  const communityGreetings: PlantGreeting[] = membershipStatus.isDemoAccess ? demoGreetings : fetchedGreetings;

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
        {/* Demo Access Banner for non-members */}
        {membershipStatus.isDemoAccess && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4 mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <Crown className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-medium text-amber-800">Demo Access Active</span>
            </div>
            <p className="text-xs text-amber-700">
              You're viewing community features as a tester. Join as a member for full access and to share your own connections.
            </p>
          </div>
        )}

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