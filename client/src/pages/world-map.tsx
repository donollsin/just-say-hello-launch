import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Map, Marker } from "pigeon-maps";
import { ArrowLeft, MapPin, Leaf, Users, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";

interface MapGreeting {
  id: number;
  latitude: number;
  longitude: number;
  plantName: string;
  locationName: string;
  day: number;
  createdAt: string;
}

export default function WorldMap() {
  const [, setLocation] = useLocation();
  const [mapCenter, setMapCenter] = useState<[number, number]>([20, 0]); // World center
  const [mapZoom, setMapZoom] = useState(2);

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
    // Center map on clicked location
    setMapCenter([greeting.latitude, greeting.longitude]);
    setMapZoom(10);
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
              <div className="h-96 md:h-[500px] relative overflow-hidden rounded-b-lg">
                <Map 
                  height={500} 
                  center={mapCenter} 
                  zoom={mapZoom}
                  onBoundsChanged={({ center, zoom }) => {
                    setMapCenter(center);
                    setMapZoom(zoom);
                  }}
                >
                  {mapData.map((greeting) => (
                    <Marker
                      key={greeting.id}
                      width={30}
                      anchor={[greeting.latitude, greeting.longitude]}
                      onClick={() => handleMarkerClick(greeting)}
                    >
                      <div className="relative group cursor-pointer">
                        <div className="w-6 h-6 bg-green-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform">
                          <Leaf className="w-3 h-3 text-white" />
                        </div>
                        
                        {/* Tooltip */}
                        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-sm p-2 rounded-lg shadow-lg border border-sage/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                          <div className="text-xs font-medium text-forest">
                            {greeting.plantName || 'Plant Greeting'}
                          </div>
                          <div className="text-xs text-leaf/70">
                            {greeting.locationName}
                          </div>
                          <div className="text-xs text-sage/60">
                            Day {greeting.day}
                          </div>
                        </div>
                      </div>
                    </Marker>
                  ))}
                </Map>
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
                <h3 className="font-medium text-forest mb-1">How to Share Your Location</h3>
                <p className="text-xs text-leaf/70 leading-relaxed">
                  When you greet a plant, you'll be asked if you'd like to share your location with the community. 
                  Shared greetings appear on this map as plant icons, creating a global network of plant connections. 
                  Your exact location is approximate for privacy.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}