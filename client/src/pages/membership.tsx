import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { enableDemoAccess } from "@/lib/membership";
import { Home, Check, Users, Globe, Heart, Leaf, Crown } from "lucide-react";

export default function Membership() {
  const [, setLocation] = useLocation();

  const benefits = [
    {
      icon: <Globe className="w-5 h-5 text-forest" />,
      title: "Global Community Map",
      description: "Share your plant greetings on the interactive world map and see connections from plant lovers worldwide"
    },
    {
      icon: <Users className="w-5 h-5 text-forest" />,
      title: "Connect with Fellow Plant Lovers",
      description: "Join a supportive community of people deepening their relationship with nature"
    },
    {
      icon: <Heart className="w-5 h-5 text-forest" />,
      title: "Member-Only Features",
      description: "Access exclusive community discussions, events, and guided plant meditation sessions"
    },
    {
      icon: <Leaf className="w-5 h-5 text-forest" />,
      title: "Support Conservation",
      description: "Your membership directly funds plant conservation efforts and environmental education"
    }
  ];

  const plans = [
    {
      name: "Monthly",
      price: "$20",
      period: "per month",
      savings: null,
      popular: false
    },
    {
      name: "Yearly",
      price: "$90",
      period: "per year",
      savings: "Save $150",
      popular: true
    }
  ];

  return (
    <div className="min-h-screen bg-natural">
      {/* Header */}
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 pt-4">
        <Link href="/">
          <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-4">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>

      {/* Hero Section */}
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 text-center mb-8">
        <h1 className="font-nature text-3xl font-bold text-forest mb-4">
          Join the EarthSong Community
        </h1>
        <p className="text-leaf/70 text-lg mb-6">
          Connect with plants and people around the world. Share your sacred plant connections and be part of a global movement for nature consciousness.
        </p>
      </div>

      {/* Benefits Section */}
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 mb-8">
        <h2 className="font-nature text-xl font-semibold text-forest mb-4 text-center">
          What You'll Get
        </h2>
        <div className="space-y-4">
          {benefits.map((benefit, index) => (
            <Card key={index} className="border-sage/20">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {benefit.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-forest mb-1">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-leaf/70">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Pricing Section */}
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 mb-8">
        <h2 className="font-nature text-xl font-semibold text-forest mb-4 text-center">
          Choose Your Plan
        </h2>
        <div className="space-y-4">
          {plans.map((plan, index) => (
            <Card key={index} className={`border-2 transition-all ${
              plan.popular 
                ? 'border-forest bg-forest/5' 
                : 'border-sage/20 hover:border-sage/40'
            }`}>
              <CardHeader className="pb-2">
                {plan.popular && (
                  <div className="text-center">
                    <span className="bg-forest text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                <CardTitle className="text-center">
                  <div className="flex items-baseline justify-center space-x-1">
                    <span className="text-3xl font-bold text-forest">{plan.price}</span>
                    <span className="text-leaf/60">{plan.period}</span>
                  </div>
                  {plan.savings && (
                    <p className="text-sm text-forest/70 mt-1">{plan.savings}</p>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => setLocation(`/quick-checkout?plan=${plan.name.toLowerCase()}`)}
                  className={`w-full ${
                    plan.popular 
                      ? 'bg-forest hover:bg-forest/90' 
                      : 'bg-sage hover:bg-sage/90'
                  } text-white`}
                  size="lg"
                >
                  Join & Pay Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Demo Access Section */}
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 mb-8">
        <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Crown className="w-5 h-5 text-amber-600 mr-2" />
              <h3 className="font-semibold text-amber-800">
                Try Demo Access
              </h3>
            </div>
            <p className="text-sm text-amber-700 mb-3">
              Test the community features with sample plant connections before joining as a member.
            </p>
            <Button 
              onClick={() => {
                enableDemoAccess();
                setLocation('/community');
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              <Crown className="w-4 h-4 mr-2" />
              Demo Access
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Support Section */}
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl mx-auto px-4 mb-8">
        <Card className="border-sage/20 bg-sage/5">
          <CardContent className="p-4 text-center">
            <h3 className="font-semibold text-forest mb-2">
              Need Financial Assistance?
            </h3>
            <p className="text-sm text-leaf/70 mb-3">
              We believe everyone should have access to plant connection. Contact us for sliding scale options.
            </p>
            <Button 
              variant="outline" 
              className="border-sage text-sage hover:bg-sage hover:text-white"
              onClick={() => window.open('mailto:don@grassrootsherbalism.com?subject=EarthSong Community Financial Assistance', '_blank')}
            >
              Contact Us
            </Button>
          </CardContent>
        </Card>
      </div>


    </div>
  );
}