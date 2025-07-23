import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth, useLogout } from "@/hooks/useAuth";
import { Home, LogOut, MapPin, Camera, Users } from "lucide-react";

export default function Community() {
  const { user, isAuthenticated, isActiveMember } = useAuth();
  const logout = useLogout();

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-natural flex items-center justify-center">
        <div className="text-center">
          <p className="text-leaf/70 mb-4">Please sign in to view the community.</p>
          <Link href="/login">
            <Button className="bg-forest hover:bg-forest/90">Sign In</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!isActiveMember) {
    return (
      <div className="min-h-screen bg-natural flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <h2 className="font-nature text-2xl font-bold text-forest mb-4">
            Community Membership Required
          </h2>
          <p className="text-leaf/70 mb-6">
            To share your plant greetings on the global map and connect with fellow plant lovers, you'll need an active community membership.
          </p>
          <Link href="/membership">
            <Button className="bg-forest hover:bg-forest/90 mb-4">View Membership Options</Button>
          </Link>
          <p className="text-sm text-leaf/60">
            Already a member? Your subscription may need to be activated.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-natural">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-sage/20">
        <div className="max-w-md mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <Button variant="ghost" className="text-leaf hover:bg-sage/10">
              <Home className="w-4 h-4 mr-2" />
              Home
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="text-leaf hover:bg-sage/10"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="text-center mb-6">
          <h1 className="font-nature text-2xl text-forest mb-2">
            Welcome to the Community, {user?.name}!
          </h1>
          <p className="text-leaf/70">
            Your membership is active. Start connecting with plants and fellow community members.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Card className="shadow-lg border-sage/20">
            <CardHeader>
              <CardTitle className="flex items-center text-forest">
                <Camera className="w-5 h-5 mr-2" />
                Plant Connection Experience
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-leaf/70 mb-4">
                Start your 3-day mindfulness challenge by connecting with plants through photography and reflection.
              </p>
              <Link href="/plant-experience">
                <Button className="w-full bg-forest hover:bg-forest/90">
                  Start Challenge
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-sage/20">
            <CardHeader>
              <CardTitle className="flex items-center text-forest">
                <MapPin className="w-5 h-5 mr-2" />
                Community Map
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-leaf/70 mb-4">
                View plant greetings from community members around the world and share your own location-based greetings.
              </p>
              <Link href="/gallery">
                <Button variant="outline" className="w-full border-forest text-forest hover:bg-forest hover:text-white">
                  Explore Map
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-sage/20">
            <CardHeader>
              <CardTitle className="flex items-center text-forest">
                <Users className="w-5 h-5 mr-2" />
                Your Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><strong>Email:</strong> {user?.email}</p>
                {user?.bio && <p><strong>Bio:</strong> {user.bio}</p>}
                <p><strong>Membership:</strong> Active</p>
              </div>
              <Link href="/settings">
                <Button variant="outline" className="w-full mt-4 border-forest text-forest hover:bg-forest hover:text-white">
                  Edit Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Support Section */}
        <div className="mt-8 text-center">
          <p className="text-sm text-leaf/60 mb-2">
            Need help or have questions?
          </p>
          <Link href="/donate">
            <Button variant="link" className="text-forest hover:text-forest/80">
              Contact Support
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}