import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Sprout, 
  Camera, 
  Users, 
  Calendar, 
  Heart, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle,
  Leaf,
  MessageSquare,
  Crown,
  X
} from "lucide-react";

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: string;
  actionText?: string;
  actionPath?: string;
  highlight?: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    id: "welcome",
    title: "Welcome to EarthSong Movement",
    description: "Discover how to build meaningful connections with plants",
    icon: <Sprout className="w-8 h-8 text-forest" />,
    content: "Welcome to a transformative journey of plant consciousness! EarthSong Movement helps you develop genuine relationships with the plant world through mindful interaction and community connection.",
    actionText: "Start Your Journey",
  },
  {
    id: "plant-experience",
    title: "3-Day Plant Connection Challenge",
    description: "Your core mindfulness practice with plants",
    icon: <Leaf className="w-8 h-8 text-sage" />,
    content: "The heart of EarthSong is our 3-day challenge where you'll greet different plants each day, capture their essence through photos, and reflect on your connection. This practice builds conscious awareness of plant sentience.",
    actionText: "Try Plant Experience",
    actionPath: "/plant-experience",
    highlight: "Plant Connection Experience"
  },
  {
    id: "daily-greeting",
    title: "Daily Plant Greetings",
    description: "How to connect with plants mindfully",
    icon: <Camera className="w-8 h-8 text-sage" />,
    content: "Each day, find a plant that calls to you. Take a moment to truly see it, capture a photo, and write about your experience. What did you notice? How did the plant make you feel? This builds your plant communication skills.",
    actionText: "Start Daily Greeting",
    actionPath: "/daily-greeting",
    highlight: "Daily Greeting"
  },
  {
    id: "community",
    title: "Plant Communication Community",
    description: "Connect with fellow plant communicators",
    icon: <Users className="w-8 h-8 text-forest" />,
    content: "Join our community of plant consciousness explorers. Share your plant connections, learn from others' experiences, and participate in plant communication discussions. Members can schedule one-on-one plant attunement sessions.",
    actionText: "Explore Community",
    actionPath: "/community",
    highlight: "Join the Community"
  },
  {
    id: "calendar",
    title: "Plant Communication Calendar",
    description: "Schedule discussions with other members",
    icon: <Calendar className="w-8 h-8 text-leaf" />,
    content: "Book time with other members to share plant communication experiences. Discuss successes, challenges, and insights. Together we're building a consensual reality that acknowledges plant sentience and consciousness.",
    actionText: "View Calendar",
    actionPath: "/plant-calendar",
    highlight: "Plant Communication Calendar"
  },
  {
    id: "demo-access",
    title: "Try Before You Join",
    description: "Test community features with demo access",
    icon: <Crown className="w-8 h-8 text-amber-600" />,
    content: "Not ready to join yet? Use Demo Access to explore community features with sample plant connections. See how our search, calendar, and connection sharing works before becoming a member.",
    actionText: "Try Demo Access",
    highlight: "Try Demo Access"
  },
  {
    id: "membership",
    title: "Full Community Access",
    description: "Unlock all features and support plant conservation",
    icon: <Heart className="w-8 h-8 text-forest" />,
    content: "Membership ($20/month or $90/year) gives you full access to community features, plant communication calendar, member discussions, and directly supports plant conservation efforts worldwide.",
    actionText: "View Membership",
    actionPath: "/membership",
    highlight: "Join the Community"
  }
];

interface OnboardingTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  startStep?: string;
}

export function OnboardingTutorial({ isOpen, onClose, onComplete, startStep = "welcome" }: OnboardingTutorialProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (startStep && isOpen) {
      const stepIndex = tutorialSteps.findIndex(step => step.id === startStep);
      if (stepIndex !== -1) {
        setCurrentStepIndex(stepIndex);
      }
    }
  }, [startStep, isOpen]);

  const currentStep = tutorialSteps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / tutorialSteps.length) * 100;

  const handleNext = () => {
    setCompletedSteps(prev => new Set([...Array.from(prev), currentStep.id]));
    
    if (currentStepIndex < tutorialSteps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      // Tutorial completed
      localStorage.setItem('onboardingCompleted', 'true');
      onComplete();
      onClose();
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('onboardingCompleted', 'true');
    onComplete();
    onClose();
  };

  const handleActionClick = () => {
    if (currentStep.actionPath) {
      localStorage.setItem('onboardingCompleted', 'true');
      onComplete();
      onClose();
      window.location.href = currentStep.actionPath;
    } else {
      handleNext();
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] max-w-sm mx-2 max-h-[85vh] overflow-y-auto">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Badge variant="outline" className="text-xs">
              Step {currentStepIndex + 1} of {tutorialSteps.length}
            </Badge>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <Progress value={progress} className="h-2" />
          
          {/* Title */}
          <div className="flex items-center space-x-2">
            {currentStep.icon}
            <h2 className="text-lg font-bold text-forest">{currentStep.title}</h2>
          </div>
          
          <p className="text-sm text-leaf/70">{currentStep.description}</p>

          {/* Content */}
          <Card className="border-sage/20 bg-sage/5">
            <CardContent className="p-3">
              <p className="text-sm text-leaf leading-relaxed">
                {currentStep.content}
              </p>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-between items-center pt-2">
            <div className="flex space-x-1">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleSkip}
                className="text-leaf/60 hover:text-leaf text-xs px-2"
              >
                Skip
              </Button>
              {currentStepIndex > 0 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handlePrevious}
                  className="border-sage text-sage hover:bg-sage hover:text-white text-xs px-2"
                >
                  <ArrowLeft className="w-3 h-3 mr-1" />
                  Back
                </Button>
              )}
            </div>

            <Button 
              onClick={handleActionClick}
              className="bg-forest hover:bg-forest/90 text-white"
              size="sm"
            >
              {currentStep.actionText || "Next"}
              {!currentStep.actionPath && (
                <ArrowRight className="w-4 h-4 ml-1" />
              )}
            </Button>
          </div>

          {/* Step indicators */}
          <div className="flex justify-center space-x-2">
            {tutorialSteps.map((step, index) => (
              <div
                key={step.id}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentStepIndex
                    ? 'bg-forest'
                    : completedSteps.has(step.id)
                    ? 'bg-sage'
                    : 'bg-sage/20'
                }`}
              />
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Hook to manage tutorial state
export function useOnboardingTutorial() {
  const [isOpen, setIsOpen] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem('onboardingCompleted') === 'true';
    setIsCompleted(completed);
    
    // Auto-show tutorial for new users - TEMPORARILY DISABLED
    // Tutorial functionality preserved but hidden for testing
    if (false && !completed) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1000); // Show after 1 second
      
      return () => clearTimeout(timer);
    }
  }, []);

  const startTutorial = (step?: string) => {
    setIsOpen(true);
  };

  const resetTutorial = () => {
    localStorage.removeItem('onboardingCompleted');
    setIsCompleted(false);
    setIsOpen(true);
  };

  return {
    isOpen,
    isCompleted,
    startTutorial,
    resetTutorial,
    closeTutorial: () => setIsOpen(false),
    completeTutorial: () => setIsCompleted(true)
  };
}