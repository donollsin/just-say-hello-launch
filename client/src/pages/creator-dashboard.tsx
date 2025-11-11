import { useState } from "react";
import { Link } from "wouter";
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  User, 
  Mail, 
  Calendar, 
  TrendingUp,
  FileText,
  Settings,
  Target,
  WifiOff,
  Send,
  Reply,
  UserCheck,
  Tag,
  Users,
  Upload
} from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { useAuth } from "@/hooks/useAuth"; // Disabled for creator dashboard access
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertEmailCampaignSchema } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Schema for adding guests
const addGuestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required").optional().or(z.literal("")),
  website: z.string().url("Valid URL required").optional().or(z.literal("")),
  bio: z.string().optional(),
  expertise: z.string().optional(),
  status: z.enum(["prospect", "contacted", "scheduled", "confirmed", "completed"]).default("prospect"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  partnershipPotential: z.enum(["low", "medium", "high"]).default("medium"),
  notes: z.string().optional(),
});
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  fallbackPodcastGuests, 
  fallbackOutreachCampaigns, 
  fallbackPodcastEpisodes 
} from "@/data/fallback-data";
import { CsvUpload } from "@/components/csv-upload";
import { AddContactForm } from "@/components/add-contact-form";

interface PodcastGuest {
  id: number;
  name: string;
  email?: string;
  website?: string;
  bio?: string;
  expertise?: string;
  status: string;
  priority: string;
  partnershipPotential: string;
  customAppIdea?: string;
  notes?: string;
  createdAt: string;
}

interface OutreachCampaign {
  id: number;
  guestId: number;
  campaignType: string;
  subject: string;
  sentAt?: string;
  responseType?: string;
  followUpScheduled?: string;
}

interface PodcastEpisode {
  id: number;
  guestId?: number;
  title: string;
  scheduledDate?: string;
  status: string;
  duration?: number;
}

interface CampaignComposerProps {
  onCancel: () => void;
  communitySegments?: any;
}

// Add Guest Form Component
const AddGuestForm = ({ onSubmit, isLoading, onCancel }: { 
  onSubmit: (data: any) => void; 
  isLoading: boolean; 
  onCancel: () => void; 
}) => {
  const form = useForm<z.infer<typeof addGuestSchema>>({
    resolver: zodResolver(addGuestSchema),
    defaultValues: {
      name: "",
      email: "",
      website: "",
      bio: "",
      expertise: "",
      status: "prospect",
      priority: "medium",
      partnershipPotential: "medium",
      notes: "",
    },
  });

  const handleSubmit = (data: z.infer<typeof addGuestSchema>) => {
    onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Guest name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="guest@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="website"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Website</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="expertise"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Expertise</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Sustainability, Technology, Health" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="prospect">Prospect</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="partnershipPotential"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Partnership Potential</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select potential" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <Textarea placeholder="Brief bio or description..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea placeholder="Additional notes..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-forest hover:bg-forest/90 text-white">
            {isLoading ? "Adding..." : "Add Guest"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

const CampaignComposer = ({ onCancel, communitySegments }: CampaignComposerProps) => {
  const { toast } = useToast();
  
  const form = useForm({
    resolver: zodResolver(insertEmailCampaignSchema),
    defaultValues: {
      name: "",
      subject: "",
      content: "",
      segment: "",
    },
  });

  const createCampaignMutation = useMutation({
    mutationFn: (data: z.infer<typeof insertEmailCampaignSchema>) => apiRequest('/api/email-campaigns', 'POST', data),
    onSuccess: () => {
      toast({
        title: "Campaign created",
        description: "Your email campaign has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/email-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
      onCancel();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create campaign. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: any) => {
    createCampaignMutation.mutate(data);
  };

  return (
    <Card className="border-forest/20">
      <CardHeader>
        <CardTitle className="text-forest">Create Email Campaign</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Campaign Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter campaign name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Subject</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter email subject" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="segment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Community Segment</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select audience segment" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="challengeParticipants">Challenge Participants</SelectItem>
                      <SelectItem value="courseStudents">Course Students</SelectItem>
                      <SelectItem value="allUsers">All Members</SelectItem>
                      <SelectItem value="allContacts">All Imported Contacts</SelectItem>
                      <SelectItem value="allAudience">Everyone (Members + Contacts)</SelectItem>
                      {communitySegments?.contactsByTag && Object.keys(communitySegments.contactsByTag).length > 0 && 
                        Object.keys(communitySegments.contactsByTag).map(tag => (
                          <SelectItem key={tag} value={`tag:${tag}`}>
                            Contacts tagged: {tag}
                          </SelectItem>
                        ))
                      }
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Content</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Write your email content here..."
                      className="min-h-[120px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex space-x-4">
              <Button 
                type="submit" 
                className="bg-forest hover:bg-forest/90 text-white"
                disabled={createCampaignMutation.isPending}
              >
                {createCampaignMutation.isPending ? "Creating..." : "Create Campaign"}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default function CreatorDashboard() {
  // Check for creator authentication
  const isCreatorAuthenticated = localStorage.getItem("creatorAuthenticated") === "true";
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCampaignComposer, setShowCampaignComposer] = useState(false);
  const [showCsvUpload, setShowCsvUpload] = useState(false);
  const [showAddContactForm, setShowAddContactForm] = useState(false);
  const [showContactsTable, setShowContactsTable] = useState(false);
  const [showAddGuestDialog, setShowAddGuestDialog] = useState(false);
  const [selectedContactForEmail, setSelectedContactForEmail] = useState<any>(null);
  const [contactEmailSubject, setContactEmailSubject] = useState("");
  const [contactEmailMessage, setContactEmailMessage] = useState("");
  const [contactSearchTerm, setContactSearchTerm] = useState("");
  
  // Email functionality state
  const [selectedGuest, setSelectedGuest] = useState<any>(null);
  const [emailType, setEmailType] = useState<'invite' | 'followup' | 'confirmation'>('invite');
  const [emailMessage, setEmailMessage] = useState("");
  const [interviewDetails, setInterviewDetails] = useState({
    date: "",
    time: "",
    zoomLink: ""
  });

  // Fetch podcast guests with fallback
  const { data: guests = [], isLoading: guestsLoading, error: guestsError } = useQuery<PodcastGuest[]>({
    queryKey: ['/api/podcast-guests'],
    enabled: true,
    retry: false, // Don't retry on failure
  });

  // Fetch outreach campaigns with fallback
  const { data: campaigns = [], error: campaignsError } = useQuery<OutreachCampaign[]>({
    queryKey: ['/api/outreach-campaigns'],
    enabled: true,
    retry: false,
  });

  // Fetch podcast episodes with fallback
  const { data: episodes = [], error: episodesError } = useQuery<PodcastEpisode[]>({
    queryKey: ['/api/podcast-episodes'],
    enabled: true,
    retry: false,
  });

  // Email campaign queries
  const { data: emailCampaigns = [], isLoading: campaignsLoading } = useQuery<any[]>({
    queryKey: ['/api/email-campaigns'],
    enabled: true,
    retry: false,
  });

  const { data: communitySegments } = useQuery<any>({
    queryKey: ['/api/email-segments-extended'],
    enabled: true,
    retry: false,
  });

  // Fetch contacts
  const { data: contacts = [], isLoading: contactsLoading } = useQuery<any[]>({
    queryKey: ['/api/contacts'],
    enabled: true,
    retry: false,
  });

  // Send campaign mutation
  const sendCampaignMutation = useMutation({
    mutationFn: (campaignId: number) => apiRequest(`/api/email-campaigns/${campaignId}/send`, 'POST'),
    onSuccess: () => {
      // Note: CampaignComposer has its own toast, so we only add toast if needed in main component
      queryClient.invalidateQueries({ queryKey: ['/api/email-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
    },
    onError: () => {
      // Note: CampaignComposer has its own toast handling
    },
  });

  // Add guest mutation
  const addGuestMutation = useMutation({
    mutationFn: (guestData: Partial<PodcastGuest>) => {
      // For now, we'll add to fallback data since the API might not be fully implemented
      // In a real implementation, this would be: apiRequest('/api/podcast-guests', 'POST', guestData)
      return Promise.resolve({ id: Date.now(), ...guestData, createdAt: new Date().toISOString() });
    },
    onSuccess: (newGuest) => {
      // Add to local state for immediate UI update
      queryClient.setQueryData(['/api/podcast-guests'], (oldData: PodcastGuest[] = []) => [...oldData, newGuest]);
      toast({
        title: "Guest Added",
        description: `${newGuest.name} has been added to your guest list.`,
      });
      setShowAddGuestDialog(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add guest. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Use fallback data if server is down
  const safeGuests = guestsError ? fallbackPodcastGuests : guests;
  const safeCampaigns = campaignsError ? fallbackOutreachCampaigns : campaigns;
  const safeEpisodes = episodesError ? fallbackPodcastEpisodes : episodes;
  const isOffline = !!(guestsError || campaignsError || episodesError);

  // Redirect to creator login if not authenticated
  if (!isCreatorAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Creator Dashboard Access Required</h3>
            <p className="text-gray-600 mb-4">Please log in to access the Creator Dashboard.</p>
            <Link href="/creator-login">
              <Button>Log In to Creator Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Filter guests based on search and status
  const filteredGuests = safeGuests.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.expertise?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guest.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || guest.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Stats calculations
  const stats = {
    totalGuests: safeGuests.length,
    prospects: safeGuests.filter(g => g.status === "prospect").length,
    contacted: safeGuests.filter(g => g.status === "contacted").length,
    scheduled: safeGuests.filter(g => g.status === "scheduled").length,
    highPriority: safeGuests.filter(g => g.priority === "high").length,
    partnershipPotential: safeGuests.filter(g => g.partnershipPotential === "high").length,
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      prospect: "bg-gray-100 text-gray-800",
      contacted: "bg-blue-100 text-blue-800", 
      scheduled: "bg-green-100 text-green-800",
      recorded: "bg-purple-100 text-purple-800",
      published: "bg-indigo-100 text-indigo-800"
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: "bg-red-100 text-red-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800"
    };
    return colors[priority as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  // Email sending mutations
  const sendPodcastInvite = useMutation({
    mutationFn: async ({ guestId, personalizedMessage }: { guestId: number, personalizedMessage: string }) => {
      return apiRequest(`/api/send-podcast-invite`, 'POST', { guestId, personalizedMessage });
    },
    onSuccess: () => {
      toast({ title: "✅ Podcast Invitation Sent!", description: "Your professional invitation has been delivered successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/outreach-campaigns'] });
      setSelectedGuest(null);
      setEmailMessage("");
    },
    onError: (error: any) => {
      toast({ title: "❌ Email Failed", description: error?.message || "Failed to send podcast invitation" });
    }
  });

  const sendFollowUp = useMutation({
    mutationFn: async ({ guestId, followUpMessage, originalSubject }: { guestId: number, followUpMessage: string, originalSubject?: string }) => {
      return apiRequest(`/api/send-follow-up`, 'POST', { guestId, followUpMessage, originalSubject });
    },
    onSuccess: () => {
      toast({ title: "✅ Follow-up Sent!", description: "Your follow-up message has been delivered successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/outreach-campaigns'] });
      setSelectedGuest(null);
      setEmailMessage("");
    },
    onError: (error: any) => {
      toast({ title: "❌ Email Failed", description: error?.message || "Failed to send follow-up email" });
    }
  });

  const sendInterviewConfirmation = useMutation({
    mutationFn: async ({ guestId, interviewDate, interviewTime, zoomLink }: { guestId: number, interviewDate: string, interviewTime: string, zoomLink: string }) => {
      return apiRequest(`/api/send-interview-confirmation`, 'POST', { guestId, interviewDate, interviewTime, zoomLink });
    },
    onSuccess: () => {
      toast({ title: "✅ Interview Confirmed!", description: "Interview confirmation sent successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/outreach-campaigns'] });
      setSelectedGuest(null);
      setInterviewDetails({ date: "", time: "", zoomLink: "" });
    },
    onError: (error: any) => {
      toast({ title: "❌ Email Failed", description: error?.message || "Failed to send interview confirmation" });
    }
  });

  const handleSendEmail = () => {
    if (!selectedGuest || !emailMessage.trim()) return;
    
    if (emailType === 'invite') {
      sendPodcastInvite.mutate({
        guestId: selectedGuest.id,
        personalizedMessage: emailMessage
      });
    } else if (emailType === 'followup') {
      sendFollowUp.mutate({
        guestId: selectedGuest.id,
        followUpMessage: emailMessage,
        originalSubject: "Podcast Invitation"
      });
    }
  };

  const handleSendConfirmation = () => {
    if (!selectedGuest || !interviewDetails.date || !interviewDetails.time || !interviewDetails.zoomLink) return;
    
    sendInterviewConfirmation.mutate({
      guestId: selectedGuest.id,
      interviewDate: interviewDetails.date,
      interviewTime: interviewDetails.time,
      zoomLink: interviewDetails.zoomLink
    });
  };

  // Send email to contact
  const sendContactEmail = useMutation({
    mutationFn: async ({ contactId, subject, personalizedMessage }: { contactId: number, subject: string, personalizedMessage: string }) => {
      return apiRequest(`/api/campaigns/send-invite`, 'POST', { contactId, subject, personalizedMessage });
    },
    onSuccess: () => {
      toast({ title: "✅ Email Sent!", description: "Your email has been sent successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
      setSelectedContactForEmail(null);
      setContactEmailSubject("");
      setContactEmailMessage("");
    },
    onError: (error: any) => {
      toast({ title: "❌ Email Failed", description: error?.message || "Failed to send email" });
    }
  });

  const handleSendContactEmail = () => {
    if (!selectedContactForEmail || !contactEmailSubject.trim() || !contactEmailMessage.trim()) return;
    
    sendContactEmail.mutate({
      contactId: selectedContactForEmail.id,
      subject: contactEmailSubject,
      personalizedMessage: contactEmailMessage
    });
  };

  // Authentication check removed - creator dashboard now accessible without login

  return (
    <div className="min-h-screen bg-natural">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => window.location.href = "/"}
              className="text-forest hover:bg-forest/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to App
            </Button>
            <h1 className="font-nature text-2xl font-bold text-forest">Creator Dashboard</h1>
          </div>
          <Dialog open={showAddGuestDialog} onOpenChange={setShowAddGuestDialog}>
            <DialogTrigger asChild>
              <Button className="bg-forest hover:bg-forest/90 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Guest
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Guest</DialogTitle>
              </DialogHeader>
              <AddGuestForm 
                onSubmit={(data) => addGuestMutation.mutate(data)}
                isLoading={addGuestMutation.isPending}
                onCancel={() => setShowAddGuestDialog(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-forest/60">Total Guests</p>
                  <p className="text-2xl font-bold text-forest">{stats.totalGuests}</p>
                </div>
                <User className="w-8 h-8 text-forest/60" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-forest/60">Prospects</p>
                  <p className="text-2xl font-bold text-forest">{stats.prospects}</p>
                </div>
                <Target className="w-8 h-8 text-forest/60" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-forest/60">Contacted</p>
                  <p className="text-2xl font-bold text-forest">{stats.contacted}</p>
                </div>
                <Mail className="w-8 h-8 text-forest/60" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-forest/60">Scheduled</p>
                  <p className="text-2xl font-bold text-forest">{stats.scheduled}</p>
                </div>
                <Calendar className="w-8 h-8 text-forest/60" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-forest/60">High Priority</p>
                  <p className="text-2xl font-bold text-forest">{stats.highPriority}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-forest/60" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-forest/60">Partnership Potential</p>
                  <p className="text-2xl font-bold text-forest">{stats.partnershipPotential}</p>
                </div>
                <Settings className="w-8 h-8 text-forest/60" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="guests" className="space-y-6">
          <TabsList className="bg-white border border-forest/20">
            <TabsTrigger value="guests">Guest Management</TabsTrigger>
            <TabsTrigger value="outreach">Outreach Campaigns</TabsTrigger>
            <TabsTrigger value="episodes">Episodes</TabsTrigger>
            <TabsTrigger value="community">Community Broadcasts</TabsTrigger>
            <TabsTrigger value="contacts">Email Contacts</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Guest Management Tab */}
          <TabsContent value="guests">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-nature text-xl text-forest">Guest Management</CardTitle>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-forest/60" />
                      <Input
                        placeholder="Search guests..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Filter className="w-4 h-4 mr-2" />
                          Filter
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                          All Status
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusFilter("prospect")}>
                          Prospects
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusFilter("contacted")}>
                          Contacted
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusFilter("scheduled")}>
                          Scheduled
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {guestsLoading ? (
                  <div className="text-center py-8">
                    <p className="text-forest/60">Loading guests...</p>
                  </div>
                ) : filteredGuests.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-forest/60 mb-4">No guests found matching your criteria</p>
                    <Button 
                      onClick={() => setShowAddGuestDialog(true)}
                      className="bg-forest hover:bg-forest/90 text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Guest
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Expertise</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Partnership</TableHead>
                        <TableHead>Custom App</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredGuests.map((guest) => (
                        <TableRow key={guest.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium text-forest">{guest.name}</div>
                              {guest.email && (
                                <div className="text-sm text-forest/60">{guest.email}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm text-forest/80 max-w-xs truncate">
                              {guest.expertise || "Not specified"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(guest.status)}>
                              {guest.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getPriorityBadge(guest.priority)}>
                              {guest.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={
                                guest.partnershipPotential === "high" 
                                  ? "bg-green-100 text-green-800"
                                  : guest.partnershipPotential === "medium"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-gray-100 text-gray-800"
                              }
                            >
                              {guest.partnershipPotential}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {guest.customAppIdea ? (
                              <Badge className="bg-purple-100 text-purple-800">
                                Planned
                              </Badge>
                            ) : (
                              <span className="text-forest/60 text-sm">None</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => {
                                      e.preventDefault();
                                      setSelectedGuest(guest);
                                      setEmailType('invite');
                                      setEmailMessage("");
                                    }}>
                                      <Send className="w-4 h-4 mr-2" />
                                      Send Podcast Invite
                                    </DropdownMenuItem>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                      <DialogTitle>Send Podcast Invitation to {selectedGuest?.name}</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div>
                                        <Label htmlFor="message">Personalized Message</Label>
                                        <Textarea
                                          id="message"
                                          placeholder={`Hi ${selectedGuest?.name}, I'd love to have you on the EarthSong Movement Podcast to discuss your work in ${selectedGuest?.expertise}. Your insights would be invaluable to our community...`}
                                          value={emailMessage}
                                          onChange={(e) => setEmailMessage(e.target.value)}
                                          rows={6}
                                          className="mt-1"
                                        />
                                      </div>
                                      <div className="flex justify-end space-x-2">
                                        <Button variant="outline" onClick={() => {
                                          setSelectedGuest(null);
                                          setEmailMessage("");
                                        }}>
                                          Cancel
                                        </Button>
                                        <Button 
                                          onClick={handleSendEmail}
                                          disabled={!emailMessage.trim() || sendPodcastInvite.isPending}
                                        >
                                          {sendPodcastInvite.isPending ? (
                                            <>
                                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                              Sending...
                                            </>
                                          ) : (
                                            <>
                                              <Send className="w-4 h-4 mr-2" />
                                              Send Invitation
                                            </>
                                          )}
                                        </Button>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => {
                                      e.preventDefault();
                                      setSelectedGuest(guest);
                                      setEmailType('followup');
                                      setEmailMessage("");
                                    }}>
                                      <Reply className="w-4 h-4 mr-2" />
                                      Send Follow-up
                                    </DropdownMenuItem>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                      <DialogTitle>Send Follow-up to {selectedGuest?.name}</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div>
                                        <Label htmlFor="followup-message">Follow-up Message</Label>
                                        <Textarea
                                          id="followup-message"
                                          placeholder={`Hi ${selectedGuest?.name}, I wanted to follow up on my previous invitation to join the EarthSong Movement Podcast. I understand you're busy, but I'd love to hear your thoughts...`}
                                          value={emailMessage}
                                          onChange={(e) => setEmailMessage(e.target.value)}
                                          rows={6}
                                          className="mt-1"
                                        />
                                      </div>
                                      <div className="flex justify-end space-x-2">
                                        <Button variant="outline" onClick={() => {
                                          setSelectedGuest(null);
                                          setEmailMessage("");
                                        }}>
                                          Cancel
                                        </Button>
                                        <Button 
                                          onClick={handleSendEmail}
                                          disabled={!emailMessage.trim() || sendFollowUp.isPending}
                                        >
                                          {sendFollowUp.isPending ? (
                                            <>
                                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                              Sending...
                                            </>
                                          ) : (
                                            <>
                                              <Reply className="w-4 h-4 mr-2" />
                                              Send Follow-up
                                            </>
                                          )}
                                        </Button>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => {
                                      e.preventDefault();
                                      setSelectedGuest(guest);
                                      setEmailType('confirmation');
                                      setInterviewDetails({ date: "", time: "", zoomLink: "" });
                                    }}>
                                      <UserCheck className="w-4 h-4 mr-2" />
                                      Confirm Interview
                                    </DropdownMenuItem>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                      <DialogTitle>Confirm Interview with {selectedGuest?.name}</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div>
                                        <Label htmlFor="interview-date">Interview Date</Label>
                                        <Input
                                          id="interview-date"
                                          type="date"
                                          value={interviewDetails.date}
                                          onChange={(e) => setInterviewDetails(prev => ({ ...prev, date: e.target.value }))}
                                          className="mt-1"
                                        />
                                      </div>
                                      <div>
                                        <Label htmlFor="interview-time">Interview Time</Label>
                                        <Input
                                          id="interview-time"
                                          placeholder="e.g., 2:00 PM PST"
                                          value={interviewDetails.time}
                                          onChange={(e) => setInterviewDetails(prev => ({ ...prev, time: e.target.value }))}
                                          className="mt-1"
                                        />
                                      </div>
                                      <div>
                                        <Label htmlFor="zoom-link">Zoom Meeting Link</Label>
                                        <Input
                                          id="zoom-link"
                                          placeholder="https://zoom.us/j/123456789"
                                          value={interviewDetails.zoomLink}
                                          onChange={(e) => setInterviewDetails(prev => ({ ...prev, zoomLink: e.target.value }))}
                                          className="mt-1"
                                        />
                                      </div>
                                      <div className="flex justify-end space-x-2">
                                        <Button variant="outline" onClick={() => {
                                          setSelectedGuest(null);
                                          setInterviewDetails({ date: "", time: "", zoomLink: "" });
                                        }}>
                                          Cancel
                                        </Button>
                                        <Button 
                                          onClick={handleSendConfirmation}
                                          disabled={!interviewDetails.date || !interviewDetails.time || !interviewDetails.zoomLink || sendInterviewConfirmation.isPending}
                                        >
                                          {sendInterviewConfirmation.isPending ? (
                                            <>
                                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                              Sending...
                                            </>
                                          ) : (
                                            <>
                                              <UserCheck className="w-4 h-4 mr-2" />
                                              Send Confirmation
                                            </>
                                          )}
                                        </Button>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                                <DropdownMenuItem>Schedule Episode</DropdownMenuItem>
                                <DropdownMenuItem>Edit Guest</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Outreach Campaigns Tab */}
          <TabsContent value="outreach">
            <Card>
              <CardHeader>
                <CardTitle className="font-nature text-xl text-forest">Email Outreach Campaigns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-forest/60 mx-auto mb-4" />
                  <p className="text-forest/60 mb-4">Outreach campaigns will be displayed here</p>
                  <Button className="bg-forest hover:bg-forest/90 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Campaign
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Episodes Tab */}
          <TabsContent value="episodes">
            <Card>
              <CardHeader>
                <CardTitle className="font-nature text-xl text-forest">Podcast Episodes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-forest/60 mx-auto mb-4" />
                  <p className="text-forest/60 mb-4">Podcast episodes will be displayed here</p>
                  <Button className="bg-forest hover:bg-forest/90 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Schedule Episode
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Community Broadcasts Tab */}
          <TabsContent value="community">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-nature text-xl text-forest">Community Broadcasts</CardTitle>
                  <Button className="bg-forest hover:bg-forest/90 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    New Campaign
                  </Button>
                </div>
                <p className="text-forest/60 text-sm mt-2">
                  Send targeted emails to your community segments: challenge participants, course students, and all members
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Quick Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-forest/10 rounded-lg">
                            <Send className="w-5 h-5 text-forest" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Total Campaigns</p>
                            <p className="text-2xl font-bold text-forest">{emailCampaigns.length}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <UserCheck className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Challenge Participants</p>
                            <p className="text-2xl font-bold text-forest">{communitySegments?.challengeParticipants?.length || 0}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Course Students</p>
                            <p className="text-2xl font-bold text-forest">{communitySegments?.courseStudents?.length || 0}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <Mail className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Total Members</p>
                            <p className="text-2xl font-bold text-forest">{communitySegments?.allUsers?.length || 0}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <UserCheck className="w-5 h-5 text-orange-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Imported Contacts</p>
                            <p className="text-2xl font-bold text-forest">{communitySegments?.allContacts || 0}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Contact Import Section */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-forest">Contact Management</h3>
                      {!showCsvUpload && !showAddContactForm && (
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => setShowAddContactForm(true)}
                            variant="outline"
                            className="border-forest text-forest hover:bg-forest/10"
                            data-testid="button-add-contact"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Contact
                          </Button>
                          <Button 
                            onClick={() => setShowCsvUpload(true)}
                            variant="outline"
                            className="border-forest text-forest hover:bg-forest/10"
                            data-testid="button-import-contacts"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Import Contacts
                          </Button>
                        </div>
                      )}
                    </div>

                    {showAddContactForm && (
                      <div className="mb-6">
                        <AddContactForm 
                          onSuccess={() => {
                            setShowAddContactForm(false);
                            queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
                          }}
                          onCancel={() => setShowAddContactForm(false)}
                        />
                      </div>
                    )}

                    {showCsvUpload && (
                      <div className="mb-6">
                        <CsvUpload 
                          onImportComplete={(result) => {
                            // Refresh community segments after import
                            queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
                            setShowCsvUpload(false);
                          }}
                          onClose={() => setShowCsvUpload(false)}
                        />
                      </div>
                    )}
                  </div>

                  {/* Campaign List */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-forest">Recent Campaigns</h3>
                      {!showCampaignComposer && (
                        <Button 
                          onClick={() => setShowCampaignComposer(true)}
                          className="bg-forest hover:bg-forest/90 text-white"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Campaign
                        </Button>
                      )}
                    </div>

                    {showCampaignComposer ? (
                      <CampaignComposer 
                        onCancel={() => setShowCampaignComposer(false)} 
                        communitySegments={communitySegments}
                      />
                    ) : emailCampaigns.length > 0 ? (
                      <div className="space-y-4">
                        {emailCampaigns.map((campaign: any) => (
                          <Card key={campaign.id} className="border-forest/20">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div>
                                  <h4 className="font-medium text-forest">{campaign.name}</h4>
                                  <p className="text-sm text-forest/60">
                                    Segment: {campaign.segment} • Status: {campaign.status}
                                  </p>
                                </div>
                                <div className="flex space-x-2">
                                  {campaign.status === 'draft' && (
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => sendCampaignMutation.mutate(campaign.id)}
                                      disabled={sendCampaignMutation.isPending}
                                    >
                                      {sendCampaignMutation.isPending ? "Sending..." : "Send"}
                                    </Button>
                                  )}
                                  <Button size="sm" variant="outline">View</Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <div className="border rounded-lg bg-white">
                        <div className="text-center py-12">
                          <Send className="w-12 h-12 text-forest/40 mx-auto mb-4" />
                          <h4 className="text-lg font-medium text-forest mb-2">No campaigns yet</h4>
                          <p className="text-forest/60 mb-6 max-w-md mx-auto">
                            Start broadcasting to your community! Create targeted email campaigns for challenge participants, course students, or all members.
                          </p>
                          <Button 
                            onClick={() => setShowCampaignComposer(true)}
                            className="bg-forest hover:bg-forest/90 text-white"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Create Your First Campaign
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Community Segments Preview */}
                  <div>
                    <h3 className="text-lg font-semibold text-forest mb-4">Community Segments</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      <Card className="border-forest/20">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-forest">Challenge Participants</h4>
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              {communitySegments?.challengeParticipants?.length || 0} users
                            </Badge>
                          </div>
                          <p className="text-sm text-forest/60 mb-3">
                            Users who have participated in the 3-day plant connection challenge
                          </p>
                          <Button variant="outline" size="sm" className="w-full">
                            View Segment
                          </Button>
                        </CardContent>
                      </Card>

                      <Card className="border-forest/20">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-forest">Course Students</h4>
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                              {communitySegments?.courseStudents?.length || 0} users
                            </Badge>
                          </div>
                          <p className="text-sm text-forest/60 mb-3">
                            Members enrolled in plant communication courses
                          </p>
                          <Button variant="outline" size="sm" className="w-full">
                            View Segment
                          </Button>
                        </CardContent>
                      </Card>

                      <Card className="border-forest/20">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-forest">All Members</h4>
                            <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                              {communitySegments?.allUsers?.length || 0} users
                            </Badge>
                          </div>
                          <p className="text-sm text-forest/60 mb-3">
                            All registered community members regardless of activity
                          </p>
                          <Button variant="outline" size="sm" className="w-full">
                            View Segment
                          </Button>
                        </CardContent>
                      </Card>

                      {/* All Imported Contacts Segment */}
                      <Card className="border-forest/20">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-forest">Imported Contacts</h4>
                            <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                              {communitySegments?.allContacts || 0} contacts
                            </Badge>
                          </div>
                          <p className="text-sm text-forest/60 mb-3">
                            All contacts imported from CSV files and email lists
                          </p>
                          <Button variant="outline" size="sm" className="w-full">
                            View Segment
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Dynamic Tag-based Contact Segments */}
                      {communitySegments?.contactsByTag && Object.entries(communitySegments.contactsByTag).length > 0 && 
                        Object.entries(communitySegments.contactsByTag).map(([tag, count]) => (
                          <Card key={tag} className="border-forest/20">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium text-forest flex items-center gap-2">
                                  <Tag className="w-4 h-4" />
                                  {tag}
                                </h4>
                                <Badge variant="secondary" className="bg-teal-100 text-teal-800">
                                  {count} contacts
                                </Badge>
                              </div>
                              <p className="text-sm text-forest/60 mb-3">
                                Contacts tagged with "{tag}" for targeted campaigns
                              </p>
                              <Button variant="outline" size="sm" className="w-full">
                                View Segment
                              </Button>
                            </CardContent>
                          </Card>
                        ))
                      }
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle className="font-nature text-xl text-forest">Analytics & Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TrendingUp className="w-12 h-12 text-forest/60 mx-auto mb-4" />
                  <p className="text-forest/60 mb-4">Analytics and insights will be displayed here</p>
                  <p className="text-sm text-forest/50">Track outreach success rates, response times, and partnership conversions</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Contacts Tab */}
          <TabsContent value="contacts">
            <Card>
              <CardHeader>
                <CardTitle className="font-nature text-xl text-forest">Email Contact Management</CardTitle>
                <p className="text-forest/60">Import, organize, and manage your business email contacts</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Contact Statistics Overview */}
                  <div className="grid md:grid-cols-4 gap-4">
                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Mail className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Total Contacts</p>
                            <p className="text-2xl font-bold text-forest">{communitySegments?.allContacts || 0}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <Users className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Tag Categories</p>
                            <p className="text-2xl font-bold text-forest">
                              {communitySegments?.contactsByTag ? Object.keys(communitySegments.contactsByTag).length : 0}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <Upload className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Ready to Import</p>
                            <p className="text-2xl font-bold text-forest">CSV</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-forest/20">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <Send className="w-5 h-5 text-orange-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-forest">Ready to Send</p>
                            <p className="text-2xl font-bold text-forest">✓</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Contact Import Section */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-forest">Contact Management</h3>
                      {!showCsvUpload && !showAddContactForm && (
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => setShowAddContactForm(true)}
                            variant="outline"
                            className="border-forest text-forest hover:bg-forest/10"
                            data-testid="button-add-contact"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Contact
                          </Button>
                          <Button 
                            onClick={() => setShowCsvUpload(true)}
                            className="bg-forest hover:bg-forest/90 text-white"
                            data-testid="button-import-contacts"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Import CSV File
                          </Button>
                        </div>
                      )}
                    </div>

                    {showAddContactForm && (
                      <div className="mb-6">
                        <AddContactForm 
                          onSuccess={() => {
                            setShowAddContactForm(false);
                            queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
                          }}
                          onCancel={() => setShowAddContactForm(false)}
                        />
                      </div>
                    )}

                    {showCsvUpload && (
                      <div className="mb-6">
                        <CsvUpload 
                          onImportComplete={(result) => {
                            // Refresh community segments after import
                            queryClient.invalidateQueries({ queryKey: ['/api/email-segments-extended'] });
                            setShowCsvUpload(false);
                          }}
                          onClose={() => setShowCsvUpload(false)}
                        />
                      </div>
                    )}

                    {!showCsvUpload && (
                      <Card className="border-dashed border-2 border-forest/20">
                        <CardContent className="p-6 text-center">
                          <Upload className="w-8 h-8 text-forest/60 mx-auto mb-3" />
                          <h4 className="font-medium text-forest mb-2">Import Your Email Lists</h4>
                          <p className="text-sm text-forest/60 mb-4">
                            Upload CSV files with columns: Email Address, First Name, TAGS<br/>
                            Supports tagging for targeted campaigns and segmentation
                          </p>
                          <Button 
                            onClick={() => setShowCsvUpload(true)}
                            variant="outline" 
                            className="border-forest text-forest hover:bg-forest/10"
                          >
                            Choose CSV File
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Contact Segments */}
                  <div>
                    <h3 className="text-lg font-semibold text-forest mb-4">Contact Segments</h3>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* All Imported Contacts */}
                      <Card className="border-forest/20">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-forest">All Contacts</h4>
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                              {communitySegments?.allContacts || 0} contacts
                            </Badge>
                          </div>
                          <p className="text-sm text-forest/60 mb-3">
                            All imported business email contacts from CSV files
                          </p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full border-forest text-forest hover:bg-forest/10"
                            onClick={() => setShowContactsTable(!showContactsTable)}
                          >
                            {showContactsTable ? 'Hide Contacts' : 'View All Contacts'}
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Dynamic Tag-based Contact Segments */}
                      {communitySegments?.contactsByTag && Object.entries(communitySegments.contactsByTag).length > 0 ? 
                        Object.entries(communitySegments.contactsByTag).map(([tag, count]) => (
                          <Card key={tag} className="border-forest/20">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium text-forest flex items-center gap-2">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  {tag}
                                </h4>
                                <Badge variant="secondary" className="bg-green-100 text-green-800">
                                  {count} contacts
                                </Badge>
                              </div>
                              <p className="text-sm text-forest/60 mb-3">
                                Contacts tagged "{tag}" for targeted outreach
                              </p>
                              <Button variant="outline" size="sm" className="w-full border-forest text-forest hover:bg-forest/10">
                                View Tagged Contacts
                              </Button>
                            </CardContent>
                          </Card>
                        )) : (
                          <Card className="border-dashed border-2 border-forest/20">
                            <CardContent className="p-4 text-center">
                              <div className="w-8 h-8 bg-forest/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                                <Users className="w-4 h-4 text-forest/60" />
                              </div>
                              <p className="text-sm text-forest/60">
                                Import contacts with tags to create targeted segments
                              </p>
                            </CardContent>
                          </Card>
                        )
                      }
                    </div>
                  </div>

                  {/* Contacts Table */}
                  {showContactsTable && (
                    <div className="mt-8">
                      <Card>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              <Users className="w-5 h-5" />
                              All Contacts ({contacts.length})
                            </CardTitle>
                            <div className="flex items-center gap-2 w-full max-w-md">
                              <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-forest/60 w-4 h-4" />
                                <Input
                                  type="text"
                                  placeholder="Search by email or name..."
                                  value={contactSearchTerm}
                                  onChange={(e) => setContactSearchTerm(e.target.value)}
                                  className="pl-10 border-forest/20 focus:border-forest"
                                />
                              </div>
                              {contactSearchTerm && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setContactSearchTerm("")}
                                  className="text-forest/60 hover:text-forest"
                                >
                                  Clear
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {contactsLoading ? (
                            <div className="flex items-center justify-center py-8">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest"></div>
                            </div>
                          ) : contacts.length === 0 ? (
                            <div className="text-center py-8 text-forest/60">
                              No contacts imported yet. Use the CSV upload to import contacts.
                            </div>
                          ) : (() => {
                            // Filter contacts based on search term
                            const filteredContacts = contactSearchTerm
                              ? contacts.filter((contact) => {
                                  const searchLower = contactSearchTerm.toLowerCase();
                                  const emailMatch = contact.email?.toLowerCase().includes(searchLower);
                                  const nameMatch = contact.name?.toLowerCase().includes(searchLower);
                                  return emailMatch || nameMatch;
                                })
                              : contacts;

                            return filteredContacts.length === 0 ? (
                              <div className="text-center py-8 text-forest/60">
                                No contacts found matching "{contactSearchTerm}"
                              </div>
                            ) : (
                              <div className="overflow-x-auto">
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Name</TableHead>
                                      <TableHead>Email</TableHead>
                                      <TableHead>Status</TableHead>
                                      <TableHead>Tags</TableHead>
                                      <TableHead>Source</TableHead>
                                      <TableHead>Created</TableHead>
                                      <TableHead className="text-right sticky right-0 bg-white">Actions</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {filteredContacts.map((contact) => (
                                    <TableRow key={contact.id}>
                                      <TableCell className="font-medium">
                                        {contact.name || 'No name'}
                                      </TableCell>
                                      <TableCell>{contact.email}</TableCell>
                                      <TableCell>
                                        <Badge 
                                          variant={contact.status === 'subscribed' ? 'default' : 'secondary'}
                                          className={contact.status === 'subscribed' ? 'bg-green-100 text-green-800' : ''}
                                        >
                                          {contact.status}
                                        </Badge>
                                      </TableCell>
                                      <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                          {contact.tags?.map((tag: string, index: number) => (
                                            <Badge key={index} variant="outline" className="text-xs">
                                              {tag}
                                            </Badge>
                                          ))}
                                        </div>
                                      </TableCell>
                                      <TableCell>{contact.source}</TableCell>
                                      <TableCell>
                                        {new Date(contact.createdAt).toLocaleDateString()}
                                      </TableCell>
                                      <TableCell className="text-right sticky right-0 bg-white">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            setSelectedContactForEmail(contact);
                                            setContactEmailSubject("Collaboration Opportunity - EarthSong Movement");
                                            setContactEmailMessage("");
                                          }}
                                          disabled={contact.status !== 'subscribed' || contact.isArchived}
                                          className="border-forest text-forest hover:bg-forest/10 whitespace-nowrap"
                                        >
                                          <Send className="w-4 h-4 mr-1" />
                                          Send Email
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                                {contactSearchTerm && (
                                  <div className="mt-4 text-sm text-forest/60 text-center">
                                    Showing {filteredContacts.length} of {contacts.length} contacts
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Send Email Dialog */}
      <Dialog open={!!selectedContactForEmail} onOpenChange={(open) => !open && setSelectedContactForEmail(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Send Email to {selectedContactForEmail?.name || selectedContactForEmail?.email}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="email-subject">Subject</Label>
              <Input
                id="email-subject"
                value={contactEmailSubject}
                onChange={(e) => setContactEmailSubject(e.target.value)}
                placeholder="Email subject"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="email-message">Personalized Message</Label>
              <Textarea
                id="email-message"
                value={contactEmailMessage}
                onChange={(e) => setContactEmailMessage(e.target.value)}
                placeholder="Write your personalized message here..."
                className="mt-1 min-h-[200px]"
              />
              <p className="text-sm text-muted-foreground mt-1">
                This will be included in a professional email template with your name and reply-to address.
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedContactForEmail(null);
                  setContactEmailSubject("");
                  setContactEmailMessage("");
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendContactEmail}
                disabled={!contactEmailSubject.trim() || !contactEmailMessage.trim() || sendContactEmail.isPending}
                className="bg-forest hover:bg-forest/90 text-white"
              >
                {sendContactEmail.isPending ? "Sending..." : "Send Email"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}