import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Calendar, Heart, MessageSquare, Trash2 } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { PlantGreeting } from "@/types";

export default function Gallery() {
  const [, setLocation] = useLocation();
  const { state, refreshState } = useLocalStorage();
  const [selectedGreeting, setSelectedGreeting] = useState<PlantGreeting | null>(null);

  // Force refresh when gallery mounts
  useEffect(() => {
    refreshState();
  }, []);

  const { greetings } = state;

  // Debug logging for gallery
  console.log('Gallery debug:', {
    totalGreetings: greetings.length,
    greetings: greetings.map(g => ({ day: g.day, plantNumber: g.plantNumber, hasPhoto: !!g.photoPath, hasReflection: !!g.reflection })),
    rawGreetings: greetings
  });
  
  console.log('Gallery conditional check:', greetings.length === 0 ? 'SHOWING EMPTY' : 'SHOWING GREETINGS');

  const groupedGreetings = greetings.reduce((acc, greeting) => {
    const day = greeting.day;
    if (!acc[day]) acc[day] = [];
    acc[day].push(greeting);
    return acc;
  }, {} as Record<number, PlantGreeting[]>);
  
  console.log('Grouped greetings:', groupedGreetings);
  console.log('Object.entries(groupedGreetings):', Object.entries(groupedGreetings));

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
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
            onClick={() => setLocation("/challenge")}
            className="text-leaf hover:bg-sage/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="font-nature text-xl font-bold text-forest">Your Garden</h1>
            <p className="text-sm text-leaf/60">{greetings.length} plant greetings</p>
            <p className="text-xs text-sage/80 mt-1">Tap any photo to view your reflection</p>
          </div>
          <div className="w-16"></div> {/* Spacer for centering */}
        </div>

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

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {dayGreetings
                      .sort((a, b) => a.plantNumber - b.plantNumber)
                      .map((greeting) => (
                        <Card 
                          key={greeting.id}
                          className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow border-sage/10"
                          onClick={() => setSelectedGreeting(greeting)}
                        >
                          <div className="relative aspect-square">
                            {greeting.photoPath ? (
                              <img
                                src={greeting.photoPath}
                                alt={`Plant ${greeting.plantNumber} from day ${greeting.day}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-sage/10 flex items-center justify-center">
                                <Heart className="w-8 h-8 text-sage/50" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent">
                              <div className="absolute bottom-2 left-2 right-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-white text-xs font-medium">
                                    Plant {greeting.plantNumber}
                                  </span>
                                  <div className="flex items-center space-x-1">
                                    {greeting.reflection && (
                                      <MessageSquare className="w-3 h-3 text-white/80" />
                                    )}
                                    <span className="text-white/70 text-xs">Tap for reflection</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={!!selectedGreeting} onOpenChange={() => setSelectedGreeting(null)}>
        <DialogContent className="max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle className="font-nature text-xl text-forest">
              Plant Greeting
            </DialogTitle>
          </DialogHeader>
          
          {selectedGreeting && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm text-leaf/60">
                <span>Day {selectedGreeting.day} • Plant {selectedGreeting.plantNumber}</span>
                <span>{formatDate(selectedGreeting.createdAt)}</span>
              </div>

              {selectedGreeting.photoPath && (
                <div className="relative aspect-square rounded-lg overflow-hidden">
                  <img
                    src={selectedGreeting.photoPath}
                    alt={`Plant ${selectedGreeting.plantNumber} from day ${selectedGreeting.day}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="bg-sage/10 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <MessageSquare className="w-4 h-4 text-forest" />
                  <span className="text-sm font-medium text-forest">Your Reflection</span>
                </div>
                {selectedGreeting.reflection ? (
                  <p className="text-leaf/80 text-sm leading-relaxed">
                    {selectedGreeting.reflection}
                  </p>
                ) : (
                  <p className="text-leaf/50 text-sm italic">
                    No reflection saved for this plant connection.
                  </p>
                )}
                <div className="text-xs text-leaf/40 mt-2">
                  Debug: reflection = "{selectedGreeting.reflection}"
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedGreeting(null)}
                  className="border-sage/30"
                >
                  Close
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive border-destructive/30 hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
