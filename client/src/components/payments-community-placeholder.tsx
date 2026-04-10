import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export function PaymentsCommunityPlaceholder() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-[#F6F1E6] flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-sage/25 shadow-md">
        <CardContent className="p-6 text-center space-y-4">
          <p className="text-forest font-nature font-semibold text-lg">
            No checkout on this site
          </p>
          <p className="text-leaf/80 text-sm leading-relaxed">
            The community opens with a soft step: your email on the welcome page. There is no payment screen here anymore.
          </p>
          <Button
            onClick={() => setLocation("/membership")}
            className="bg-forest text-white hover:bg-forest/90 w-full"
          >
            Go to community welcome
          </Button>
          <Button variant="ghost" onClick={() => setLocation("/")} className="w-full">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
