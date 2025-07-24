import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Users, 
  Plus,
  MapPin,
  Crown,
  Leaf,
  Mail
} from "lucide-react";

export default function PlantAttunementCircles() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showCreateForm, setShowCreateForm] = useState(false);

  // For demo purposes, simulate membership access via localStorage
  const isMember = localStorage.getItem('demoMembership') === 'active';
  
  console.log('Plant Attunement Circles - Demo member status:', isMember);

  // Connect to a plant attunement session
  const connectMutation = useMutation({
    mutationFn: async ({ sessionId, message }: { sessionId: number; message: string }) => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Connection Request Sent!",
        description: "The host will receive your message and contact you to arrange the plant attunement session.",
      });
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
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-nature text-xl font-bold text-forest mb-3">
              Plant Attunement Circles
            </h2>
            <p className="text-leaf/60 mb-6 leading-relaxed">
              Connect with fellow members for plant communication, tree attunement, and nature wisdom sharing. 
              A sacred space for deepening your relationship with the plant kingdom.
            </p>
            <div className="space-y-3">
              <Button 
                onClick={() => setLocation('/membership')}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium"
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
                className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50"
              >
                Demo Access (For Testing)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Sample Plant Attunement Sessions
  const plantSessions = [
    {
      id: 1,
      hostName: 'Sarah Chen',
      title: 'Tree Communication Circle',
      description: 'Learn to attune with tree spirits and receive their ancient wisdom. Practice listening to oak, maple, and pine energies.',
      focusArea: 'Tree Attunement',
      availableDate: 'July 26, 2025',
      availableTime: '9:00 AM - 10:30 AM EST',
      meetingType: 'Video Call',
      contactEmail: 'sarah.plantwhisperer@earthsong.org'
    },
    {
      id: 2,
      hostName: 'Maya Rodriguez', 
      title: 'Flower Essence Communication',
      description: 'Explore healing messages of wildflowers and garden blooms. Connect with rose, lavender, and chamomile wisdom.',
      focusArea: 'Plant Communication',
      availableDate: 'July 27, 2025',
      availableTime: '2:00 PM - 3:00 PM EST', 
      meetingType: 'Video Call',
      contactEmail: 'maya.flowerspirit@earthsong.org'
    },
    {
      id: 3,
      hostName: 'James Wilson',
      title: 'Herb Garden Meditation',
      description: 'Deepen connection with culinary and medicinal herbs. Receive guidance from basil, sage, rosemary allies.',
      focusArea: 'Herb Attunement',
      availableDate: 'July 28, 2025',
      availableTime: '6:00 PM - 7:00 PM EST',
      meetingType: 'Video Call', 
      contactEmail: 'james.herbwise@earthsong.org'
    }
  ];

  return (
    <div className="min-h-screen bg-natural">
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
          <Button
            onClick={() => setShowCreateForm(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm px-4 py-2"
          >
            <Plus className="w-4 h-4 mr-2" />
            Offer Session
          </Button>
        </div>

        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <h1 className="font-nature text-xl font-bold text-forest">Plant Attunement Circles</h1>
          </div>
          <p className="text-leaf/60 text-sm leading-relaxed">
            Connect with members for plant communication, tree attunement, and sacred nature wisdom sharing.
          </p>
        </div>

        <div className="space-y-4">
          {plantSessions.map((session) => (
            <Card key={session.id} className="shadow-sm border-sage/10 hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-nature text-lg font-semibold text-forest">
                        {session.title}
                      </h3>
                      <Badge className="bg-emerald-100 text-emerald-700 text-xs">
                        {session.focusArea}
                      </Badge>
                    </div>
                    <p className="text-leaf/60 text-sm mb-3 leading-relaxed">
                      {session.description}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-leaf/50">
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>with {session.hostName}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{session.meetingType}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2 text-sm font-medium text-emerald-800">
                        <Calendar className="w-4 h-4" />
                        <span>{session.availableDate}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-emerald-600 mt-1">
                        <Clock className="w-4 h-4" />
                        <span>{session.availableTime}</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        const message = prompt("Share why you're interested in this plant attunement session:");
                        if (message) {
                          connectMutation.mutate({ sessionId: session.id, message });
                        }
                      }}
                      disabled={connectMutation.isPending}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm px-4 py-2"
                    >
                      Request Connection
                    </Button>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs text-leaf/40">
                  <Mail className="w-3 h-3" />
                  <span>Host will contact you at: {session.contactEmail}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Meeting facilitation suggestion */}
        <Card className="mt-6 bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <h4 className="font-nature text-sm font-semibold text-emerald-800 mb-2">Meeting Options</h4>
            <div className="text-xs text-emerald-700 space-y-1">
              <p>• <strong>Video Call:</strong> Zoom, Google Meet, or FaceTime</p>
              <p>• <strong>Phone Call:</strong> Exchange numbers via email</p>
              <p>• <strong>In-Person:</strong> Local meetings by arrangement</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}