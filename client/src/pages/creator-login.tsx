import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { NavigationHeader } from "@/components/navigation-header";
import { Mail, Lock, ArrowRight } from "lucide-react";

export default function CreatorLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/creator/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for session cookies
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store creator session in localStorage for client-side checks
        localStorage.setItem("creatorAuthenticated", "true");
        localStorage.setItem("creatorEmail", email);
        
        toast({
          title: "Welcome to Creator Dashboard",
          description: "You have successfully logged in.",
        });

        // Redirect to Creator Dashboard using Wouter navigation
        setLocation("/creator-dashboard");
      } else {
        toast({
          title: "Login Failed",
          description: data.error || "Invalid email or password. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Login Error",
        description: "An error occurred during login. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <NavigationHeader />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Card className="border-forest/20 shadow-lg">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto mb-4 p-3 bg-forest/10 rounded-full w-fit">
                <Mail className="h-8 w-8 text-forest" />
              </div>
              <CardTitle className="text-2xl font-bold text-forest">
                Creator Dashboard Login
              </CardTitle>
              <p className="text-gray-600 mt-2">
                Access your creator tools and manage your content
              </p>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-forest font-medium">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="creator@earthsong.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 border-forest/20 focus:border-forest"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-forest font-medium">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 border-forest/20 focus:border-forest"
                      required
                    />
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-forest hover:bg-forest/90 text-white"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    "Signing In..."
                  ) : (
                    <>
                      Sign In to Creator Dashboard
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    Demo Credentials:
                  </p>
                  <div className="bg-gray-50 p-3 rounded-lg text-sm">
                    <p><strong>Email:</strong> creator@earthsong.com</p>
                    <p><strong>Password:</strong> creator123</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <Link href="/">
                  <Button variant="outline" className="text-forest border-forest/20 hover:bg-forest/10">
                    Back to Main App
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
