import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Users, Camera, Heart } from "lucide-react";

export default function ThankYou() {
  const [, setLocation] = useLocation();
  const [membershipActivated, setMembershipActivated] = useState(false);

  useEffect(() => {
    // Mark membership as active in localStorage
    localStorage.setItem("membershipActive", "true");
    localStorage.setItem("membershipActivatedAt", new Date().toISOString());
    setMembershipActivated(true);

    // Optionally, verify payment success with backend
    const urlParams = new URLSearchParams(window.location.search);
    const paymentIntentId = urlParams.get('payment_intent');
    const paymentStatus = urlParams.get('payment_intent_client_secret');
    
    if (paymentIntentId || paymentStatus) {
      // Store payment confirmation
      localStorage.setItem("lastPaymentSuccess", JSON.stringify({
        paymentIntentId,
        timestamp: new Date().toISOString()
      }));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-natural to-sage/20 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full border-forest/20 shadow-xl bg-white/95">
        <CardHeader className="text-center space-y-4 pb-6">
          <div className="mx-auto w-16 h-16 bg-forest/10 rounded-full flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-forest" />
          </div>
          <CardTitle className="font-nature text-3xl text-forest">
            Welcome to the Community!
          </CardTitle>
          <p className="text-sage text-lg">
            Your membership is now active. Let's explore the world of plant connections together.
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {membershipActivated && (
            <div className="bg-forest/5 border border-forest/20 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium text-forest">Membership Activated</span>
              </div>
              <p className="text-sm text-sage">
                You now have full access to the community features, interactive map, and all plant greeting experiences.
              </p>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center space-y-2">
              <Camera className="w-8 h-8 text-forest mx-auto" />
              <h3 className="font-semibold text-forest">3-Day Challenge</h3>
              <p className="text-sm text-sage">Start your mindful plant connection journey</p>
            </div>
            <div className="text-center space-y-2">
              <Users className="w-8 h-8 text-forest mx-auto" />
              <h3 className="font-semibold text-forest">Global Community</h3>
              <p className="text-sm text-sage">See plant greetings from around the world</p>
            </div>
            <div className="text-center space-y-2">
              <Heart className="w-8 h-8 text-forest mx-auto" />
              <h3 className="font-semibold text-forest">Sacred Connections</h3>
              <p className="text-sm text-sage">Build meaningful relationships with nature</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button 
              onClick={() => setLocation("/challenge")}
              className="flex-1 bg-forest hover:bg-forest/90 text-white"
            >
              Start 3-Day Challenge
            </Button>
            <Button 
              onClick={() => setLocation("/community")}
              variant="outline"
              className="flex-1 border-forest text-forest hover:bg-forest/5"
            >
              Explore Community
            </Button>
          </div>

          <div className="text-center pt-4 border-t border-sage/20">
            <p className="text-sm text-sage mb-2">
              Need help getting started?
            </p>
            <Link href="/support">
              <Button variant="ghost" className="text-forest hover:text-forest/80">
                Visit Support Center
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}