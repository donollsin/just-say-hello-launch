import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlantMapCanvas } from "@/components/plant-map-canvas";
import { ArrowLeft, MapPin, Leaf, Users, Globe, X, MessageCircle, User, Filter, Sprout, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation, useSearch, Link } from "wouter";
import { MapErrorBoundary } from "@/components/map-error-boundary";
import { features } from "@/config/features";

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
  const [hoveredMarker, setHoveredMarker] = useState<MapGreeting | GroupMapPost | null>(null);
  const hoverPreviewTimerRef = useRef<number | null>(null);
  const [isHoverCapable, setIsHoverCapable] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'individual' | 'groups'>('individual');
  /** When `features.groups` is false, map stays on individual layer only; group toggle/filter UI is hidden. */
  const groupsMapUiEnabled = features.groups;
  const effectiveViewMode: 'individual' | 'groups' = groupsMapUiEnabled ? viewMode : 'individual';

  // Parse URL parameters
  const urlParams = new URLSearchParams(search);
  const groupId = urlParams.get('groupId');
  const focusGreetingId = urlParams.get('greetingId');
  const nextPlant = urlParams.get('nextPlant'); // 2 or 3 - suggest next plant
  const completed = urlParams.get('completed') === '1'; // Just finished Plant 3
  const isGroupFiltered = !!groupId;

  // When dialog closes, clear only the focused greeting id.
  // Keep nextPlant/completed in the URL so the map still offers a clear way
  // back into the journey after the user dismisses the greeting dialog.
  const handleDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open && (focusGreetingId || nextPlant || urlParams.get('completed'))) {
      const keep = new URLSearchParams();
      if (groupsMapUiEnabled && groupId) keep.set('groupId', groupId);
      if (nextPlant) keep.set('nextPlant', nextPlant);
      if (completed) keep.set('completed', '1');
      setLocation('/world-map' + (keep.toString() ? `?${keep.toString()}` : ''));
    }
  };

  // Drop group map query params when groups UI is off (deep links from old group pages)
  useEffect(() => {
    if (groupsMapUiEnabled || !groupId) return;
    const next = new URLSearchParams(search);
    next.delete('groupId');
    const q = next.toString();
    setLocation('/world-map' + (q ? `?${q}` : ''));
  }, [groupsMapUiEnabled, groupId, search, setLocation]);

  // Fetch group details when groupId is present
  const { data: groupDetails } = useQuery({
    queryKey: ['/api/groups', groupId],
    enabled: groupsMapUiEnabled && !!groupId,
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
    // Keep a dedicated key for full map-marker payload (lat/lng required).
    queryKey: ['/api/map-data', 'world-map'],
    enabled: effectiveViewMode === 'individual',
    queryFn: async () => {
      const response = await fetch('/api/map-data');
      if (!response.ok) {
        throw new Error('Failed to fetch map data');
      }
      const rawData = await response.json();
      // Convert and validate; filter out items with invalid coordinates
      return (Array.isArray(rawData) ? rawData : [])
        .map((greeting: any) => {
          const lat = Number(greeting?.latitude);
          const lng = Number(greeting?.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
          return {
            ...greeting,
            latitude: lat,
            longitude: lng,
            plantName: greeting?.plantName || greeting?.plant_name || `Plant ${greeting?.plantNumber ?? greeting?.plant_number ?? 1}`,
            userName: greeting?.userName ?? greeting?.user_name ?? 'A plant friend',
            userBio: greeting?.userBio ?? greeting?.user_bio
          } as MapGreeting;
        })
        .filter((g): g is MapGreeting => g != null);
    }
  });

  // Group posts query - use specific group endpoint when groupId is present
  const { data: groupData = [], isLoading: isLoadingGroups } = useQuery({
    queryKey: isGroupFiltered ? ['/api/groups', groupId, 'posts'] : ['/api/group-posts/map'],
    enabled: effectiveViewMode === 'groups',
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
        userName: post.userName || post.user_name || 'A plant friend',
        groupId: post.groupId || groupId,
        groupName: post.groupName || groupDetails?.name || 'Group',
        groupType: post.groupType || groupDetails?.groupType || 'community',
      })) as GroupMapPost[];
    }
  });

  const mapData = effectiveViewMode === 'individual' ? individualData : groupData;
  const isLoading = effectiveViewMode === 'individual' ? isLoadingIndividual : isLoadingGroups;

  // Only rows with numeric coords — group/legacy payloads can omit lat/lng and must not reach .toFixed()
  const mapDataPlottable = useMemo(
    () =>
      mapData.filter(
        (g) => Number.isFinite(Number(g.latitude)) && Number.isFinite(Number(g.longitude))
      ),
    [mapData]
  );

  const mapDataRef = useRef(mapDataPlottable);
  mapDataRef.current = mapDataPlottable;

  const zoomInMap = () => setMapZoom((prev) => Math.min(prev + 1, 18));
  const zoomOutMap = () => setMapZoom((prev) => Math.max(prev - 1, 1));

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setIsHoverCapable(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    return () => {
      if (hoverPreviewTimerRef.current != null) {
        window.clearTimeout(hoverPreviewTimerRef.current);
      }
    };
  }, []);

  // Offset stacked markers (same lat/lng) so all are visible in a small circle
  const mapDataWithOffsets = useMemo(() => {
    const data = mapDataPlottable;
    const key = (g: { latitude: number; longitude: number; id?: number }) => {
      const la = Number(g.latitude);
      const lo = Number(g.longitude);
      if (!Number.isFinite(la) || !Number.isFinite(lo)) return `invalid-${g.id ?? "x"}`;
      return `${la.toFixed(5)},${lo.toFixed(5)}`;
    };
    const byCoord = new Map<string, typeof data>();
    for (const g of data) {
      const k = key(g);
      if (!byCoord.has(k)) byCoord.set(k, []);
      byCoord.get(k)!.push(g);
    }
    return data.map((g) => {
      const group = byCoord.get(key(g))!;
      if (group.length <= 1) return { ...g, displayLat: g.latitude, displayLng: g.longitude };
      const i = group.indexOf(g);
      const radius = 0.008; // ~800m spread
      const angle = (i / group.length) * 2 * Math.PI;
      const centerLat = g.latitude * (Math.PI / 180);
      const displayLat = g.latitude + radius * Math.cos(angle);
      const displayLng = g.longitude + (radius * Math.sin(angle)) / Math.cos(centerLat || 0.0001);
      return { ...g, displayLat, displayLng };
    });
  }, [mapDataPlottable]);

  // Stable key so fit effect doesn’t re-run on every new array reference from React Query
  const mapDataFitKey = useMemo(
    () =>
      mapDataPlottable
        .map((g) => {
          const lat = Number(g.latitude);
          const lng = Number(g.longitude);
          return `${g.id}:${lat.toFixed(6)}:${lng.toFixed(6)}`;
        })
        .sort()
        .join("|"),
    [mapDataPlottable]
  );

  // Focus a specific greeting by id if provided in URL
  useEffect(() => {
    if (!focusGreetingId) return;
    const id = parseInt(focusGreetingId);
    if (Number.isNaN(id)) return;
    // Ensure we are in individual view to focus a greeting
    if (effectiveViewMode !== 'individual') {
      if (groupsMapUiEnabled) setViewMode('individual');
      return;
    }
    const target = individualData.find((g: any) => g.id === id);
    if (target) {
      setSelectedGreeting(target as MapGreeting);
      setSelectedGroupPost(null);
      setIsDialogOpen(true);
      setMapCenter([Number(target.latitude), Number(target.longitude)]);
      setMapZoom(12);
    }
  }, [focusGreetingId, individualData, effectiveViewMode, groupsMapUiEnabled]);

  // Center map and fit all markers when marker set changes (not on every query refetch identity)
  useEffect(() => {
    const data = mapDataRef.current;
    if (data.length === 0) return;
    if (data.length === 1) {
      setMapCenter([data[0].latitude, data[0].longitude]);
      setMapZoom(8);
      return;
    }
    const lats = data.map((g) => g.latitude);
    const lngs = data.map((g) => g.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const latSpan = maxLat - minLat;
    const lngSpan = maxLng - minLng;
    const latFactor = Math.cos((centerLat * Math.PI) / 180) || 0.5;
    const effectiveSpan = Math.max(latSpan, lngSpan * latFactor, 0.5);
    const zoom = Math.max(2, Math.min(10, Math.round(10 - Math.log2(effectiveSpan + 0.5))));
    setMapCenter([centerLat, centerLng]);
    setMapZoom(zoom);
  }, [mapDataFitKey]);

  const handleMarkerClick = (item: MapGreeting | GroupMapPost) => {
    console.log('Plant marker clicked:', item.plantName, item.userName);
    if (hoverPreviewTimerRef.current != null) {
      window.clearTimeout(hoverPreviewTimerRef.current);
      hoverPreviewTimerRef.current = null;
    }
    setHoveredMarker(null);
    if (effectiveViewMode === 'individual') {
      setSelectedGreeting(item as MapGreeting);
      setSelectedGroupPost(null);
    } else {
      setSelectedGroupPost(item as GroupMapPost);
      setSelectedGreeting(null);
    }
    setIsDialogOpen(true);
    setMapCenter([item.latitude, item.longitude]);
    setMapZoom(12);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Parse stored reflection into "what the plant communicated" and "additional insights" for display
  const parseReflection = (reflection: string): { plantCommunicated?: string; additionalInsights?: string; raw?: string } => {
    if (!reflection?.trim()) return {};
    const communicatedMatch = reflection.match(/What the plant communicated:\s*([\s\S]*?)(?=\n\nAdditional insights:|$)/i);
    const insightsMatch = reflection.match(/Additional insights:\s*([\s\S]*)$/i);
    const plantCommunicated = communicatedMatch?.[1]?.trim();
    const additionalInsights = insightsMatch?.[1]?.trim();
    if (plantCommunicated || additionalInsights) {
      return { plantCommunicated, additionalInsights };
    }
    return { raw: reflection.trim() };
  };

  const handleMarkerHoverStart = (item: MapGreeting | GroupMapPost) => {
    if (!isHoverCapable || isDialogOpen) return;
    if (hoverPreviewTimerRef.current != null) {
      window.clearTimeout(hoverPreviewTimerRef.current);
    }
    // Small delay reduces flicker while moving across dense marker clusters.
    hoverPreviewTimerRef.current = window.setTimeout(() => {
      setHoveredMarker(item);
      hoverPreviewTimerRef.current = null;
    }, 150);
  };

  const handleMarkerHoverEnd = () => {
    if (hoverPreviewTimerRef.current != null) {
      window.clearTimeout(hoverPreviewTimerRef.current);
      hoverPreviewTimerRef.current = null;
    }
    setHoveredMarker(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage/10 via-white to-earth/5">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 gap-2 flex-wrap">
          <Button asChild variant="ghost" size="sm" className="text-forest hover:bg-sage/10 shrink-0">
            <a href="/" className="inline-flex items-center">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </a>
          </Button>
          <div className="text-center flex-1 min-w-0 order-3 sm:order-none w-full sm:w-auto">
            <h1 className="font-nature text-xl font-bold text-forest">Plant Connection Map</h1>
            <p className="text-sm text-leaf/60">
              {mapData.length} {effectiveViewMode === 'individual' ? 'individual greetings' : 'group posts'} worldwide
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button asChild variant="outline" size="sm" className="border-sage/40 text-forest text-xs sm:text-sm">
              <a href="/">Home</a>
            </Button>
            <Button asChild size="sm" className="bg-forest hover:bg-forest/90 text-white text-xs sm:text-sm">
              <Link href="/membership">Enter Community</Link>
            </Button>
          </div>
        </div>

        {/* Next Plant CTA - after completing Plant 1 or 2 */}
        {(nextPlant === '2' || nextPlant === '3') && !completed && (
          <Card className="mb-6 border-sage/40 bg-gradient-to-r from-sage/10 to-earth/10">
            <CardContent className="p-6 text-center">
              <h3 className="font-nature text-xl font-semibold text-forest mb-2">
                Ready for Plant {nextPlant}?
              </h3>
              <p className="text-leaf/80 mb-4">
                {nextPlant === '2'
                  ? "Continue your journey with a moment of attention."
                  : "Complete your three hellos with a moment of presence."}
              </p>
              <Link href={`/plant/${nextPlant}`}>
                <Button className="bg-forest hover:bg-forest/90 text-white px-8 py-3 text-lg font-semibold">
                  <Sprout className="w-5 h-5 mr-2" />
                  Say hello to Plant {nextPlant}
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Plant 3 completion - reflection + next steps */}
        {completed && (
          <Card className="mb-6 border-earth/60 bg-gradient-to-r from-sage/10 to-earth/20">
            <CardContent className="p-6 space-y-6">
              <div className="text-center">
                <h3 className="font-nature text-xl font-semibold text-forest mb-3">
                  Has your perception of plants shifted, even a little?
                </h3>
                <p className="text-leaf/80 leading-relaxed">
                  Many people notice that something changes when they pause and truly pay attention.
                </p>
              </div>
              <Separator />
              <div className="grid gap-4 md:grid-cols-3">
                <Link href="/plant/1">
                  <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 border-sage/40 hover:bg-sage/10">
                    <Sprout className="w-5 h-5 text-forest" />
                    <span className="font-medium">Say hello to lots of plants</span>
                    <span className="text-xs text-leaf/70">Keep the practice alive</span>
                  </Button>
                </Link>
                <Link href="/membership">
                  <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 border-sage/40 hover:bg-sage/10">
                    <Users className="w-5 h-5 text-forest" />
                    <span className="font-medium">Enter the community</span>
                    <span className="text-xs text-leaf/70">Soft next step—email, no checkout</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Group Filter Banner */}
        {groupsMapUiEnabled && isGroupFiltered && groupDetails && (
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

        {groupsMapUiEnabled && (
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
        )}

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
                {effectiveViewMode === 'individual' ? (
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
                  Total {effectiveViewMode === 'individual' ? 'Greetings' : 'Group Posts'}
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
                  {effectiveViewMode === 'groups' ? new Set((mapData as GroupMapPost[]).map(g => g.groupName)).size : '3'}
                </div>
                <div className="text-xs text-leaf/60">
                  {effectiveViewMode === 'groups' ? 'Active Groups' : 'Plants'}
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
            ) : mapData.length === 0 ? (
              <div className="h-96 flex flex-col items-center justify-center bg-sage/5 rounded-b-lg gap-3 p-6">
                <Globe className="w-12 h-12 text-leaf/50" />
                <p className="text-leaf/80 text-center font-medium">No plant greetings on the map yet</p>
                <p className="text-sm text-leaf/60 text-center max-w-sm">
                  Say hello to a plant, choose &quot;Share with Community,&quot; and add your city. Your greeting will appear here.
                </p>
                <Link href="/plant/1">
                  <Button variant="outline" className="border-sage/30 text-sage hover:bg-sage hover:text-white">
                    Say Hello to a Plant
                  </Button>
                </Link>
              </div>
            ) : (
              <MapErrorBoundary>
                <div className="h-96 md:h-[500px] relative overflow-hidden rounded-b-lg">
                  <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={zoomInMap}
                      className="h-10 w-10 rounded-full border-sage/30 bg-white/95 text-forest shadow-md hover:bg-white"
                      aria-label="Zoom in on map"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={zoomOutMap}
                      className="h-10 w-10 rounded-full border-sage/30 bg-white/95 text-forest shadow-md hover:bg-white"
                      aria-label="Zoom out on map"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                  </div>
                  {isHoverCapable && hoveredMarker && !isDialogOpen && (
                    <div className="absolute top-3 left-3 z-20 pointer-events-none max-w-xs rounded-md border border-sage/20 bg-white/95 shadow-md backdrop-blur-sm px-3 py-2">
                      <p className="text-sm font-semibold text-forest leading-tight">
                        {hoveredMarker.plantName || "Plant Greeting"}
                      </p>
                      <p className="text-xs text-leaf/80 mt-0.5">
                        {hoveredMarker.locationName || "Unknown location"}
                      </p>
                      <p className="text-[11px] text-leaf/60 mt-1">
                        {formatDate(hoveredMarker.createdAt)}
                      </p>
                    </div>
                  )}
                  <PlantMapCanvas
                    center={mapCenter}
                    zoom={mapZoom}
                    markers={mapDataWithOffsets}
                    onMarkerClick={(m) => handleMarkerClick(m)}
                    onMarkerHoverStart={(m) => handleMarkerHoverStart(m as MapGreeting | GroupMapPost)}
                    onMarkerHoverEnd={handleMarkerHoverEnd}
                    isGroupView={effectiveViewMode === "groups"}
                  />
                </div>
              </MapErrorBoundary>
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
      <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {/* Individual Greeting Dialog */}
          {selectedGreeting && effectiveViewMode === 'individual' && (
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
                    A new hello from {selectedGreeting.locationName}, {formatDate(selectedGreeting.createdAt)}
                  </p>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Plant Connection Reflection — structured as "What the plant communicated" + "Additional insights" */}
                {selectedGreeting.reflection && (() => {
                  const { plantCommunicated, additionalInsights, raw } = parseReflection(selectedGreeting.reflection);
                  return (
                    <div className="p-4 bg-earth/5 rounded-lg space-y-3">
                      <h4 className="font-medium text-forest flex items-center space-x-2">
                        <MessageCircle className="w-4 h-4" />
                        <span>Plant Connection Reflection</span>
                      </h4>
                      {plantCommunicated != null && (
                        <p className="text-sm text-leaf leading-relaxed">
                          <span className="font-semibold text-forest">What the plant communicated:</span>{' '}
                          {plantCommunicated}
                        </p>
                      )}
                      {additionalInsights != null && (
                        <p className="text-sm leading-relaxed">
                          <span className="font-semibold text-forest">Additional insights:</span>{' '}
                          <span className="text-forest">{additionalInsights}</span>
                        </p>
                      )}
                      {raw != null && (
                        <p className="text-sm text-leaf leading-relaxed">"{raw}"</p>
                      )}
                    </div>
                  );
                })()}
              </div>
            </>
          )}

          {/* Group Post Dialog */}
          {selectedGroupPost && effectiveViewMode === 'groups' && (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-col items-center text-center space-y-2">
                  <div className="w-16 h-16 bg-gradient-to-br from-sage/30 to-earth/30 rounded-full flex items-center justify-center mb-2">
                    <Leaf className="w-8 h-8 text-forest" />
                  </div>
                  <h2 className="text-2xl font-nature font-bold text-forest">
                    {selectedGroupPost.plantName || 'Group Plant Post'}
                  </h2>
                  <p className="text-sm text-leaf/70 font-normal">
                    A new hello from {selectedGroupPost.locationName}, {formatDate(selectedGroupPost.createdAt)}
                  </p>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Plant Connection Reflection — same structure as individual dialog */}
                {selectedGroupPost.reflection && (() => {
                  const { plantCommunicated, additionalInsights, raw } = parseReflection(selectedGroupPost.reflection);
                  return (
                    <div className="p-4 bg-earth/5 rounded-lg space-y-3">
                      <h4 className="font-medium text-forest flex items-center space-x-2">
                        <MessageCircle className="w-4 h-4" />
                        <span>Plant Connection Reflection</span>
                      </h4>
                      {plantCommunicated != null && (
                        <p className="text-sm text-leaf leading-relaxed">
                          <span className="font-semibold text-forest">What the plant communicated:</span>{' '}
                          {plantCommunicated}
                        </p>
                      )}
                      {additionalInsights != null && (
                        <p className="text-sm leading-relaxed">
                          <span className="font-semibold text-forest">Additional insights:</span>{' '}
                          <span className="text-forest">{additionalInsights}</span>
                        </p>
                      )}
                      {raw != null && (
                        <p className="text-sm text-leaf leading-relaxed">"{raw}"</p>
                      )}
                    </div>
                  );
                })()}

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