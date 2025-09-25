import { useState } from "react";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Leaf, Sprout } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Load Stripe (optional for development)
let stripePromise: Promise<any> | null = null;
if (import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
} else {
  console.log("ℹ️ Stripe not configured - running in offline mode");
}

const DonationForm = ({ amount }: { amount: number }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/challenge?donated=true`,
        },
      });

      if (error) {
        toast({
          title: "Donation Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Donation Failed", 
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-sage/10 rounded-xl p-4">
        <PaymentElement />
      </div>
      
      <Button 
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full bg-forest hover:bg-forest/90 text-white py-3"
      >
        {isProcessing ? (
          <div className="flex items-center space-x-2">
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            <span>Processing...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Heart className="w-5 h-5" />
            <span>Donate ${(amount / 100).toFixed(2)}</span>
          </div>
        )}
      </Button>
    </form>
  );
};

export default function Donate() {
  const [, setLocation] = useLocation();
  const [selectedAmount, setSelectedAmount] = useState(700); // $7.00 default
  const [customAmount, setCustomAmount] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // If Stripe is not configured, show a message
  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-forest/5 to-leaf/5">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold text-forest mb-4">
                Support the EarthSong Movement
              </h1>
              <p className="text-xl text-leaf/80 max-w-2xl mx-auto mb-8">
                Help us spread the message of plant consciousness and connection. 
                Your contribution supports our mission to awaken humanity's relationship with the plant kingdom.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 max-w-2xl mx-auto">
                <h2 className="text-lg font-semibold text-amber-800 mb-2">Payment System Offline</h2>
                <p className="text-amber-700">
                  The donation system is currently in offline mode for development. 
                  Thank you for your interest in supporting the EarthSong Movement!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const donationAmounts = [
    { label: "$3", value: 300, description: "A gentle thank you" },
    { label: "$7", value: 700, description: "Support mindful tech" },
    { label: "$15", value: 1500, description: "Help others find peace" },
  ];

  const createPaymentIntent = async (amount: number) => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/create-donation-intent", { amount });
      const data = await response.json();
      setClientSecret(data.clientSecret);
    } catch (error) {
      console.error("Error creating payment intent:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
    createPaymentIntent(amount);
  };

  const handleCustomAmount = () => {
    const amount = Math.round(parseFloat(customAmount) * 100);
    if (amount >= 50) { // Minimum 50 cents
      setSelectedAmount(amount);
      createPaymentIntent(amount);
    }
  };

  return (
    <Elements stripe={stripePromise}>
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
          <h1 className="font-nature text-xl font-bold text-forest">Support Our Mission</h1>
          <div className="w-16"></div>
        </div>

        {/* Hero Message */}
        <Card className="shadow-sm border-sage/10 mb-6">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-forest/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sprout className="w-8 h-8 text-forest" />
            </div>
            <h2 className="font-nature text-2xl font-bold text-forest mb-3">
              Thank You for Your Journey
            </h2>
            <p className="text-leaf/70 leading-relaxed mb-4">
              Your mindful connection with plants has been beautiful to witness. 
              If this experience brought you peace, consider supporting our mission 
              to keep this gentle technology free for others.
            </p>
            <div className="flex items-center justify-center space-x-2 text-sm text-forest/60">
              <Leaf className="w-4 h-4" />
              <span>100% goes to maintaining this peaceful app</span>
            </div>
          </CardContent>
        </Card>

        {!clientSecret ? (
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest text-center">
                Choose Your Contribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Preset amounts */}
              <div className="grid gap-3">
                {donationAmounts.map((option) => (
                  <Button
                    key={option.value}
                    variant={selectedAmount === option.value ? "default" : "outline"}
                    onClick={() => handleAmountSelect(option.value)}
                    className={`p-4 h-auto flex items-center justify-between ${
                      selectedAmount === option.value 
                        ? "bg-forest hover:bg-forest/90 text-white" 
                        : "border-sage/30 hover:bg-sage/10"
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-semibold">{option.label}</div>
                      <div className="text-sm opacity-70">{option.description}</div>
                    </div>
                    <Heart className="w-5 h-5" />
                  </Button>
                ))}
              </div>

              {/* Custom amount */}
              <div className="border-t border-sage/20 pt-4">
                <div className="flex space-x-2">
                  <div className="flex-1">
                    <input
                      type="number"
                      min="0.50"
                      step="0.01"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="Custom amount"
                      className="w-full px-3 py-2 border border-sage/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest/20"
                    />
                  </div>
                  <Button
                    onClick={handleCustomAmount}
                    disabled={!customAmount || parseFloat(customAmount) < 0.50}
                    className="bg-earth hover:bg-earth/90 text-white"
                  >
                    Set
                  </Button>
                </div>
                <p className="text-xs text-leaf/60 mt-1">Minimum $0.50</p>
              </div>

              {isLoading && (
                <div className="text-center py-4">
                  <div className="animate-spin w-6 h-6 border-2 border-forest border-t-transparent rounded-full mx-auto" />
                  <p className="text-sm text-leaf/60 mt-2">Preparing donation...</p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-sm border-sage/10">
            <CardHeader>
              <CardTitle className="font-nature text-lg text-forest text-center">
                Complete Your Donation
              </CardTitle>
              <p className="text-center text-leaf/60">
                Contributing ${(selectedAmount / 100).toFixed(2)} to support mindful technology
              </p>
            </CardHeader>
            <CardContent>
              <DonationForm amount={selectedAmount} />
            </CardContent>
          </Card>
        )}

        {/* Thank you message */}
        <Card className="bg-gradient-to-br from-sage/10 to-earth/10 border-sage/20 mt-6">
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center space-x-2 mb-3">
              <Heart className="w-5 h-5 text-forest" />
              <span className="font-medium text-forest">With Gratitude</span>
            </div>
            <p className="text-sm text-leaf/70 leading-relaxed">
              Every donation helps us maintain this peaceful space and develop more 
              mindful technology that connects people with nature. Thank you for being 
              part of this gentle movement.
            </p>
          </CardContent>
        </Card>
      </div>
      </div>
    </Elements>
  );
}