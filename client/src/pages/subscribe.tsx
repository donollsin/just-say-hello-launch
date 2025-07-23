import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/community",
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "Welcome to the community!",
      });
      onSuccess();
    }

    setIsLoading(false);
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
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState<string>("monthly");

  // Get selected plan from localStorage or URL params
  useEffect(() => {
    const savedPlan = localStorage.getItem('selectedPlan');
    const urlParams = new URLSearchParams(window.location.search);
    const planFromUrl = urlParams.get('plan');
    
    if (planFromUrl && (planFromUrl === 'monthly' || planFromUrl === 'yearly')) {
      setSelectedPlan(planFromUrl);
    } else if (savedPlan && (savedPlan === 'monthly' || savedPlan === 'yearly')) {
      setSelectedPlan(savedPlan);
    }
  }, []);

  // Auto-setup subscription when user arrives and plan is selected
  useEffect(() => {
    if (isAuthenticated && !clientSecret && !isLoading && selectedPlan) {
      // Add a small delay to ensure session is fully established
      setTimeout(() => {
        handlePlanSelection(selectedPlan);
      }, 1000);
    }
  }, [isAuthenticated, clientSecret, isLoading, selectedPlan]);

  const handlePlanSelection = async (planType: string) => {
    setIsLoading(true);

    try {
      console.log("Creating subscription for plan:", planType);
      
      // Send the plan type to backend, let server use environment variables
      const response = await apiRequest("POST", "/api/create-subscription", {
        planType: planType,
      });
      
      console.log("Subscription response:", response);
      
      if ((response as any).clientSecret) {
        setClientSecret((response as any).clientSecret);
        toast({
          title: "Payment Setup Ready",
          description: "Redirecting to payment form...",
        });
      } else {
        throw new Error("No client secret received from server");
      }
    } catch (error: any) {
      console.error("Subscription creation error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to setup subscription. Please try again or contact support.",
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
          <Link href="/membership">
            <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Plans
            </Button>
          </Link>
        </div>

        <div className="max-w-md mx-auto px-4">
          <Card className="shadow-lg border-sage/20">
            <CardHeader className="text-center">
              <CardTitle className="font-nature text-xl text-forest">
                Complete Your Membership
              </CardTitle>
              <p className="text-leaf/70 mb-4">
                {selectedPlan === 'yearly' ? 'Yearly membership - $90/year' : 'Monthly membership - $20/month'}
              </p>
              <div className="text-sm text-leaf/60">
                <p>• Share plant greetings on global map</p>
                <p>• Connect with plant lovers worldwide</p>
                <p>• Support conservation efforts</p>
              </div>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm onSuccess={handleSuccess} />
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
        <Link href="/membership">
          <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Plans
          </Button>
        </Link>
      </div>

      <div className="max-w-md mx-auto px-4 pb-8">
        <Card className="shadow-lg border-sage/20">
          <CardHeader className="text-center">
            <CardTitle className="font-nature text-2xl text-forest">
              Choose Your Plan
            </CardTitle>
            <p className="text-leaf/70">
              You're ready to join the community!
            </p>
          </CardHeader>
          <CardContent className="p-6 text-center">
            <p className="text-leaf/70 mb-6">
              Choose your membership plan to start connecting with plants and people worldwide.
            </p>
            
            <div className="space-y-4 mb-6">
              <Button 
                onClick={() => handlePlanSelection("monthly")}
                disabled={isLoading}
                className="w-full bg-forest hover:bg-forest/90 text-white py-4 text-lg font-semibold"
              >
                {isLoading ? "Setting up..." : "Monthly Membership - $20/month"}
              </Button>
              
              <Button 
                onClick={() => handlePlanSelection("yearly")}
                disabled={isLoading}
                variant="outline"
                className="w-full border-forest text-forest hover:bg-forest hover:text-white py-4 text-lg font-semibold"
              >
                {isLoading ? "Setting up..." : "Yearly Membership - $90/year (Save $150!)"}
              </Button>
            </div>

            <div className="text-center text-xs text-leaf/50 space-y-1 mb-6">
              <p>Secure payment powered by Stripe</p>
              <p>Cancel anytime from your account settings</p>
            </div>


          </CardContent>
        </Card>
      </div>
    </div>
  );
}