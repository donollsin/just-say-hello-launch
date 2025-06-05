import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { NavigationHeader } from '@/components/navigation-header';
import { Heart, ArrowLeft, Calendar, MessageSquare } from 'lucide-react';
import type { PlantGreeting } from '@/types';

export default function Gallery() {
  const [, setLocation] = useLocation();
  const { state } = useLocalStorage();
  const [selectedGreeting, setSelectedGreeting] = useState<PlantGreeting | null>(null);

  const greetings = state.greetings || [];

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
            onClick={() => setLocation('/challenge-simple')}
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

      {/* Detail Modal */}
      <Dialog open={!!selectedGreeting} onOpenChange={() => setSelectedGreeting(null)}>
        <DialogContent className="max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle className="font-nature text-forest">
              Day {selectedGreeting?.day} - Plant {selectedGreeting?.plantNumber}
            </DialogTitle>
          </DialogHeader>
          
          {selectedGreeting && (
            <div className="space-y-4">
              {selectedGreeting.photoPath && (
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img
                    src={selectedGreeting.photoPath}
                    alt={`Plant ${selectedGreeting.plantNumber} from day ${selectedGreeting.day}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div>
                <h4 className="font-medium text-forest mb-2 flex items-center">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Your Reflection
                </h4>
                {selectedGreeting.reflection ? (
                  <p className="text-leaf/80 text-sm leading-relaxed bg-sage/5 rounded-lg p-3">
                    "{selectedGreeting.reflection}"
                  </p>
                ) : (
                  <p className="text-leaf/50 text-sm italic">
                    No reflection saved for this connection.
                  </p>
                )}
              </div>
              
              <div className="text-xs text-leaf/60 text-center pt-2">
                Greeted on {formatDate(selectedGreeting.createdAt)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}