import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, BellOff, Leaf } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { NotificationManager } from "@/lib/notifications";

export function NotificationSetup() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSupported, setIsSupported] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if notifications are supported
    setIsSupported("Notification" in window);
    if ("Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async () => {
    if (!isSupported) {
      toast({
        title: "Notifications not supported",
        description: "Your browser doesn't support notifications.",
        variant: "destructive"
      });
      return;
    }

    try {
      const success = await NotificationManager.requestPermission();
      setPermission(Notification.permission);
      
      if (success) {
        // Enable notifications and schedule daily reminders
        NotificationManager.setPreferences({ enabled: true });
        
        toast({
          title: "Notifications enabled! 🌱",
          description: "You'll receive gentle daily reminders to greet plants.",
        });
        
        // Show a welcome notification
        setTimeout(() => {
          new Notification("Welcome to EarthSong! 🌿", {
            body: "Your daily plant greeting reminders are now active.",
            icon: "/icon-192x192.png"
          });
        }, 1000);
      } else {
        toast({
          title: "Notifications blocked",
          description: "You can enable them later in your browser settings.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Notification permission error:", error);
      toast({
        title: "Permission error",
        description: "There was an issue setting up notifications.",
        variant: "destructive"
      });
    }
  };

  const scheduleTestNotification = () => {
    if (permission === "granted") {
      const success = NotificationManager.sendTestNotification();
      if (success) {
        toast({
          title: "Test notification sent! 🌱",
          description: "Check if you received the notification.",
        });
      }
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center mb-2">
          {permission === "granted" ? (
            <Bell className="h-6 w-6 text-emerald-600" />
          ) : (
            <BellOff className="h-6 w-6 text-gray-400" />
          )}
        </div>
        <CardTitle className="flex items-center gap-2 justify-center">
          <Leaf className="h-5 w-5 text-emerald-600" />
          Daily Plant Reminders
        </CardTitle>
        <CardDescription>
          Get gentle notifications to maintain your plant greeting practice
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {permission === "default" && (
          <>
            <p className="text-sm text-muted-foreground text-center">
              Enable notifications to receive daily reminders for your plant greeting practice.
            </p>
            <Button 
              onClick={requestPermission} 
              className="w-full"
              size="lg"
            >
              <Bell className="mr-2 h-4 w-4" />
              Enable Daily Reminders
            </Button>
          </>
        )}
        
        {permission === "granted" && (
          <>
            <div className="text-center">
              <p className="text-sm text-emerald-600 font-medium">✓ Notifications enabled</p>
              <p className="text-xs text-muted-foreground mt-1">
                You'll receive gentle daily reminders to greet plants
              </p>
            </div>
            <Button 
              onClick={scheduleTestNotification} 
              variant="outline" 
              className="w-full"
              size="sm"
            >
              <Bell className="mr-2 h-4 w-4" />
              Test Notification
            </Button>
          </>
        )}
        
        {permission === "denied" && (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Notifications are blocked. You can enable them in your browser settings.
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline" 
              className="w-full mt-2"
              size="sm"
            >
              Refresh Page
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}