import { Sprout, Menu, Camera, Heart, Home, Gift, GraduationCap, Globe, Users, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { features } from "@/config/features";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface NavigationHeaderProps {
  onMenuClick?: () => void;
}

export function NavigationHeader({ onMenuClick }: NavigationHeaderProps) {
  const { state } = useLocalStorage();
  const hasPlant1 = state.greetings.some((g) => g.day === 1);
  const hasPlant2 = state.greetings.some((g) => g.day === 2);
  const hasPlant3 = state.greetings.some((g) => g.day === 3);
  const nextPlant = !hasPlant1 ? 1 : !hasPlant2 ? 2 : !hasPlant3 ? 3 : null;
  return (
    <>
      {/* Development Preview Banner */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 py-1">
        <div className="text-center">
          <span className="text-xs text-amber-800 font-medium">
            🌱 Development Preview • Features in Testing
          </span>
        </div>
      </div>
      
      <header className="bg-white/80 backdrop-blur-sm border-b border-sage/20 sticky top-0 z-50">
        <div className="w-full px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h1 className="font-nature font-bold text-lg text-forest">Earthsong Movement</h1>
        </div>
        <div className="flex items-center space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="p-2 rounded-full hover:bg-sage/10"
              >
                <Menu className="text-forest" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link href="/" className="flex items-center space-x-2 w-full">
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </Link>
              </DropdownMenuItem>
              {features.dailyGreeting && (
                <DropdownMenuItem asChild>
                  <Link href={nextPlant ? `/plant/${nextPlant}` : "/world-map?completed=1"} className="flex items-center space-x-2 w-full">
                    <Camera className="w-4 h-4" />
                    <span>{nextPlant ? (nextPlant === 1 ? "Say Hello" : `Plant ${nextPlant}`) : "View World Map"}</span>
                  </Link>
                </DropdownMenuItem>
              )}
              {features.worldMap && (
                <DropdownMenuItem asChild>
                  <Link href="/world-map" className="flex items-center space-x-2 w-full">
                    <Globe className="w-4 h-4" />
                    <span>World Map</span>
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem asChild>
                <Link href="/membership" className="flex items-center space-x-2 w-full">
                  <Heart className="w-4 h-4" />
                  <span>Enter Community</span>
                </Link>
              </DropdownMenuItem>
              {features.groups && (
                <DropdownMenuItem asChild>
                  <Link href="/groups" className="flex items-center space-x-2 w-full">
                    <Users className="w-4 h-4" />
                    <span>Groups</span>
                  </Link>
                </DropdownMenuItem>
              )}
              {features.courses && (
                <DropdownMenuItem asChild>
                  <Link href="/courses" className="flex items-center space-x-2 w-full">
                    <GraduationCap className="w-4 h-4" />
                    <span>Courses</span>
                  </Link>
                </DropdownMenuItem>
              )}
              {features.creatorDashboard && (
                <DropdownMenuItem asChild>
                  <Link href="/creator-login" className="flex items-center space-x-2 w-full">
                    <Mail className="w-4 h-4" />
                    <span>Creator Dashboard</span>
                  </Link>
                </DropdownMenuItem>
              )}
              {features.supportMission && (
                <DropdownMenuItem asChild>
                  <Link href="/donate" className="flex items-center space-x-2 w-full">
                    <Gift className="w-4 h-4" />
                    <span>Support Mission</span>
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
    </>
  );
}
