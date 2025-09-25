import { useState } from "react";
import { Link } from "wouter";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, DollarSign, CreditCard, Star, CheckCircle, AlertCircle } from "lucide-react";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { apiRequest } from "@/lib/queryClient";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
// Load Stripe (optional for development)
let stripePromise: Promise<any> | null = null;
if (import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
} else {
  console.log("ℹ️ Stripe not configured - running in offline mode");
}

const EnrollmentForm = ({ paymentType, userId, onBack }: { paymentType: 'full' | 'plan', userId: number, onBack: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!stripe || !elements) {
      setIsSubmitting(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/create-password',
      },
      redirect: 'if_required'
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Log the user in by setting session
      try {
        await fetch('/api/enroll-complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId, paymentIntentId: paymentIntent.id })
        });

        toast({
          title: "Payment Successful!",
          description: "Welcome to The EarthSong Course! Setting up your account...",
        });

        // Redirect to password creation
        setTimeout(() => {
          window.location.href = '/create-password';
        }, 1000);
      } catch (error) {
        console.error("Error completing enrollment:", error);
        // Still redirect to password creation as payment succeeded
        window.location.href = '/create-password';
      }
    }
    
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-md mx-auto">
      <Card className="border-2 border-green-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-green-800">Complete Enrollment</CardTitle>
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <PaymentElement />
            
            <Button 
              type="submit" 
              className="w-full bg-green-600 hover:bg-green-700 text-white"
              disabled={!stripe || isSubmitting}
            >
              {isSubmitting ? "Processing..." : `Complete ${paymentType === 'full' ? 'Full' : 'First'} Payment`}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default function CourseEnrollment() {
  const [selectedPlan, setSelectedPlan] = useState<'full' | 'plan' | null>(null);
  const [clientSecret, setClientSecret] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const { toast } = useToast();

  // If Stripe is not configured, show a message
  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-natural">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-forest mb-4">
              Course Enrollment
            </h1>
            <p className="text-xl text-leaf/80 max-w-2xl mx-auto mb-8">
              Join our plant consciousness courses and deepen your connection with nature.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 max-w-2xl mx-auto">
              <h2 className="text-lg font-semibold text-amber-800 mb-2">Payment System Offline</h2>
              <p className="text-amber-700">
                The course enrollment system is currently in offline mode for development.
                Thank you for your interest in our plant consciousness courses!
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handlePlanSelection = async (planType: 'full' | 'plan') => {
    if (!email || !name) {
      toast({
        title: "Required Information",
        description: "Please enter your name and email before proceeding.",
        variant: "destructive",
      });
      return;
    }

    console.log('Starting enrollment process for:', planType, { email, name, discountCode });

    try {
      const endpoint = planType === 'full' ? '/api/enroll-course-full' : '/api/enroll-course-plan';
      
      console.log('Starting enrollment:', { endpoint, email, name, discountCode: discountCode.trim() });
      
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          discountCode: discountCode.trim()
        }),
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(`Payment setup failed (${response.status}). Please try again.`);
      }
      
      const data = await response.json();
      console.log('Enrollment success:', data);
      
      if (!data.clientSecret) {
        throw new Error('No client secret received from server');
      }
      
      setClientSecret(data.clientSecret);
      setDiscountApplied(data.discounted);
      setUserId(data.userId);
      setSelectedPlan(planType);
      
      console.log('Enrollment setup complete, showing payment form');
      
      if (data.discounted) {
        toast({
          title: "Discount Applied!",
          description: "Early adopter discount (50% off) has been applied.",
        });
      }
    } catch (error) {
      console.error("Error creating enrollment:", error);
      console.error("Error details:", {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack trace',
        error
      });
      
      let errorMessage = "Unable to process enrollment. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message.includes('undefined') 
          ? "Network error - please check your connection and try again."
          : error.message;
      }
      
      toast({
        title: "Enrollment Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  if (selectedPlan && clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <NavigationHeader />
        <section className="px-4 pt-8 pb-12">
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <EnrollmentForm 
              paymentType={selectedPlan}
              userId={userId!}
              onBack={() => {
                setSelectedPlan(null);
                setClientSecret("");
              }} 
            />
          </Elements>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <NavigationHeader />
      
      <section className="px-4 pt-8 pb-12">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link href="/course-invitation">
            <Button variant="ghost" className="mb-6 text-green-700 hover:text-green-800 hover:bg-green-100">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Course Details
            </Button>
          </Link>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-green-800 mb-4">Enroll in The EarthSong Course</h1>
            <p className="text-xl text-gray-600 mb-2">Step 1: Choose your payment option</p>
            <p className="text-lg text-green-700">Step 2: Fill in your information to continue</p>
          </div>

          {/* Step 1: Pricing Options */}
          <div className="mb-4">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold mr-3">
                1
              </div>
              <h2 className="text-xl font-bold text-green-800">
                Choose Your Payment Option
              </h2>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Full Payment Option */}
            <Card className="border-2 border-green-200 hover:border-green-400 transition-colors">
              <CardHeader className="text-center">
                <Badge variant="secondary" className="w-fit mx-auto mb-2">Most Popular</Badge>
                <CardTitle className="text-2xl text-green-800">Full Payment</CardTitle>
                <div className="text-4xl font-bold text-green-600">
                  {discountCode.toLowerCase().includes('early') ? (
                    <>
                      <span className="line-through text-gray-400 text-2xl mr-2">$197</span>
                      $98.50
                    </>
                  ) : (
                    '$197'
                  )}
                </div>
                <CardDescription>One-time payment for complete access</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {[
                    "Immediate full course access",
                    "All 12 weeks of content",
                    "Lifetime access to materials",
                    "Community forum access",
                    "Best value option"
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button 
                  onClick={() => handlePlanSelection('full')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
                  size="lg"
                  disabled={!name || !email}
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  {(!name || !email) ? 'Fill Form Below First' : 'Pay Full Amount'}
                </Button>
              </CardContent>
            </Card>

            {/* Payment Plan Option */}
            <Card className="border-2 border-blue-200 hover:border-blue-400 transition-colors">
              <CardHeader className="text-center">
                <Badge variant="outline" className="w-fit mx-auto mb-2">Payment Plan</Badge>
                <CardTitle className="text-2xl text-blue-800">3 Payments</CardTitle>
                <div className="text-4xl font-bold text-blue-600">
                  {discountCode.toLowerCase().includes('early') ? (
                    <>
                      <span className="line-through text-gray-400 text-2xl mr-2">$75</span>
                      $37.50
                    </>
                  ) : (
                    '$75'
                  )}
                  <span className="text-lg"> × 3</span>
                </div>
                <CardDescription>Spread payments over 3 months</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {[
                    "First payment today",
                    "2nd payment in 30 days",
                    "3rd payment in 60 days", 
                    "Course access after first payment",
                    "Flexible payment option"
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-blue-600" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button 
                  onClick={() => handlePlanSelection('plan')}
                  variant="outline"
                  className="w-full border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white disabled:border-gray-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                  size="lg"
                  disabled={!name || !email}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  {(!name || !email) ? 'Fill Form Below First' : 'Start Payment Plan'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Step 2: Contact Information Form */}
          <Card className={`mb-8 border-2 shadow-lg ${(!name || !email) ? 'border-orange-300 bg-orange-50' : 'border-green-300 bg-green-50'}`}>
            <CardHeader className="bg-gradient-to-r from-green-100 to-emerald-100 rounded-t-lg">
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold mr-3">
                  2
                </div>
                <CardTitle className="text-green-800 text-xl">
                  Your Information
                </CardTitle>
                {(!name || !email) && (
                  <Badge variant="destructive" className="ml-2">
                    Required to Continue
                  </Badge>
                )}
              </div>
              <CardDescription className="text-green-700 ml-11">
                We'll use this to send you course access and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="flex items-center">
                    Full Name * 
                    {!name && <span className="ml-1 text-orange-500">Required</span>}
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className={!name ? 'border-orange-300 focus:border-orange-500' : ''}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="flex items-center">
                    Email Address * 
                    {!email && <span className="ml-1 text-orange-500">Required</span>}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className={!email ? 'border-orange-300 focus:border-orange-500' : ''}
                    required
                  />
                </div>
              </div>
              
              {/* Discount Code */}
              <div className="max-w-sm">
                <Label htmlFor="discount">Discount Code</Label>
                <Input
                  id="discount"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  placeholder="Try: early adopters"
                />
                {discountCode.toLowerCase().includes('early') && (
                  <p className="text-sm text-green-600 mt-1 flex items-center">
                    <Star className="w-4 h-4 mr-1" />
                    50% early adopter discount will be applied!
                  </p>
                )}
              </div>
              
              {(!name || !email) && (
                <div className="bg-orange-100 border border-orange-200 rounded-lg p-3 mt-4">
                  <p className="text-orange-700 text-sm flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Please fill in your name and email to enable the payment buttons above
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Testing Instructions */}
          <Card className="bg-blue-50 border-blue-200 mb-6">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-blue-800 mb-2">Testing Instructions</h3>
                  <p className="text-blue-700 mb-3">
                    Use these test card numbers to test the enrollment process:
                  </p>
                  <div className="space-y-2 text-sm text-blue-700 font-mono">
                    <div><strong>Success:</strong> 4242 4242 4242 4242</div>
                    <div><strong>Decline:</strong> 4000 0000 0000 0002</div>
                    <div><strong>Any future date, any CVC (e.g., 12/34, 123)</strong></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Early Adopter Discount Notice */}
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-3">
                <Star className="w-6 h-6 text-yellow-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-yellow-800 mb-2">Early Adopter Special</h3>
                  <p className="text-yellow-700 mb-2">
                    Use discount code <strong>"early adopters"</strong> for 50% off your enrollment!
                  </p>
                  <p className="text-sm text-yellow-600">
                    Limited time offer for the first cohort of plant consciousness explorers.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}