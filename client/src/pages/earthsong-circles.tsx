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
import type { EarthSongCircle, CircleBooking } from "@shared/schema";

export default function EarthSongCircles() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);

  // For demo purposes, simulate membership access via localStorage or show upgrade prompt
  const isMember = localStorage.getItem('demoMembership') === 'active';
  
  console.log('EarthSong Circles - Demo member status:', isMember);

  // Fetch EarthSong Circles (member-only)
  const { data: circles = [], isLoading } = useQuery({
    queryKey: ['/api/earthsong-circles'],
    enabled: isMember,
    retry: false,
  });

  // Fetch user's bookings
  const { data: myBookings = [] } = useQuery({
    queryKey: ['/api/my-bookings'],
    enabled: isMember,
    retry: false,
  });

  // Book a circle slot
  const bookCircleMutation = useMutation({
    mutationFn: async ({ circleId, slot }: { circleId: number; slot: any }) => {
      await apiRequest("POST", "/api/circle-bookings", {
        circleId,
        selectedSlot: slot,
        contactInfo: "Contact via platform messaging"
      });
    },
    onSuccess: () => {
      toast({
        title: "Booking Confirmed!",
        description: "Your EarthSong Circle connection has been booked. The host will be in touch soon.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/earthsong-circles'] });
    },
    onError: () => {
      toast({
        title: "Booking Failed",
        description: "Unable to book this slot. Please try again.",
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
            <span>{circles.length} circles</span>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-leaf/60">
            Loading available connections...
          </div>
        ) : circles.length === 0 ? (
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-6 text-center">
              <Users className="w-8 h-8 text-leaf/30 mx-auto mb-3" />
              <p className="text-leaf/60 text-sm">
                No EarthSong Circles available right now. Check back soon for new connection opportunities!
              </p>
            </CardContent>
          </Card>
        ) : (
          circles.map((circle: EarthSongCircle) => {
            const availableSlots = Array.isArray(circle.availableSlots) ? circle.availableSlots : [];
            const hasBookedThisCircle = myBookings.some((booking: CircleBooking) => booking.circleId === circle.id);
            
            return (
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
                    <h4 className="font-medium text-forest text-sm">Available Times:</h4>
                    <div className="space-y-2">
                      {availableSlots.slice(0, 3).map((slot: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-sage/5 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Calendar className="w-4 h-4 text-forest" />
                            <div>
                              <p className="text-sm font-medium text-forest">
                                {new Date(slot.date).toLocaleDateString()}
                              </p>
                              <div className="flex items-center space-x-2 text-xs text-leaf/70">
                                <Clock className="w-3 h-3" />
                                <span>{slot.time}</span>
                                <span>•</span>
                                <span>{slot.duration || '60'} min</span>
                              </div>
                            </div>
                          </div>
                          {hasBookedThisCircle ? (
                            <Badge variant="secondary" className="text-xs">
                              Booked
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => bookCircleMutation.mutate({ circleId: circle.id, slot })}
                              disabled={bookCircleMutation.isPending}
                              className="bg-forest hover:bg-forest/90 text-white text-xs"
                            >
                              Connect
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {availableSlots.length > 3 && (
                      <p className="text-xs text-leaf/50 text-center">
                        +{availableSlots.length - 3} more slots available
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* My Bookings */}
      {myBookings.length > 0 && (
        <div className="mt-8 space-y-4">
          <h2 className="font-nature text-lg font-semibold text-forest">
            My Upcoming Connections
          </h2>
          <div className="space-y-3">
            {myBookings.map((booking: CircleBooking) => (
              <Card key={booking.id} className="shadow-sm border-sage/10 bg-sage/5">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium text-forest">
                          {new Date((booking.selectedSlot as any)?.date).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-leaf/70">
                          {(booking.selectedSlot as any)?.time} • One-on-one connection
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800 text-xs">
                      Confirmed
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}