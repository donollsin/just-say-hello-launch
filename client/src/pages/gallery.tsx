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
                    
                    {/* Fast-Loading Location Grid */}
                    <div className="w-full rounded-lg border border-sage/20 bg-gradient-to-br from-sage/5 to-earth/5 p-6">
                      <div className="space-y-4">
                        {/* Your Location */}
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-center space-x-3">
                            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                            <div>
                              <p className="font-medium text-forest text-sm">Your Location</p>
                              <p className="text-xs text-leaf/70">
                                {userLocation.city && userLocation.country 
                                  ? `${userLocation.city}, ${userLocation.country}`
                                  : `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`
                                }
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Community Plant Connections */}
                        <div className="space-y-2">
                          <h4 className="font-medium text-forest text-sm mb-3">Community Plant Connections</h4>
                          {communityGreetings.slice(0, 6).map((greeting: PlantGreeting) => {
                            const distance = userLocation ? 
                              Math.sqrt(
                                Math.pow(parseFloat(greeting.latitude) - userLocation.latitude, 2) + 
                                Math.pow(parseFloat(greeting.longitude) - userLocation.longitude, 2)
                              ) * 69 : 0; // Rough miles conversion
                            
                            return (
                              <div 
                                key={greeting.id}
                                className="flex items-center justify-between p-3 bg-white rounded-lg border border-sage/10 hover:shadow-sm cursor-pointer transition-shadow"
                                onClick={() => {
                                  setSelectedGreeting(greeting);
                                  setMapCenter({ lat: parseFloat(greeting.latitude), lng: parseFloat(greeting.longitude) });
                                }}
                              >
                                <div className="flex items-center space-x-3">
                                  <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-medium text-forest text-sm truncate">
                                      {greeting.locationName}
                                    </p>
                                    <p className="text-xs text-leaf/70 truncate">
                                      Day {greeting.day} • Plant {greeting.plantNumber}
                                      {distance > 0 && ` • ${distance.toFixed(0)} miles away`}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2 text-leaf/50">
                                  <MessageSquare className="w-3 h-3" />
                                  <Calendar className="w-3 h-3" />
                                </div>
                              </div>
                            );
                          })}
                          
                          {communityGreetings.length > 6 && (
                            <div className="text-center py-2">
                              <button 
                                onClick={() => setShowCommunityMap(true)}
                                className="text-sm text-sage hover:text-forest transition-colors"
                              >
                                View all {communityGreetings.length} plant connections →
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Alternative: Quick Map Preview */}
                    <div className="mt-4 p-4 bg-sage/5 rounded-lg border border-sage/10">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-forest text-sm">Global Plant Network</h4>
                        <div className="flex items-center space-x-4 text-xs text-leaf/60">
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            <span>You</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                            <span>Community</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        {(() => {
                          const regions = communityGreetings.reduce((acc, greeting) => {
                            const region = greeting.locationName?.split(',').pop()?.trim() || 'Unknown';
                            acc[region] = (acc[region] || 0) + 1;
                            return acc;
                          }, {} as Record<string, number>);
                          
                          return Object.entries(regions).slice(0, 6).map(([region, count]) => (
                            <div key={region} className="p-2 bg-white rounded border border-sage/10">
                              <div className="text-xs font-medium text-forest">{region}</div>
                              <div className="text-xs text-leaf/60">{count} connection{count !== 1 ? 's' : ''}</div>
                            </div>
                          ));
                        })()}
                      </div>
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