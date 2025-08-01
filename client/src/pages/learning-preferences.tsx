import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Settings, User } from "lucide-react";
import { Link } from "wouter";
import type { UserLearningPreferences } from "@shared/schema";

const LEARNING_STYLES = [
  { value: "visual", label: "Visual - I learn best through images, diagrams, and demonstrations" },
  { value: "auditory", label: "Auditory - I prefer listening to guided meditations and verbal instructions" },
  { value: "kinesthetic", label: "Kinesthetic - I learn through hands-on practice and movement" },
  { value: "reading", label: "Reading/Writing - I prefer written materials and taking notes" }
];

const FOCUS_AREAS = [
  { value: "plant_communication", label: "Plant Communication" },
  { value: "tree_attunement", label: "Tree Attunement" },
  { value: "flower_essences", label: "Flower Essences" },
  { value: "garden_wisdom", label: "Garden Wisdom" },
  { value: "energy_healing", label: "Energy Healing with Plants" },
  { value: "ecological_awareness", label: "Ecological Awareness" }
];

const LEARNING_GOALS = [
  { value: "deepen_plant_connection", label: "Deepen Plant Connection" },
  { value: "develop_intuition", label: "Develop Intuition" },
  { value: "healing_practice", label: "Healing Practice" },
  { value: "ecological_awareness", label: "Environmental Awareness" },
  { value: "spiritual_growth", label: "Spiritual Growth" },
  { value: "practical_application", label: "Practical Application" }
];

export default function LearningPreferencesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [learningGoals, setLearningGoals] = useState<string[]>([]);

  const { data: preferences, isLoading } = useQuery<UserLearningPreferences>({
    queryKey: ["/api/learning-preferences"],
    enabled: !!user,

  });

  const savePreferencesMutation = useMutation({
    mutationFn: (data: any) => apiRequest("/api/learning-preferences", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/learning-preferences"] });
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
      toast({
        title: "Preferences Saved",
        description: "Your learning preferences have been updated successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save learning preferences",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      preferredLearningStyle: formData.get("learningStyle") as string,
      focusAreas,
      difficultyPreference: formData.get("difficulty") as string,
      sessionDuration: parseInt(formData.get("sessionDuration") as string) || 20,
      practiceFrequency: formData.get("frequency") as string,
      timeOfDay: formData.get("timeOfDay") as string,
      learningGoals
    };

    savePreferencesMutation.mutate(data);
  };

  const toggleFocusArea = (area: string) => {
    setFocusAreas(prev => 
      prev.includes(area) 
        ? prev.filter(a => a !== area)
        : [...prev, area]
    );
  };

  const toggleLearningGoal = (goal: string) => {
    setLearningGoals(prev => 
      prev.includes(goal) 
        ? prev.filter(g => g !== goal)
        : [...prev, goal]
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="text-center py-8">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
            <p className="text-gray-600 mb-4">Please sign in to access your learning preferences.</p>
            <Link href="/auth">
              <Button>Sign In</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/learning-path">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Learning Path
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-green-800">Learning Preferences</h1>
            <p className="text-gray-600">Customize your plant consciousness learning experience</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Learning Style */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Learning Style
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Label htmlFor="learningStyle">How do you learn best?</Label>
              <Select name="learningStyle" defaultValue={preferences?.preferredLearningStyle || ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your preferred learning style" />
                </SelectTrigger>
                <SelectContent>
                  {LEARNING_STYLES.map((style) => (
                    <SelectItem key={style.value} value={style.value}>
                      {style.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Focus Areas */}
          <Card>
            <CardHeader>
              <CardTitle>Areas of Interest</CardTitle>
              <p className="text-sm text-gray-600">Select the areas you're most interested in exploring (choose multiple)</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FOCUS_AREAS.map((area) => (
                  <div key={area.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={area.value}
                      checked={focusAreas.includes(area.value)}
                      onCheckedChange={() => toggleFocusArea(area.value)}
                    />
                    <Label htmlFor={area.value} className="text-sm font-normal">
                      {area.label}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Learning Goals */}
          <Card>
            <CardHeader>
              <CardTitle>Learning Goals</CardTitle>
              <p className="text-sm text-gray-600">What do you hope to achieve through your plant consciousness journey?</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {LEARNING_GOALS.map((goal) => (
                  <div key={goal.value} className="flex items-center space-x-2">
                    <Checkbox
                      id={goal.value}
                      checked={learningGoals.includes(goal.value)}
                      onCheckedChange={() => toggleLearningGoal(goal.value)}
                    />
                    <Label htmlFor={goal.value} className="text-sm font-normal">
                      {goal.label}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Session Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>Session Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty Level</Label>
                  <Select name="difficulty" defaultValue={preferences?.difficultyPreference || "balanced"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner - Gentle introduction</SelectItem>
                      <SelectItem value="balanced">Balanced - Mix of easy and challenging</SelectItem>
                      <SelectItem value="advanced">Advanced - Push my boundaries</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sessionDuration">Preferred Session Length (minutes)</Label>
                  <Input
                    id="sessionDuration"
                    name="sessionDuration"
                    type="number"
                    min="5"
                    max="120"
                    defaultValue={preferences?.sessionDuration || 20}
                    placeholder="20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="frequency">Practice Frequency</Label>
                  <Select name="frequency" defaultValue={preferences?.practiceFrequency || "daily"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="flexible">Flexible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeOfDay">Preferred Time of Day</Label>
                <Select name="timeOfDay" defaultValue={preferences?.timeOfDay || ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="When do you prefer to practice?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Morning</SelectItem>
                    <SelectItem value="afternoon">Afternoon</SelectItem>
                    <SelectItem value="evening">Evening</SelectItem>
                    <SelectItem value="flexible">Flexible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end gap-4">
            <Link href="/learning-path">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button 
              type="submit" 
              disabled={savePreferencesMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {savePreferencesMutation.isPending ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Preferences
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}