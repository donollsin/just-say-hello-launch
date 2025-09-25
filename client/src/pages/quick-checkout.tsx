import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft } from "lucide-react";
import StripeTestInfo from "@/components/stripe-test-info";



// Load Stripe (optional for development)
let stripePromise: Promise<any> | null = null;
if (import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
} else {
  console.log("ℹ️ Stripe not configured - running in offline mode");
}

const CheckoutForm = ({ userEmail, planType, onSuccess }: { 
  userEmail: string; 
  planType: string; 
  onSuccess: () => void;
}) => {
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
        return_url: window.location.origin + "/thank-you",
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

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center mb-4">
        <p className="text-sm text-leaf/70">
          <strong>Email:</strong> {userEmail}
        </p>
        <p className="text-sm text-leaf/70">
          <strong>Plan:</strong> {planType === 'yearly' ? 'Yearly ($90/year)' : 'Monthly ($20/month)'}
        </p>
      </div>
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading}
        className="w-full bg-forest hover:bg-forest/90 text-lg py-3"
      >
        {isLoading ? "Processing Payment..." : `Complete ${planType === 'yearly' ? '$90' : '$20'} Payment`}
      </Button>
    </form>
  );
};

export default function QuickCheckout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [planType, setPlanType] = useState("monthly");

  // If Stripe is not configured, show a message
  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-natural">
        <div className="max-w-md mx-auto px-4 pt-4">
          <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4" onClick={() => setLocation("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>

        <div className="max-w-md mx-auto px-4 pb-8">
          <Card className="shadow-lg border-sage/20">
            <CardHeader className="text-center">
              <CardTitle className="font-nature text-2xl text-forest">
                Quick Checkout Offline
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 text-center">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-amber-800 mb-2">Payment System Offline</h2>
                <p className="text-amber-700 mb-4">
                  The quick checkout system is currently in offline mode for development.
                  Thank you for your interest in joining the EarthSong Movement!
                </p>
                <p className="text-sm text-amber-600">
                  In the full version, you would be able to quickly sign up and pay for membership.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Get plan from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const plan = urlParams.get('plan');
    if (plan && (plan === 'monthly' || plan === 'yearly')) {
      setPlanType(plan);
    }
  }, []);

  const handleQuickSignup = async () => {
    if (!email || !name) {
      toast({
        title: "Missing Information",
        description: "Please enter your name and email",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Quick registration + immediate subscription setup
      const response = await fetch("/api/quick-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          planType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();

      
      setClientSecret(data.clientSecret);
      toast({
        title: "Payment Ready",
        description: "Complete your payment to access the community",
      });
    } catch (error: any) {
      toast({
        title: "Setup Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccess = () => {
    toast({
      title: "Welcome to the Community!",
      description: "Your membership is now active. Welcome to EarthSong!",
    });
    setLocation("/community");
  };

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
                Complete Your Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <StripeTestInfo />
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm 
                  userEmail={email} 
                  planType={planType} 
                  onSuccess={handleSuccess} 
                />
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
              Join & Pay in One Step
            </CardTitle>
            <p className="text-leaf/70">
              {planType === 'yearly' ? 'Yearly membership - $90/year (Save $150!)' : 'Monthly membership - $20/month'}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-forest">Your Name</label>
              <Input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-forest">Email Address</label>
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1"
              />
            </div>

            <Button 
              onClick={handleQuickSignup}
              disabled={isLoading || !email || !name}
              className="w-full bg-forest hover:bg-forest/90 text-white py-3 text-lg font-semibold"
            >
              {isLoading ? "Setting up payment..." : `Proceed to Pay ${planType === 'yearly' ? '$90' : '$20'}`}
            </Button>

            <div className="text-center text-xs text-leaf/50 space-y-1">
              <p>Secure payment powered by Stripe</p>
              <p>Cancel anytime from your account settings</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}