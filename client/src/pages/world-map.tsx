import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Map, Marker } from "pigeon-maps";
import { ArrowLeft, MapPin, Leaf, Users, Globe, X, Calendar, MessageCircle, User, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useLocation } from "wouter";

interface MapGreeting {
  id: number;
  latitude: number;
  longitude: number;
  plantName: string;
  locationName: string;
  day: number;
  reflection?: string;
  userName: string;
  userBio?: string;
  userId?: number;
  createdAt: string;
}

export default function WorldMap() {
  const [, setLocation] = useLocation();
  const [mapCenter, setMapCenter] = useState<[number, number]>([20, 0]); // World center
  const [mapZoom, setMapZoom] = useState(2);
  const [selectedGreeting, setSelectedGreeting] = useState<MapGreeting | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: mapData = [], isLoading } = useQuery({
    queryKey: ['/api/map-data'],
    queryFn: async () => {
      const response = await fetch('/api/map-data');
      if (!response.ok) {
        throw new Error('Failed to fetch map data');
      }
      return response.json() as Promise<MapGreeting[]>;
    }
  });

  // Get user's location for centering map
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
          setMapZoom(6);
        },
        () => {
          // Fallback to world view if location access denied
          setMapCenter([20, 0]);
          setMapZoom(2);
        }
      );
    }
  }, []);

  const handleMarkerClick = (greeting: MapGreeting) => {
    console.log('Plant marker clicked:', greeting.plantName, greeting.userName);
    setSelectedGreeting(greeting);
    setIsDialogOpen(true);
    // Center map on clicked location
    setMapCenter([greeting.latitude, greeting.longitude]);
    setMapZoom(10);
  };

  // Query for user's other greetings when dialog opens
  const { data: userGreetings = [] } = useQuery({
    queryKey: ['/api/users', selectedGreeting?.userId, 'greetings'],
    enabled: !!selectedGreeting?.userId,
    queryFn: async () => {
      if (!selectedGreeting?.userId) return [];
      const response = await fetch(`/api/users/${selectedGreeting.userId}/greetings`);
      if (!response.ok) throw new Error('Failed to fetch user greetings');
      return response.json();
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage/10 via-white to-earth/5">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button 
            onClick={() => setLocation("/")}
            variant="ghost" 
            size="sm"
            className="text-forest hover:bg-sage/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="font-nature text-xl font-bold text-forest">Plant Connection Map</h1>
            <p className="text-sm text-leaf/60">{mapData.length} shared greetings worldwide</p>
          </div>
          <div className="w-16"></div> {/* Spacer for centering */}
        </div>

        {/* Map Statistics */}
        <Card className="shadow-sm border-sage/10 mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Globe className="w-5 h-5 text-forest" />
                <h2 className="font-nature text-lg font-semibold text-forest">
                  Global Plant Network
                </h2>
              </div>
              <div className="flex items-center space-x-4 text-sm text-leaf/70">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                  <span>Plant Greetings</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-sage/5 rounded-lg">
                <div className="text-lg font-semibold text-forest">{mapData.length}</div>
                <div className="text-xs text-leaf/60">Total Greetings</div>
              </div>
              <div className="p-3 bg-earth/5 rounded-lg">
                <div className="text-lg font-semibold text-forest">
                  {new Set(mapData.map(g => g.locationName?.split(',').pop()?.trim())).size}
                </div>
                <div className="text-xs text-leaf/60">Countries</div>
              </div>
              <div className="p-3 bg-sage/5 rounded-lg">
                <div className="text-lg font-semibold text-forest">
                  {new Set(mapData.map(g => g.plantName)).size}
                </div>
                <div className="text-xs text-leaf/60">Plant Types</div>
              </div>
              <div className="p-3 bg-earth/5 rounded-lg">
                <div className="text-lg font-semibold text-forest">3</div>
                <div className="text-xs text-leaf/60">Challenge Days</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interactive Map */}
        <Card className="shadow-sm border-sage/10">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center space-x-2 text-forest">
              <MapPin className="w-5 h-5" />
              <span>Interactive Plant Greeting Map</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="h-96 flex items-center justify-center bg-sage/5">
                <div className="text-center text-leaf/60">
                  <Globe className="w-8 h-8 animate-spin mx-auto mb-2" />
                  <p>Loading plant connections...</p>
                </div>
              </div>
            ) : (
              <div className="h-96 md:h-[500px] relative overflow-hidden rounded-b-lg bg-gradient-to-b from-blue-50 to-green-50">
                {/* Simple Grid-Based World Map View */}
                <div className="w-full h-full relative">
                  {/* World regions as background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-green-50 to-blue-100 opacity-60"></div>
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIyIiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KICA8L3N2Zz4=')] opacity-30"></div>
                  
                  {/* Plant greetings as clickable cards */}
                  <div className="absolute inset-0 p-4 overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mapData.map((greeting) => (
                        <button
                          key={greeting.id}
                          onClick={() => {
                            console.log('Card clicked:', greeting.userName, greeting.locationName);
                            handleMarkerClick(greeting);
                          }}
                          className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg border border-sage/20 hover:shadow-xl hover:scale-105 transition-all duration-200 text-left group"
                        >
                          <div className="flex items-start space-x-3">
                            <div className="w-10 h-10 bg-green-600 rounded-full border-2 border-white shadow-md flex items-center justify-center group-hover:bg-green-700 transition-colors">
                              <Leaf className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-forest text-sm truncate">
                                {greeting.userName || 'Plant Lover'}
                              </div>
                              <div className="text-xs text-leaf/70 truncate">
                                {greeting.locationName}
                              </div>
                              <div className="text-xs text-sage/60 mt-1">
                                Day {greeting.day} • {greeting.createdAt ? new Date(greeting.createdAt).toLocaleDateString() : 'Recent'}
                              </div>
                              {greeting.reflection && (
                                <div className="text-xs text-forest/60 mt-2 line-clamp-2">
                                  "{greeting.reflection.substring(0, 80)}..."
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Map Instructions */}
        <Card className="shadow-sm border-sage/10 mt-6 bg-gradient-to-r from-sage/5 to-earth/5">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Users className="w-5 h-5 text-forest mt-0.5" />
              <div>
                <h3 className="font-medium text-forest mb-1">Interactive Plant Map</h3>
                <p className="text-xs text-leaf/70 leading-relaxed">
                  Press and hold on any green plant icon to see who shared it and explore their plant connection journey. 
                  When you greet a plant, you can choose to share your location and join this global network of plant lovers.
                  Your exact location is approximate for privacy.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test area for debugging */}
        {mapData.length > 0 && (
          <Card className="shadow-sm border-green-200 mt-4 bg-green-50">
            <CardContent className="p-4">
              <h3 className="font-medium text-green-800 mb-2">Test Plant Connection</h3>
              <div className="space-y-2">
                {mapData.slice(0, 3).map((greeting) => (
                  <button
                    key={greeting.id}
                    onClick={() => {
                      console.log('Test button clicked for:', greeting.userName);
                      handleMarkerClick(greeting);
                    }}
                    className="w-full text-left p-3 bg-white rounded border hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                        <Leaf className="w-3 h-3 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">{greeting.userName}</div>
                        <div className="text-xs text-gray-600">{greeting.locationName} • Day {greeting.day}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Interactive Plant Greeting Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedGreeting && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2 text-forest">
                  <Leaf className="w-5 h-5" />
                  <span>{selectedGreeting.plantName || 'Plant Greeting'}</span>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* User Info */}
                <div className="flex items-start space-x-4 p-4 bg-sage/5 rounded-lg">
                  <div className="w-12 h-12 bg-forest/10 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-forest" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-forest">{selectedGreeting.userName}</h3>
                    {selectedGreeting.userBio && (
                      <p className="text-sm text-leaf/80 mt-1">{selectedGreeting.userBio}</p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-xs text-leaf/60">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{selectedGreeting.locationName}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(selectedGreeting.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-earth/20 text-forest border-forest/20">
                    Day {selectedGreeting.day}
                  </Badge>
                </div>

                {/* Plant Reflection */}
                {selectedGreeting.reflection && (
                  <div className="p-4 bg-earth/5 rounded-lg">
                    <h4 className="font-medium text-forest mb-2 flex items-center space-x-2">
                      <MessageCircle className="w-4 h-4" />
                      <span>Plant Connection Reflection</span>
                    </h4>
                    <p className="text-sm text-leaf leading-relaxed">
                      "{selectedGreeting.reflection}"
                    </p>
                  </div>
                )}

                <Separator />

                {/* User's Other Plant Greetings */}
                <div>
                  <h4 className="font-medium text-forest mb-3 flex items-center space-x-2">
                    <Heart className="w-4 h-4" />
                    <span>{selectedGreeting.userName}'s Plant Journey ({userGreetings.length} greetings)</span>
                  </h4>
                  
                  {userGreetings.length > 0 ? (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {userGreetings.map((greeting: any) => (
                        <div key={greeting.id} className="flex items-center space-x-3 p-2 bg-white/50 rounded">
                          <Badge variant="outline" className="text-xs">
                            Day {greeting.day}
                          </Badge>
                          <div className="flex-1">
                            <span className="text-sm font-medium text-forest">
                              {greeting.plantName || `Plant ${greeting.plantNumber}`}
                            </span>
                            {greeting.locationName && (
                              <span className="text-xs text-leaf/60 ml-2">• {greeting.locationName}</span>
                            )}
                          </div>
                          <span className="text-xs text-leaf/50">
                            {formatDate(greeting.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-leaf/60 italic">
                      This is {selectedGreeting.userName}'s first shared plant greeting!
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}