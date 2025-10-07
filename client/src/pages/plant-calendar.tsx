import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Users, 
  Plus,
  Video,
  Phone,
  MapPin,
  Leaf,
  CheckCircle,
  User
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function PlantCalendar() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [demoCreatedSlots, setDemoCreatedSlots] = useState<any[]>([]);

  // For demo purposes, simulate membership access via localStorage
  const isMember = localStorage.getItem('demoMembership') === 'active';
  
  // Form state for creating availability
  const [formData, setFormData] = useState({
    date: '',
    timeSlot: '',
    timezone: 'EST',
    location: '',
    hostName: '',
    discussionTopic: ''
  });

  // Form state for meeting confirmation
  const [confirmationData, setConfirmationData] = useState({
    personalMessage: ''
  });

  // Fetch available calendar slots
  const { data: calendarSlots = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/plant-calendar-slots'],
    enabled: isMember,
    retry: false,
  });

  // Create availability slot
  const createSlotMutation = useMutation({
    mutationFn: async (slotData: any) => {
      // Check if we're in demo mode
      const isDemoMode = localStorage.getItem('demoMembership') === 'active';
      
      if (isDemoMode) {
        // For demo mode, create a new slot and add it to the list
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const newSlot = {
          id: Date.now(), // Use timestamp as unique ID
          hostId: 1,
          hostName: slotData.hostName || "Demo Member",
          hostEmail: "demo@earthsong.org",
          date: slotData.date,
          timeSlot: `${slotData.timeSlot} ${slotData.timezone}`,
          topic: slotData.discussionTopic || "Plant Communication Discussion",
          description: slotData.discussionTopic 
            ? `Discussion topic: ${slotData.discussionTopic} (Location: ${slotData.location})`
            : `Available for plant communication discussion at ${slotData.location}`,
          location: slotData.location,
          maxParticipants: 1,
          currentParticipants: 0,
          isAvailable: true,
          meetingLink: `https://zoom.us/j/demo-${Date.now()}`,
          createdAt: new Date().toISOString()
        };
        
        setDemoCreatedSlots(prev => [newSlot, ...prev]);
        return { success: true, slotData: newSlot };
      } else {
        // Real API call for production
        await apiRequest("POST", "/api/plant-calendar-slots", {
          date: slotData.date,
          timeSlot: `${slotData.timeSlot} ${slotData.timezone}`,
          topic: "Plant Communication Discussion",
          description: `Available for plant communication discussion at ${slotData.location}`,
          location: slotData.location,
          hostId: 1,
          hostName: "Demo Member", 
          hostEmail: "demo@earthsong.org"
        });
      }
    },
    onSuccess: () => {
      toast({
        title: "Availability Posted!",
        description: "Your plant communication session is now available for others to join.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/plant-calendar-slots'] });
      setShowCreateForm(false);
      setFormData({ date: '', timeSlot: '', timezone: 'EST', location: '', hostName: '', discussionTopic: '' });
    },
    onError: () => {
      toast({
        title: "Failed to Post",
        description: "Unable to create availability slot. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Confirm meeting
  const confirmMeetingMutation = useMutation({
    mutationFn: async ({ slotId, message }: { slotId: number; message: string }) => {
      // Check if we're in demo mode (using localStorage demo membership)
      const isDemoMode = localStorage.getItem('demoMembership') === 'active';
      
      if (isDemoMode) {
        // For demo mode, mark the slot as unavailable
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setDemoCreatedSlots(prev => 
          prev.map(slot => 
            slot.id === slotId 
              ? { ...slot, currentParticipants: slot.currentParticipants + 1, isAvailable: false }
              : slot
          )
        );
        
        return { success: true, slotId, message };
      } else {
        // Real API call for production
        await apiRequest("POST", "/api/confirm-plant-meeting", {
          slotId,
          participantId: 2, // Demo participant ID
          participantName: "Demo Participant",
          participantEmail: "participant@earthsong.org",
          personalMessage: message
        });
      }
    },
    onSuccess: () => {
      toast({
        title: "Meeting Confirmed!",
        description: "Your plant communication session has been confirmed. The host will be in touch soon.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/plant-calendar-slots'] });
      setShowConfirmDialog(false);
      setSelectedSlot(null);
      setConfirmationData({ personalMessage: '' });
    },
    onError: () => {
      toast({
        title: "Confirmation Failed",
        description: "Unable to confirm meeting. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!isMember) {
    return (
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 py-6">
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
              <Calendar className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-nature text-xl font-bold text-forest mb-3">
              Plant Communication Calendar
            </h2>
            <p className="text-leaf/60 mb-6 leading-relaxed">
              Connect with other plant communicators to discuss your attunement experiences, successes, and failures. 
              Post your availability and let fellow members join you directly.
            </p>
            <div className="space-y-3">
              <Button 
                onClick={() => setLocation('/membership')}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium"
              >
                <Users className="w-4 h-4 mr-2" />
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

  // Sample calendar data for demo
  const sampleSlots = [
    {
      id: 1,
      hostName: 'Sarah Chen',
      hostEmail: 'sarah@earthsong.org',
      date: '2025-07-27',
      timeSlot: '2:00 PM - 3:00 PM EST',
      topic: 'Plant Communication Discussion',
      description: 'Available for plant communication discussion at Central Park, NYC',
      location: 'Central Park, NYC',
      maxParticipants: 1,
      currentParticipants: 0,
      isAvailable: true,
      meetingLink: 'https://zoom.us/j/auto-generated-123'
    },
    {
      id: 2,
      hostName: 'Maya Rodriguez',
      hostEmail: 'maya@earthsong.org', 
      date: '2025-07-28',
      timeSlot: '10:00 AM - 11:00 AM EST',
      topic: 'Plant Communication Discussion',
      description: 'Available for plant communication discussion at Golden Gate Park, SF',
      location: 'Golden Gate Park, SF',
      maxParticipants: 1,
      currentParticipants: 0,
      isAvailable: true,
      meetingLink: 'https://meet.google.com/auto-generated-abc'
    },
    {
      id: 3,
      hostName: 'James Wilson',
      hostEmail: 'james@earthsong.org',
      date: '2025-07-29',
      timeSlot: '6:00 PM - 7:00 PM EST',
      topic: 'Plant Communication Discussion',
      description: 'Available for plant communication discussion at Prospect Park, Brooklyn',
      location: 'Prospect Park, Brooklyn',
      maxParticipants: 1,
      currentParticipants: 0,
      isAvailable: true,
      meetingLink: 'https://zoom.us/j/auto-generated-456'
    }
  ];

  // Combine sample slots with demo-created slots
  const isDemoMode = localStorage.getItem('demoMembership') === 'active';
  const currentSlots: any[] = isDemoMode 
    ? [...demoCreatedSlots, ...sampleSlots] 
    : (Array.isArray(calendarSlots) && calendarSlots.length > 0) ? calendarSlots : sampleSlots;

  return (
    <div className="min-h-screen bg-natural">
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 py-6">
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
            Post Availability
          </Button>
        </div>

        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <h1 className="font-nature text-xl font-bold text-forest">Plant Communication Calendar</h1>
          </div>
          <p className="text-leaf/60 text-sm leading-relaxed">
            Connect with other plant communicators to discuss your attunement experiences. Your successes and your failures. 
            This is the way we learn, share and develop consensual reality that acknowledges plant sentience and consciousness.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-leaf/60">
            Loading available sessions...
          </div>
        ) : currentSlots.length === 0 ? (
          <Card className="shadow-sm border-sage/10">
            <CardContent className="p-8 text-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-nature text-lg font-semibold text-forest mb-2">
                No Available Sessions
              </h3>
              <p className="text-leaf/60 text-sm mb-4">
                Be the first to post your availability for plant communication discussions.
              </p>
              <Button
                onClick={() => setShowCreateForm(true)}
                className="bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Post Your Availability
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {currentSlots.map((slot: any) => (
              <Card key={slot.id} className="shadow-sm border-sage/10 hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-nature text-lg font-semibold text-forest">
                          {slot.topic}
                        </h3>
                        {slot.isAvailable ? (
                          <Badge className="bg-emerald-100 text-emerald-700 text-xs">
                            Available
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">
                            Full
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-xs text-leaf/50 mb-3">
                        <div className="flex items-center space-x-1">
                          <User className="w-3 h-3" />
                          <span>with {slot.hostName}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>{slot.location || 'Location TBD'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center space-x-2 text-sm font-medium text-emerald-800">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(slot.date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            month: 'long', 
                            day: 'numeric' 
                          })}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-emerald-600 mt-1">
                          <Clock className="w-4 h-4" />
                          <span>{slot.timeSlot}</span>
                        </div>
                      </div>
                      {slot.isAvailable ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedSlot(slot);
                            setShowConfirmDialog(true);
                          }}
                          disabled={confirmMeetingMutation.isPending}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm px-4 py-2"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Confirm Meeting
                        </Button>
                      ) : (
                        <Button size="sm" disabled className="text-sm px-4 py-2">
                          Session Full
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-leaf/40 italic">
                    Meeting link auto-generated upon confirmation
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Create Availability Form */}
        <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="font-nature text-lg text-forest">Post Your Availability</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-forest mb-2">Your Name</label>
                <Input
                  type="text"
                  placeholder="Enter your name"
                  value={formData.hostName}
                  onChange={(e) => setFormData({ ...formData, hostName: e.target.value })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-forest mb-2">What would you like to discuss?</label>
                <Textarea
                  placeholder="e.g., Connecting with my houseplants, learning plant communication techniques, sharing experiences with medicinal herbs, etc."
                  value={formData.discussionTopic}
                  onChange={(e) => setFormData({ ...formData, discussionTopic: e.target.value })}
                  className="w-full h-20 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-forest mb-2">Date</label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-forest mb-2">Time</label>
                  <Input
                    placeholder="e.g., 2:00 PM - 3:00 PM"
                    value={formData.timeSlot}
                    onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest mb-2">Timezone</label>
                  <select
                    value={formData.timezone}
                    onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="EST">EST</option>
                    <option value="CST">CST</option>
                    <option value="MST">MST</option>
                    <option value="PST">PST</option>
                    <option value="GMT">GMT</option>
                    <option value="CET">CET</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-forest mb-2">Location</label>
                <Input
                  placeholder="e.g., Central Park, NYC or Online"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <Button
                  onClick={() => setShowCreateForm(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => createSlotMutation.mutate(formData)}
                  disabled={!formData.hostName || !formData.discussionTopic || !formData.date || !formData.timeSlot || !formData.location || createSlotMutation.isPending}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  Post Availability
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Confirm Meeting Dialog */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="font-nature text-lg text-forest">Confirm Plant Communication Session</DialogTitle>
            </DialogHeader>
            {selectedSlot && (
              <div className="space-y-4">
                <div className="bg-emerald-50 rounded-lg p-4">
                  <h4 className="font-medium text-emerald-800 mb-2">{selectedSlot.topic}</h4>
                  <div className="text-sm text-emerald-600 space-y-1">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span>with {selectedSlot.hostName}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(selectedSlot.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{selectedSlot.timeSlot}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest mb-2">
                    Personal Message (Optional)
                  </label>
                  <Textarea
                    placeholder="Share why you're interested in this discussion..."
                    value={confirmationData.personalMessage}
                    onChange={(e) => setConfirmationData({ ...confirmationData, personalMessage: e.target.value })}
                    className="w-full h-20"
                  />
                </div>
                <div className="flex space-x-3 pt-4">
                  <Button
                    onClick={() => setShowConfirmDialog(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => confirmMeetingMutation.mutate({ 
                      slotId: selectedSlot.id, 
                      message: confirmationData.personalMessage 
                    })}
                    disabled={confirmMeetingMutation.isPending}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                  >
                    Confirm Meeting
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Information Card */}
        <Card className="mt-6 bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <h4 className="font-nature text-sm font-semibold text-emerald-800 mb-2">
              How Plant Communication Sessions Work
            </h4>
            <div className="text-xs text-emerald-700 space-y-2">
              <p>• <strong>Simple Posting:</strong> Just add date, time, timezone, and location</p>
              <p>• <strong>Auto Meeting Links:</strong> System generates video call links automatically</p>
              <p>• <strong>Meeting Reminders:</strong> Automatic notifications on meeting day</p>
              <p>• <strong>Direct Connection:</strong> No admin needed - members connect directly</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}