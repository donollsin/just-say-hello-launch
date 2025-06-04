import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { resetChallengeProgress } from "@/lib/api";

export default function Settings() {
  const handleReset = async () => {
    try {
      await resetChallengeProgress();
      toast({
        title: "Progress Reset",
        description: "Your healing walk has been reset. Begin again anytime.",
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Reset Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p>
        You can reset your 3-day journey here. This will delete all plant
        greetings and start fresh.
      </p>
      <Button variant="destructive" onClick={handleReset}>
        Reset Healing Walk
      </Button>
    </div>
  );
}
