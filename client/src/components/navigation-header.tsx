import { Sprout, Settings, Menu, Camera, Heart, Home, Gift, GraduationCap, Globe, Users, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavigationHeaderProps {
  onMenuClick?: () => void;
}

export function NavigationHeader({ onMenuClick }: NavigationHeaderProps) {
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
              <DropdownMenuItem asChild>
                <Link href="/plant-experience" className="flex items-center space-x-2 w-full">
                  <Sprout className="w-4 h-4" />
                  <span>Plant Experience</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/challenge" className="flex items-center space-x-2 w-full">
                  <Sprout className="w-4 h-4" />
                  <span>Challenge Overview</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/daily-greeting" className="flex items-center space-x-2 w-full">
                  <Camera className="w-4 h-4" />
                  <span>Daily Greeting</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/gallery" className="flex items-center space-x-2 w-full">
                  <Heart className="w-4 h-4" />
                  <span>Gallery</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/world-map" className="flex items-center space-x-2 w-full">
                  <Globe className="w-4 h-4" />
                  <span>World Map</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/groups" className="flex items-center space-x-2 w-full">
                  <Users className="w-4 h-4" />
                  <span>Groups</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/courses" className="flex items-center space-x-2 w-full">
                  <GraduationCap className="w-4 h-4" />
                  <span>Courses</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/creator-login" className="flex items-center space-x-2 w-full">
                  <Mail className="w-4 h-4" />
                  <span>Creator Dashboard</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/donate" className="flex items-center space-x-2 w-full">
                  <Gift className="w-4 h-4" />
                  <span>Support Mission</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings" className="flex items-center space-x-2 w-full">
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
    </>
  );
}
