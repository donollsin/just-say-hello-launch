import { Sprout, Settings, Menu, Camera, Heart, Home, Gift } from "lucide-react";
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
    <header className="bg-white/80 backdrop-blur-sm border-b border-sage/20 sticky top-0 z-50">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h1 className="font-nature font-bold text-lg text-forest">Earthsong Movement</h1>
        </div>
        <Link href="/settings">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full hover:bg-sage/10"
          >
            <Settings className="text-forest" />
          </Button>
        </Link>
      </div>
    </header>
  );
}
