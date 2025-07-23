import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Home, Check } from "lucide-react";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const SubscriptionForm = ({ priceId, onSuccess }: { priceId: string; onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsLoading(true);
    
    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/community`,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Payment Error", 
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading}
        className="w-full bg-forest hover:bg-forest/90"
      >
        {isLoading ? "Processing..." : "Complete Subscription"}
      </Button>
    </form>
  );
};

export default function Subscribe() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Check authentication status but don't auto-redirect
  const { isLoading: authLoading } = useAuth();

  const plans = {
    monthly: {
      price: "$20",
      period: "per month",
      priceId: "price_1QZpS6P6KGnW9vIhYrGQzE6R", // Replace with your actual Stripe price ID
      features: ["Community map access", "Share your plant greetings", "Connect with other members"],
    },
    yearly: {
      price: "$90",
      period: "per year", 
      priceId: "price_1QZpS6P6KGnW9vIhYrGQzE7S", // Replace with your actual Stripe price ID
      features: ["Community map access", "Share your plant greetings", "Connect with other members", "Save $150 per year"],
    },
  };

  const handlePlanSelection = async (plan: "monthly" | "yearly") => {
    setSelectedPlan(plan);
    setIsLoading(true);

    try {
      const response = await apiRequest("POST", "/api/create-subscription", {
        priceId: plans[plan].priceId,
      });
      
      setClientSecret((response as any).clientSecret);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to setup subscription",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccess = () => {
    toast({
      title: "Welcome to the Community!",
      description: "Your subscription is now active. You can now share your plant greetings with the world.",
    });
    setLocation("/community");
  };

  if (!isAuthenticated && !authLoading) {
    return (
      <div className="min-h-screen bg-natural flex items-center justify-center">
        <div className="text-center">
          <p className="text-leaf/70 mb-4">Please register or sign in to continue.</p>
          <Link href="/register">
            <Button className="bg-forest hover:bg-forest/90 mr-2">Register</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" className="border-forest text-forest hover:bg-forest hover:text-white">Sign In</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-natural flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-forest border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (clientSecret) {
    return (
      <div className="min-h-screen bg-natural">
        <div className="max-w-md mx-auto px-4 pt-4">
          <Link href="/">
            <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4">
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        <div className="max-w-md mx-auto px-4 pb-8">
          <Card className="shadow-lg border-sage/20">
            <CardHeader className="text-center">
              <CardTitle className="font-nature text-2xl text-forest">
                Complete Your Subscription
              </CardTitle>
              <p className="text-leaf/70">
                {plans[selectedPlan].price} {plans[selectedPlan].period}
              </p>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <SubscriptionForm priceId={plans[selectedPlan].priceId} onSuccess={handleSuccess} />
              </Elements>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-natural">
      <div className="max-w-md mx-auto px-4 pt-4">
        <Link href="/">
          <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>

      <div className="max-w-md mx-auto px-4 pb-8">
        {/* Benefits Overview */}
        <Card className="shadow-lg border-sage/20 mb-6">
          <CardHeader className="text-center">
            <CardTitle className="font-nature text-xl text-forest">
              Community Membership Benefits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-leaf/80">
              <li className="flex items-center">
                <Check className="w-4 h-4 text-forest mr-2 flex-shrink-0" />
                Share your plant greetings on the global community map
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 text-forest mr-2 flex-shrink-0" />
                Connect with fellow plant lovers worldwide
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 text-forest mr-2 flex-shrink-0" />
                Access member-only community features
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 text-forest mr-2 flex-shrink-0" />
                Support the EarthSong Movement's mission
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 text-forest mr-2 flex-shrink-0" />
                Help fund plant conservation efforts
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-sage/20">
          <CardHeader className="text-center">
            <CardTitle className="font-nature text-2xl text-forest">
              Choose Your Membership
            </CardTitle>
            <p className="text-leaf/70">
              Join the global plant connection community
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Monthly Plan */}
            <Card 
              className={`cursor-pointer transition-all border-2 ${
                selectedPlan === "monthly" ? "border-forest bg-sage/5" : "border-sage/20"
              }`}
              onClick={() => setSelectedPlan("monthly")}
            >
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-forest">Monthly</h3>
                    <p className="text-2xl font-bold text-forest">{plans.monthly.price}</p>
                    <p className="text-sm text-leaf/60">{plans.monthly.period}</p>
                  </div>
                  {selectedPlan === "monthly" && (
                    <Check className="w-5 h-5 text-forest" />
                  )}
                </div>
                <ul className="text-sm text-leaf/70 space-y-1">
                  {plans.monthly.features.map((feature, index) => (
                    <li key={index}>• {feature}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Yearly Plan */}
            <Card 
              className={`cursor-pointer transition-all border-2 ${
                selectedPlan === "yearly" ? "border-forest bg-sage/5" : "border-sage/20"
              }`}
              onClick={() => setSelectedPlan("yearly")}
            >
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-forest">Yearly</h3>
                    <p className="text-2xl font-bold text-forest">{plans.yearly.price}</p>
                    <p className="text-sm text-leaf/60">{plans.yearly.period}</p>
                  </div>
                  {selectedPlan === "yearly" && (
                    <Check className="w-5 h-5 text-forest" />
                  )}
                </div>
                <ul className="text-sm text-leaf/70 space-y-1">
                  {plans.yearly.features.map((feature, index) => (
                    <li key={index}>• {feature}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Button 
              onClick={() => handlePlanSelection(selectedPlan)}
              disabled={isLoading}
              className="w-full bg-forest hover:bg-forest/90 mt-6"
            >
              {isLoading ? "Setting up..." : `Continue with ${selectedPlan} plan`}
            </Button>

            <div className="text-center text-sm text-leaf/60 mt-4">
              <p>Pay-what-you-can options available.</p>
              <p>Contact us for financial assistance.</p>
            </div>

            <div className="mt-6 p-4 bg-sage/10 rounded-lg text-center">
              <p className="text-sm text-leaf/70 mb-3">
                <strong>For Testing:</strong> You can skip payment and go directly to the community to explore the features.
              </p>
              <Button 
                onClick={() => setLocation("/community")}
                variant="outline"
                className="w-full border-sage text-sage hover:bg-sage hover:text-white"
              >
                Skip Payment & Explore Community
              </Button>
              <p className="text-xs text-leaf/50 mt-2">
                No email verification required for testing
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}