import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

const communityUrl = import.meta.env.VITE_MIGHTY_NETWORKS_URL || "/community";

export function PaymentsCommunityPlaceholder() {
  const [, setLocation] = useLocation();

  const handleGoToCommunity = () => {
    if (communityUrl.startsWith("http")) {
      window.location.href = communityUrl;
    } else {
      setLocation(communityUrl);
    }
  };

  return (
    <div className="min-h-screen bg-natural flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="p-6 text-center space-y-4">
          <p className="text-leaf/80">
            Payments are handled in the community.
          </p>
          <Button
            onClick={handleGoToCommunity}
            className="bg-forest text-white hover:bg-forest/90"
          >
            Go to Community
          </Button>
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="w-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
