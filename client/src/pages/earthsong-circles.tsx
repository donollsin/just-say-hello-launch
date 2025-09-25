import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Users, 
  Heart, 
  Plus,
  MapPin,
  Crown
} from "lucide-react";
import type { EarthSongCircle, CircleConnection } from "@shared/schema";

export default function EarthSongCircles() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);

  // For demo purposes, simulate membership access via localStorage or show upgrade prompt
  const isMember = localStorage.getItem('demoMembership') === 'active';
  
  console.log('EarthSong Circles - Demo member status:', isMember);

  // Fetch Plant Attunement Sessions (member-only)
  const { data: sessions = [], isLoading } = useQuery<EarthSongCircle[]>({
    queryKey: ['/api/plant-attunement-sessions'],
    enabled: isMember,
    retry: false,
  });

  // Connect to a plant attunement session
  const connectMutation = useMutation({
    mutationFn: async ({ sessionId, message }: { sessionId: number; message: string }) => {
      await apiRequest("POST", "/api/request-plant-connection", {
        sessionId,
        personalMessage: message,
        contactEmail: "member.demo@earthsong.org" // In real app, get from user profile
      });
    },
    onSuccess: () => {
      toast({
        title: "Connection Request Sent!",
        description: "The host will receive your message and contact you to arrange the plant attunement session.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/plant-attunement-sessions'] });
    },
    onError: () => {
      toast({
        title: "Request Failed",
        description: "Unable to send connection request. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!isMember) {
    return (
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/community')}
            className="text-forest"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        <Card className="shadow-sm border-sage/10">
          <CardContent className="p-8 text-center">
            <Crown className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h2 className="font-nature text-xl font-bold text-forest mb-3">
              EarthSong Circles
            </h2>
            <p className="text-leaf/60 mb-6 leading-relaxed">
              Connect one-on-one with fellow plant lovers through meaningful conversations 
              about nature, mindfulness, and plant wisdom. Available exclusively for members.
            </p>
            <div className="space-y-3">
              <Button 
                onClick={() => setLocation('/membership')}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-medium"
              >
                <Crown className="w-4 h-4 mr-2" />
                Become a Member
              </Button>
              <Button 
                onClick={() => {
                  localStorage.setItem('demoMembership', 'active');
                  window.location.reload();
                }}
                variant="outline"
                className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
              >
                Demo Access (For Testing)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation('/community')}
          className="text-forest"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div className="text-center">
          <h1 className="font-nature text-xl font-bold text-forest">EarthSong Circles</h1>
          <p className="text-sm text-leaf/60">One-on-one plant lover connections</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="text-sage"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Member Badge */}
      <div className="flex justify-center mb-6">
        <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white">
          <Crown className="w-3 h-3 mr-1" />
          Member Access
        </Badge>
      </div>

      {/* Available Circles */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-nature text-lg font-semibold text-forest">
            Available Connections
          </h2>
          <div className="flex items-center space-x-2 text-sm text-leaf/70">
            <Heart className="w-4 h-4 text-rose-500" />
            <span>{sessions.length} circles</span>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-leaf/60">
            Loading available connections...
          </div>
        ) : sessions.length === 0 ? (
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-6 text-center">
              <Users className="w-8 h-8 text-leaf/30 mx-auto mb-3" />
              <p className="text-leaf/60 text-sm">
                No EarthSong Circles available right now. Check back soon for new connection opportunities!
              </p>
            </CardContent>
          </Card>
        ) : (
          sessions.map((circle: EarthSongCircle) => (
            <Card key={circle.id} className="shadow-sm border-sage/10">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="font-nature text-lg text-forest">
                      {circle.title}
                    </CardTitle>
                    <p className="text-sm text-leaf/60 mt-1">
                      {circle.description}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    One-on-One
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <h4 className="font-medium text-forest text-sm">Available Time:</h4>
                  <div className="flex items-center justify-between p-3 bg-sage/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-4 h-4 text-forest" />
                      <div>
                        <p className="text-sm font-medium text-forest">
                          {new Date(circle.availableDate as unknown as string).toLocaleDateString()}
                        </p>
                        <div className="flex items-center space-x-2 text-xs text-leaf/70">
                          <Clock className="w-3 h-3" />
                          <span>{circle.availableTime}</span>
                        </div>
                      </div>
                    </div>
                    <Badge className="text-xs">{circle.isActive ? 'Active' : 'Inactive'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

    </div>
  );
}