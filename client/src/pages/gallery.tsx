import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { NavigationHeader } from '@/components/navigation-header';
import { ReflectionComments } from '@/components/reflection-comments';
import { Heart, ArrowLeft, MapPin, Loader2, Calendar, MessageSquare, Users, Globe, Leaf } from 'lucide-react';
import type { PlantGreeting } from '@/types';
import { useQuery } from '@tanstack/react-query';

interface UserLocation {
  latitude: number;
  longitude: number;
  city?: string;
  country?: string;
}

export default function Gallery() {
  const [, setLocation] = useLocation();
  const { state } = useLocalStorage();
  const [selectedGreeting, setSelectedGreeting] = useState<PlantGreeting | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showCommunityMap, setShowCommunityMap] = useState(false);
  const [mapCenter, setMapCenter] = useState<{lat: number, lng: number} | null>(null);

  const greetings = state.greetings || [];

  // Fetch community greetings from the database
  const { data: communityGreetings = [], isLoading: communityLoading } = useQuery({
    queryKey: ['/api/community-greetings'],
    queryFn: async () => {
      const response = await fetch('/api/community-greetings');
      if (!response.ok) {
        throw new Error('Failed to fetch community greetings');
      }
      return response.json();
    }
  });

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    console.log('Getting current location...');
    setLocationLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      console.log('Geolocation not supported');
      setLocationError('Geolocation is not supported by this browser');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        console.log('Location received:', position.coords);
        const { latitude, longitude } = position.coords;
        setUserLocation({ latitude, longitude });
        
        // Try to get location name from reverse geocoding
        try {
          console.log('Attempting reverse geocoding...');
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const data = await response.json();
          console.log('Reverse geocoding data:', data);
          
          setUserLocation({
            latitude,
            longitude,
            city: data.city || data.locality,
            country: data.countryName
          });
        } catch (error) {
          console.log('Could not get location name:', error);
          // Keep the coordinates even if reverse geocoding fails
        }
        
        setLocationLoading(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        let errorMessage = 'Unable to access your location.';
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access was denied. Please enable location permissions in your browser.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Please try again.';
            break;
        }
        
        setLocationError(errorMessage);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000, // Increased timeout to 15 seconds
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  console.log("Gallery debug:", {
    totalGreetings: greetings.length,
    greetings: greetings.map(g => ({
      day: g.day,
      plantNumber: g.plantNumber,
      hasPhoto: !!g.photoPath,
      hasReflection: !!g.reflection
    })),
    rawGreetings: greetings
  });

  // Group greetings by day
  const groupedGreetings = greetings.reduce((acc, greeting) => {
    if (!acc[greeting.day]) {
      acc[greeting.day] = [];
    }
    acc[greeting.day].push(greeting);
    return acc;
  }, {} as Record<number, PlantGreeting[]>);

  console.log("Gallery conditional check:", greetings.length === 0 ? "SHOWING EMPTY" : "SHOWING GREETINGS");
  console.log("Grouped greetings:", groupedGreetings);
  console.log("Object.entries(groupedGreetings):", Object.entries(groupedGreetings));

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />

      <div className="max-w-md mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/challenge')}
            className="text-forest"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="font-nature text-xl font-bold text-forest">Your Garden</h1>
            <p className="text-sm text-leaf/60">{greetings.length} plant greetings</p>
            <p className="text-xs text-sage/80 mt-1">Your reflections are saved locally and remain private</p>
          </div>
          <div className="w-16"></div> {/* Spacer for centering */}
        </div>

        {/* Map Section */}
        <Card className="shadow-sm border-sage/10 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Globe className="w-5 h-5 text-forest" />
                <h2 className="font-nature text-lg font-semibold text-forest">
                  Plant Connection Map
                </h2>
              </div>
              <div className="flex items-center space-x-3 text-sm text-leaf/70">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>You</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Leaf className="w-4 h-4 text-green-600" />
                  <span>Community</span>
                </div>
              </div>
            </div>
            
            {locationLoading ? (
              <div className="flex items-center justify-center py-8 text-leaf/60">
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                <span>Finding your location...</span>
              </div>
            ) : locationError ? (
              <div className="text-center py-8">
                <p className="text-leaf/60 text-sm mb-4">{locationError}</p>
                <Button 
                  onClick={getCurrentLocation}
                  variant="outline"
                  className="border-sage/30"
                >
                  Try Again
                </Button>
              </div>
            ) : userLocation ? (
              <div className="space-y-4">
                {communityLoading ? (
                  <div className="flex items-center justify-center py-8 text-leaf/60">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    <span>Loading community greetings...</span>
                  </div>
                ) : (
                  <>
                    <div className="bg-sage/10 rounded-lg p-4">
                      <div className="text-center">
                        <div className="flex items-center justify-center space-x-2 mb-2">
                          <Users className="w-5 h-5 text-forest" />
                          <p className="text-forest font-medium">
                            Plant Connection Community
                          </p>
                        </div>
                        <p className="text-sm text-leaf/60">
                          You are in {userLocation.city && userLocation.country 
                            ? `${userLocation.city}, ${userLocation.country}`
                            : 'your current location'
                          } • {communityGreetings.length} shared greetings worldwide
                        </p>
                      </div>
                    </div>
                    
                    {/* Interactive Map with Custom Markers */}
                    <div className="w-full h-80 rounded-lg overflow-hidden border border-sage/20 relative">
                      {(() => {
                        // Create bounding box that includes user location and nearby community greetings
                        const nearbyGreetings = communityGreetings.filter(g => 
                          Math.abs(parseFloat(g.latitude) - userLocation.latitude) < 0.5 && 
                          Math.abs(parseFloat(g.longitude) - userLocation.longitude) < 0.5
                        );
                        
                        const allLatitudes = [userLocation.latitude, ...nearbyGreetings.map(g => parseFloat(g.latitude))];
                        const allLongitudes = [userLocation.longitude, ...nearbyGreetings.map(g => parseFloat(g.longitude))];
                        
                        // Use mapCenter if set, otherwise use bounding box
                        let minLat, maxLat, minLon, maxLon;
                        
                        if (mapCenter) {
                          // Center on specific location with smaller zoom
                          const zoom = 0.005;
                          minLat = mapCenter.lat - zoom;
                          maxLat = mapCenter.lat + zoom;
                          minLon = mapCenter.lng - zoom;
                          maxLon = mapCenter.lng + zoom;
                        } else {
                          // Use bounding box for all locations
                          minLat = Math.min(...allLatitudes) - 0.02;
                          maxLat = Math.max(...allLatitudes) + 0.02;
                          minLon = Math.min(...allLongitudes) - 0.02;
                          maxLon = Math.max(...allLongitudes) + 0.02;
                        }
                        
                        // Create custom markers with onclick handlers
                        const mapId = "community-map-" + Date.now();
                        
                        return (
                          <div className="relative w-full h-full">
                            <iframe
                              id={mapId}
                              src={`https://www.openstreetmap.org/export/embed.html?bbox=${minLon},${minLat},${maxLon},${maxLat}&layer=mapnik`}
                              width="100%"
                              height="100%"
                              style={{ border: 0 }}
                              title="Your Location and Community Plant Greetings"
                              allowFullScreen
                            />
                            
                            {/* Custom overlay markers */}
                            <div className="absolute inset-0 pointer-events-none">
                              {/* User location marker */}
                              <div 
                                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer z-10"
                                style={{
                                  left: `${((userLocation.longitude - minLon) / (maxLon - minLon)) * 100}%`,
                                  top: `${((maxLat - userLocation.latitude) / (maxLat - minLat)) * 100}%`
                                }}
                                title="Your Location"
                              >
                                <div className="bg-blue-600 rounded-full p-1 shadow-lg border-2 border-white">
                                  <MapPin className="w-4 h-4 text-white" />
                                </div>
                              </div>
                              
                              {/* Community greeting markers */}
                              {nearbyGreetings.map((greeting) => (
                                <div
                                  key={greeting.id}
                                  className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer z-10 hover:scale-110 transition-transform"
                                  style={{
                                    left: `${((parseFloat(greeting.longitude) - minLon) / (maxLon - minLon)) * 100}%`,
                                    top: `${((maxLat - parseFloat(greeting.latitude)) / (maxLat - minLat)) * 100}%`
                                  }}
                                  onClick={() => setSelectedGreeting(greeting)}
                                  title={`${greeting.locationName} - Day ${greeting.day}, Plant ${greeting.plantNumber}`}
                                >
                                  <div className="bg-green-600 rounded-full p-1 shadow-lg border-2 border-white">
                                    <Leaf className="w-4 h-4 text-white" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                    
                    {/* Nearby Community Greetings List */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-forest flex items-center">
                        <Leaf className="w-4 h-4 mr-2 text-green-600" />
                        Nearby Community Greetings
                      </h3>
                      {(() => {
                        const nearbyGreetings = communityGreetings.filter(g => 
                          Math.abs(parseFloat(g.latitude) - userLocation.latitude) < 0.5 && 
                          Math.abs(parseFloat(g.longitude) - userLocation.longitude) < 0.5
                        );
                        
                        if (nearbyGreetings.length === 0) {
                          return (
                            <p className="text-xs text-leaf/60 italic">
                              No community greetings in your area yet. Be the first to share!
                            </p>
                          );
                        }
                        
                        return (
                          <div className="max-h-40 overflow-y-auto space-y-2">
                            {nearbyGreetings.slice(0, 5).map((greeting) => (
                              <div
                                key={greeting.id}
                                className="bg-sage/5 rounded-lg p-3 cursor-pointer hover:bg-sage/10 transition-colors"
                                onClick={() => {
                                  setSelectedGreeting(greeting);
                                  // Center map on the selected greeting
                                  setMapCenter({
                                    lat: parseFloat(greeting.latitude),
                                    lng: parseFloat(greeting.longitude)
                                  });
                                }}
                              >
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-medium text-forest">
                                      {greeting.locationName || 'Unknown Location'}
                                    </p>
                                    <p className="text-xs text-leaf/60">
                                      Day {greeting.day} • Plant {greeting.plantNumber}
                                    </p>
                                  </div>
                                  <Leaf className="w-4 h-4 text-green-600" />
                                </div>
                              </div>
                            ))}
                            {nearbyGreetings.length > 5 && (
                              <p className="text-xs text-leaf/60 text-center">
                                And {nearbyGreetings.length - 5} more nearby greetings...
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-leaf/60 text-sm mb-4">Enable location access to see your garden on the map</p>
                <Button 
                  onClick={getCurrentLocation}
                  className="bg-forest hover:bg-forest/90"
                >
                  Enable Location
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {greetings.length === 0 ? (
          <Card className="shadow-sm border-sage/10" data-testid="empty-gallery">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-sage/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-sage/50" />
              </div>
              <h3 className="font-nature text-lg font-semibold text-forest mb-2">
                Your garden awaits
              </h3>
              <p className="text-leaf/60 text-sm mb-4">
                Start greeting plants to see your beautiful collection here
              </p>
              <Button 
                onClick={() => setLocation("/daily-greeting")}
                className="bg-forest hover:bg-forest/90"
              >
                Greet Your First Plant
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div>
            {/* Gallery Persistence Info */}
            <Card className="shadow-sm border-sage/10 mb-6 bg-gradient-to-r from-sage/5 to-earth/5">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <Heart className="w-5 h-5 text-forest mt-0.5" />
                  <div>
                    <h3 className="font-medium text-forest mb-1">Your Personal Garden</h3>
                    <p className="text-xs text-leaf/70 leading-relaxed">
                      Your photos and reflections are stored privately on your device. They will remain here until you choose to "Start New Journey" from the completion page. You can revisit this gallery anytime to remember your plant connections.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="space-y-6" data-testid="gallery-content">
              {Object.entries(groupedGreetings)
                .sort(([a], [b]) => Number(b) - Number(a)) // Sort by day descending
                .map(([day, dayGreetings]) => (
                  <div key={day}>
                    <div className="flex items-center space-x-2 mb-3">
                      <Calendar className="w-4 h-4 text-sage" />
                      <h2 className="font-nature text-lg font-semibold text-forest">
                        Day {day}
                      </h2>
                      <span className="text-sm text-leaf/60">
                        {dayGreetings.length} plants
                      </span>
                    </div>

                    <div className="space-y-4 mb-6">
                      {dayGreetings
                        .sort((a, b) => a.plantNumber - b.plantNumber)
                        .map((greeting) => (
                          <Card 
                            key={greeting.id}
                            className="overflow-hidden border-sage/10"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
                              <div className="relative aspect-square md:aspect-auto">
                                {greeting.photoPath ? (
                                  <img
                                    src={greeting.photoPath}
                                    alt={`Plant ${greeting.plantNumber} from day ${greeting.day}`}
                                    className="w-full h-full object-cover rounded-lg"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-sage/10 flex items-center justify-center rounded-lg">
                                    <Heart className="w-8 h-8 text-sage/50" />
                                  </div>
                                )}
                                <div className="absolute top-2 left-2 bg-forest/80 backdrop-blur-sm rounded-full px-2 py-1">
                                  <span className="text-white text-xs font-medium">
                                    Plant {greeting.plantNumber}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="md:col-span-2 space-y-3">
                                <div className="flex items-center space-x-2">
                                  <MessageSquare className="w-4 h-4 text-forest" />
                                  <span className="text-sm font-medium text-forest">Your Reflection</span>
                                  <span className="text-xs text-leaf/60">
                                    {formatDate(greeting.createdAt)}
                                  </span>
                                </div>
                                
                                {greeting.reflection ? (
                                  <p className="text-leaf/80 text-sm leading-relaxed bg-sage/5 rounded-lg p-3">
                                    "{greeting.reflection}"
                                  </p>
                                ) : (
                                  <p className="text-leaf/50 text-sm italic">
                                    No reflection saved for this connection.
                                  </p>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Greeting Detail Modal */}
      {selectedGreeting && (
        <Dialog open={!!selectedGreeting} onOpenChange={() => setSelectedGreeting(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-forest font-nature">
                {selectedGreeting.locationName ? 'Community Plant Greeting' : `Day ${selectedGreeting.day} - Plant ${selectedGreeting.plantNumber}`}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {selectedGreeting.locationName && (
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
              )}
              
              {selectedGreeting.photoPath && (
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img
                    src={selectedGreeting.photoPath}
                    alt={`Plant ${selectedGreeting.plantNumber} from day ${selectedGreeting.day}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              {selectedGreeting.reflection && selectedGreeting.locationName ? (
                // Community greeting with comments
                <ReflectionComments 
                  greetingId={selectedGreeting.id} 
                  reflection={selectedGreeting.reflection}
                />
              ) : selectedGreeting.reflection ? (
                // Personal greeting - just show reflection
                <div className="bg-sage/5 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-forest" />
                    <span className="text-sm font-medium text-forest">Your Reflection</span>
                  </div>
                  <p className="text-sm text-leaf/80 leading-relaxed italic">
                    "{selectedGreeting.reflection}"
                  </p>
                </div>
              ) : null}
              
              <div className="text-center">
                <p className="text-xs text-leaf/60">
                  {selectedGreeting.locationName 
                    ? `Shared by a fellow plant lover • ${new Date(selectedGreeting.createdAt).toLocaleDateString()}`
                    : `Greeted on ${formatDate(selectedGreeting.createdAt)}`
                  }
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}