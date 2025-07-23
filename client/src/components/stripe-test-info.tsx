import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function StripeTestInfo() {
  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="text-blue-800 text-sm flex items-center gap-2">
          <Badge variant="secondary" className="bg-blue-200 text-blue-800">TEST MODE</Badge>
          Use Test Credit Cards
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm space-y-2">
        <div>
          <strong>Successful Payment:</strong>
          <div className="font-mono">4242 4242 4242 4242</div>
        </div>
        <div>
          <strong>Declined Payment:</strong>
          <div className="font-mono">4000 0000 0000 0002</div>
        </div>
        <div>
          <strong>3D Secure Required:</strong>
          <div className="font-mono">4000 0027 6000 3184</div>
        </div>
        <div className="text-xs text-blue-600">
          Use any future expiry date (12/34), any 3-digit CVC (123), and any ZIP code (12345)
        </div>
      </CardContent>
    </Card>
  );
}