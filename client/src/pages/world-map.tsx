import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Map, Marker } from "pigeon-maps";
import { ArrowLeft, MapPin, Leaf, Users, Globe, X, Calendar, MessageCircle, User, Heart, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation, useSearch } from "wouter";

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

interface GroupMapPost {
  id: number;
  latitude: number;
  longitude: number;
  plantName: string;
  locationName: string;
  day: number;
  reflection?: string;
  groupId: number;
  groupName: string;
  groupType: string;
  userName: string;
  createdAt: string;
}

export default function WorldMap() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const [mapCenter, setMapCenter] = useState<[number, number]>([20, 0]); // World center
  const [mapZoom, setMapZoom] = useState(2);
  const [selectedGreeting, setSelectedGreeting] = useState<MapGreeting | null>(null);
  const [selectedGroupPost, setSelectedGroupPost] = useState<GroupMapPost | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'individual' | 'groups'>('individual');

  // Parse URL parameters
  const urlParams = new URLSearchParams(search);
  const groupId = urlParams.get('groupId');
  const focusGreetingId = urlParams.get('greetingId');
  const isGroupFiltered = !!groupId;

  // Fetch group details when groupId is present
  const { data: groupDetails } = useQuery({
    queryKey: ['/api/groups', groupId],
    enabled: !!groupId,
    queryFn: async () => {
      if (!groupId) return null;
      const response = await fetch(`/api/groups/${groupId}`, {
        credentials: "include"
      });
      if (!response.ok) {
        throw new Error('Failed to fetch group details');
      }
      return response.json();
    }
  });

  // Individual greetings query
  const { data: individualData = [], isLoading: isLoadingIndividual } = useQuery({
    queryKey: ['/api/map-data'],
    enabled: viewMode === 'individual',
    queryFn: async () => {
      const response = await fetch('/api/map-data');
      if (!response.ok) {
        throw new Error('Failed to fetch map data');
      }
      const rawData = await response.json();
      // Convert string coordinates to numbers and preserve camelCase fields from server
      return rawData.map((greeting: any) => ({
        ...greeting,
        latitude: parseFloat(greeting.latitude),
        longitude: parseFloat(greeting.longitude),
        plantName: greeting.plantName || greeting.plant_name || `Plant ${greeting.plantNumber || greeting.plant_number}`,
        userName: greeting.userName || greeting.user_name || 'Anonymous',
        userBio: greeting.userBio || greeting.user_bio
      })) as MapGreeting[];
    }
  });

  // Group posts query - use specific group endpoint when groupId is present
  const { data: groupData = [], isLoading: isLoadingGroups } = useQuery({
    queryKey: isGroupFiltered ? ['/api/groups', groupId, 'posts'] : ['/api/group-posts/map'],
    enabled: viewMode === 'groups',
    queryFn: async () => {
      let response;
      if (isGroupFiltered && groupId) {
        // Fetch posts from specific group
        response = await fetch(`/api/groups/${groupId}/posts`, {
          credentials: "include"
        });
      } else {
        // Fetch all group posts
        response = await fetch('/api/group-posts/map');
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch group map data');
      }
      const rawData = await response.json();
      
      // Convert string coordinates to numbers and preserve camelCase fields from server
      return rawData.map((post: any) => ({
        ...post,
        latitude: parseFloat(post.latitude),
        longitude: parseFloat(post.longitude),
        plantName: post.plantName || post.plant_name || `Plant ${post.plantNumber || post.plant_number}`,
        userName: post.userName || post.user_name || 'Anonymous',
        groupId: post.groupId || groupId,
        groupName: post.groupName || groupDetails?.name || 'Group',
        groupType: post.groupType || groupDetails?.groupType || 'community',
      })) as GroupMapPost[];
    }
  });

  const mapData = viewMode === 'individual' ? individualData : groupData;
  const isLoading = viewMode === 'individual' ? isLoadingIndividual : isLoadingGroups;

  // Focus a specific greeting by id if provided in URL
  useEffect(() => {
    if (!focusGreetingId) return;
    const id = parseInt(focusGreetingId);
    if (Number.isNaN(id)) return;
    // Ensure we are in individual view to focus a greeting
    if (viewMode !== 'individual') {
      // switch to individual; subsequent effect will run again
      setViewMode('individual');
      return;
    }
    const target = individualData.find((g: any) => g.id === id);
    if (target) {
      setSelectedGreeting(target as MapGreeting);
      setSelectedGroupPost(null);
      setIsDialogOpen(true);
      setMapCenter([Number(target.latitude), Number(target.longitude)]);
      setMapZoom(10);
    }
  }, [focusGreetingId, individualData, viewMode]);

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

  const handleMarkerClick = (item: MapGreeting | GroupMapPost) => {
    console.log('Plant marker clicked:', item.plantName, item.userName);
    if (viewMode === 'individual') {
      setSelectedGreeting(item as MapGreeting);
      setSelectedGroupPost(null);
    } else {
      setSelectedGroupPost(item as GroupMapPost);
      setSelectedGreeting(null);
    }
    setIsDialogOpen(true);
    // Center map on clicked location
    setMapCenter([item.latitude, item.longitude]);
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
            <p className="text-sm text-leaf/60">
              {mapData.length} {viewMode === 'individual' ? 'individual greetings' : 'group posts'} worldwide
            </p>
          </div>
          <div className="w-16"></div> {/* Spacer for centering */}
        </div>

        {/* Group Filter Banner */}
        {isGroupFiltered && groupDetails && (
          <Card className="mb-6 border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="font-medium text-blue-900">Group Map View</h3>
                    <p className="text-sm text-blue-700">
                      Showing posts from <strong>{groupDetails.name}</strong> group
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation("/world-map")}
                  className="border-blue-300 text-blue-700 hover:bg-blue-100"
                >
                  <X className="w-4 h-4 mr-2" />
                  Clear Filter
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Map View Toggle */}
        <Card className="shadow-sm border-sage/10 mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Filter className="w-5 h-5 text-forest" />
                <h2 className="font-nature text-lg font-semibold text-forest">
                  Map View Filter
                </h2>
              </div>
            </div>
            
            <Tabs value={viewMode} onValueChange={(value) => {
              setViewMode(value as 'individual' | 'groups');
              // Clear selected items when switching tabs
              setSelectedGreeting(null);
              setSelectedGroupPost(null);
              setIsDialogOpen(false);
            }}>
              <TabsList className="grid w-full grid-cols-2 bg-sage/10">
                <TabsTrigger 
                  value="individual" 
                  className="data-[state=active]:bg-white data-[state=active]:text-forest"
                  data-testid="tab-individual"
                >
                  <User className="w-4 h-4 mr-2" />
                  Individual Greetings
                </TabsTrigger>
                <TabsTrigger 
                  value="groups" 
                  className="data-[state=active]:bg-white data-[state=active]:text-forest"
                  data-testid="tab-groups"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Group Posts
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="individual" className="mt-4">
                <p className="text-sm text-leaf/70">
                  Viewing individual plant greetings shared by community members worldwide. 
                  Each marker represents a personal connection with a plant.
                </p>
              </TabsContent>
              
              <TabsContent value="groups" className="mt-4">
                <p className="text-sm text-leaf/70">
                  Viewing plant greetings shared from educational groups and communities. 
                  These posts come from classrooms, herbal study groups, and other organized plant communities.
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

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
                {viewMode === 'individual' ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                    <span>Individual Plant Greetings</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                    <span>Group Plant Posts</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-sage/5 rounded-lg">
                <div className="text-lg font-semibold text-forest">{mapData.length}</div>
                <div className="text-xs text-leaf/60">
                  Total {viewMode === 'individual' ? 'Greetings' : 'Group Posts'}
                </div>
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
                <div className="text-lg font-semibold text-forest">
                  {viewMode === 'groups' ? new Set((mapData as GroupMapPost[]).map(g => g.groupName)).size : '3'}
                </div>
                <div className="text-xs text-leaf/60">
                  {viewMode === 'groups' ? 'Active Groups' : 'Challenge Days'}
                </div>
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
                {/* Map with Markers */}
                <Map 
                  height={500} 
                  center={mapCenter} 
                  zoom={mapZoom}
                  onBoundsChanged={({ center, zoom }) => {
                    setMapCenter(center);
                    setMapZoom(zoom);
                  }}
                >
                  {mapData.map((greeting) => {
                    // Determine marker styling based on view mode
                    const isGroupPost = viewMode === 'groups';
                    const markerIcon = isGroupPost ? <Users className="w-5 h-5 text-white" /> : <Leaf className="w-5 h-5 text-white" />;
                    const tooltipText = isGroupPost 
                      ? `${(greeting as GroupMapPost).groupName} • ${greeting.userName} • Day ${greeting.day}`
                      : `${greeting.userName} • Day ${greeting.day} • ${greeting.locationName}`;

                    return (
                      <Marker
                        key={greeting.id}
                        anchor={[greeting.latitude, greeting.longitude]}
                        width={40}
                        height={40}
                        color={isGroupPost ? '#2563eb' : '#16a34a'}
                        onClick={() => {
                          console.log('Marker clicked:', greeting.userName, greeting.plantName);
                          handleMarkerClick(greeting);
                        }}
                        data-testid={`marker-${isGroupPost ? 'group' : 'individual'}-${greeting.id}`}
                      />
                    );
                  })}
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
                <h3 className="font-medium text-forest mb-1">Interactive Plant Map</h3>
                <p className="text-xs text-leaf/70 leading-relaxed">
                  Click on any green plant icon to see who shared it and explore their plant connection journey. 
                  When you greet a plant, you can choose to share your location and join this global network of plant lovers.
                  Your exact location is approximate for privacy.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Interactive Plant Greeting Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {/* Individual Greeting Dialog */}
          {selectedGreeting && viewMode === 'individual' && (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-col items-center text-center space-y-2">
                  <div className="w-16 h-16 bg-gradient-to-br from-sage/30 to-earth/30 rounded-full flex items-center justify-center mb-2">
                    <Leaf className="w-8 h-8 text-forest" />
                  </div>
                  <h2 className="text-2xl font-nature font-bold text-forest">
                    {selectedGreeting.plantName || 'Plant Greeting'}
                  </h2>
                  <p className="text-sm text-leaf/70 font-normal">
                    A plant connection from {selectedGreeting.locationName}
                  </p>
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

          {/* Group Post Dialog */}
          {selectedGroupPost && viewMode === 'groups' && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2 text-forest">
                  <Users className="w-5 h-5" />
                  <span>{selectedGroupPost.plantName || 'Group Plant Post'}</span>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Group Info */}
                <div className="flex items-start space-x-4 p-4 bg-blue-50 rounded-lg">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-700" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-forest">{selectedGroupPost.groupName}</h3>
                    <p className="text-sm text-leaf/80 mt-1 capitalize">
                      {selectedGroupPost.groupType.replace('_', ' ')} Group
                    </p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-leaf/60">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{selectedGroupPost.locationName}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(selectedGroupPost.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                    Day {selectedGroupPost.day}
                  </Badge>
                </div>

                {/* Member Info */}
                <div className="flex items-start space-x-4 p-4 bg-sage/5 rounded-lg">
                  <div className="w-10 h-10 bg-forest/10 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-forest" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-forest">Shared by {selectedGroupPost.userName}</h4>
                    <p className="text-sm text-leaf/80">Group member plant greeting</p>
                  </div>
                </div>

                {/* Plant Reflection */}
                {selectedGroupPost.reflection && (
                  <div className="p-4 bg-earth/5 rounded-lg">
                    <h4 className="font-medium text-forest mb-2 flex items-center space-x-2">
                      <MessageCircle className="w-4 h-4" />
                      <span>Plant Connection Reflection</span>
                    </h4>
                    <p className="text-sm text-leaf leading-relaxed">
                      "{selectedGroupPost.reflection}"
                    </p>
                  </div>
                )}

                <Separator />

                {/* Group Context */}
                <div className="p-4 bg-gradient-to-r from-blue-50 to-sage/5 rounded-lg">
                  <h4 className="font-medium text-forest mb-2 flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span>About Group Sharing</span>
                  </h4>
                  <p className="text-sm text-leaf/70 leading-relaxed">
                    This plant greeting was shared within the <strong>{selectedGroupPost.groupName}</strong> group 
                    and made available on the global map to inspire others. Group posts help educational 
                    communities and organized plant circles share their collective plant connection journey.
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}