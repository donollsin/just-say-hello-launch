import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { disableDemoAccess } from "@/lib/membership";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Home, Users, Globe, BookOpen, Mail, Loader2 } from "lucide-react";

export default function Membership() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const [joinOpen, setJoinOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const benefits = [
    {
      icon: <Globe className="w-5 h-5 text-forest" />,
      title: "Same map, more context",
      description:
        "Every marker is a real hello. This space lets you stay with it a little longer.",
    },
    {
      icon: <Users className="w-5 h-5 text-forest" />,
      title: "You're in good company",
      description:
        "Others are doing this quietly, in their own places. No performance—just remembering.",
    },
    {
      icon: <BookOpen className="w-5 h-5 text-forest" />,
      title: "Reflections, when you're ready",
      description:
        "A place to share what you notice, when it feels natural.",
    },
  ];

  const handleEnterCommunity = async () => {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast({
        title: "Check your email",
        description: "Please enter a valid email so we can welcome you in.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: trimmed,
          name: name.trim() || undefined,
          tags: ["community-interest", "earthsong-community-page"],
          source: "community-landing",
          status: "subscribed",
          notes: "EarthSong community soft entry (membership page)",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Something went wrong. Please try again.");
      }
      await queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
      const meRes = await fetch("/api/users/me", { credentials: "include" });
      const meData = await meRes.json().catch(() => null);
      if (!meRes.ok || !meData) {
        throw new Error("Couldn't confirm your community identity. Please try again.");
      }

      queryClient.setQueryData(["/api/users/me"], meData);
      disableDemoAccess();
      toast({
        title: "Welcome in",
        description: "You can explore the community space now. We're glad you're here.",
      });
      setJoinOpen(false);
      setEmail("");
      setName("");
      setLocation("/community");
    } catch (e: unknown) {
      toast({
        title: "Couldn't save your email",
        description: e instanceof Error ? e.message : "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /** Signed-in users already shared email at registration—open community without the email modal. */
  const handleEnterAsLoggedInUser = async () => {
    if (!user?.email) {
      setJoinOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: user.email.trim().toLowerCase(),
          name: user.name?.trim() || undefined,
          tags: ["community-interest", "account-holder"],
          source: "community-landing",
          status: "subscribed",
          notes: "EarthSong community — entered while logged in",
        }),
      }).catch(() => {
        /* non-blocking: community access does not depend on CRM */
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
      disableDemoAccess();
      toast({
        title: "Welcome in",
        description: "Taking you to the community.",
      });
      setLocation("/community");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrimaryEnterClick = () => {
    if (authLoading) return;
    if (isAuthenticated) {
      void handleEnterAsLoggedInUser();
    } else {
      setJoinOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EDE8DC] via-[#F6F1E6] to-[#F0EBE0]">
      <div className="max-w-md md:max-w-4xl lg:max-w-6xl mx-auto px-4 pt-6 pb-12">
        <Link href="/">
          <Button variant="ghost" className="text-leaf hover:bg-sage/10 mb-6 -ml-1">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="text-center max-w-2xl mx-auto mb-10 space-y-5">
          <h1 className="font-nature text-3xl md:text-4xl font-bold text-forest tracking-tight">
            EarthSong Community
          </h1>
          <p className="text-leaf/80 text-lg leading-relaxed">
            As people begin saying hello to plants, something is happening.
          </p>
          <p className="text-forest/75 text-base font-medium leading-relaxed">
            We are discovering each other.
          </p>
          <p className="text-leaf/80 text-lg leading-relaxed">
            The EarthSong Community is where these simple acts begin to grow, into conversation, shared noticing, and, over time, real connection.
          </p>
          <p className="text-leaf/80 text-lg leading-relaxed">
            What begins as a single hello can become a living network, people reconnecting with plants, and with each other.
          </p>
          <p className="text-forest/80 text-lg font-medium leading-relaxed">
            Join the EarthSong Community.
          </p>
        </div>

        <div className="max-w-xl mx-auto mb-8">
          <h2 className="font-nature text-lg font-semibold text-forest mb-4 text-center">
            What you&apos;ll find
          </h2>
          <div className="space-y-3">
            {benefits.map((benefit, index) => (
              <Card key={index} className="border-sage/25 bg-white/60 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">{benefit.icon}</div>
                    <div>
                      <h3 className="font-semibold text-forest mb-1">{benefit.title}</h3>
                      <p className="text-sm text-leaf/75 leading-relaxed">{benefit.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="max-w-xl mx-auto text-center space-y-4 rounded-2xl border border-sage/25 bg-white/60 p-6 shadow-sm">
          <h2 className="font-nature text-xl font-semibold text-forest">
            A gentle next step
          </h2>
          {!authLoading && isAuthenticated && (
            <p className="text-sm font-medium text-forest/80 rounded-full bg-sage/10 border border-sage/20 px-4 py-2 max-w-fit mx-auto">
              You&apos;re already recognized on this browser.
            </p>
          )}
          <p className="text-leaf/80 text-base leading-relaxed max-w-lg mx-auto">
            This is an early preview.
          </p>
          <p className="text-leaf/80 text-base leading-relaxed max-w-lg mx-auto">
            Enter your email to step into the community.
          </p>
          <Button
            size="lg"
            className="w-full bg-forest hover:bg-forest/90 text-white px-8 py-6 text-base font-semibold shadow-md"
            onClick={handlePrimaryEnterClick}
            disabled={authLoading || submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin inline" />
                Opening…
              </>
            ) : (
              "Enter the Community"
            )}
          </Button>
        </div>

        <div className="max-w-md mx-auto mt-12 pt-8 border-t border-sage/20 text-center">
          <p className="text-sm text-leaf/65 flex items-center justify-center gap-2 flex-wrap">
            <Mail className="w-4 h-4 shrink-0 text-sage" />
            <span>
              Questions?{" "}
              <a
                href="mailto:don@grassrootsherbalism.com?subject=EarthSong%20community"
                className="text-forest underline underline-offset-2 hover:text-forest/80"
              >
                Email us
              </a>
            </span>
          </p>
        </div>
      </div>

      <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
        <DialogContent className="sm:max-w-md bg-[#FDFCF8] border-sage/25">
          <DialogHeader>
            <DialogTitle className="font-nature text-xl text-forest text-center">
              Step inside
            </DialogTitle>
            <DialogDescription className="text-center text-leaf/75 leading-relaxed">
              Leave your email so we can open the community space for you. Optional: your first name, if you&apos;d like us to greet you that way.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="community-email">Email</Label>
              <Input
                id="community-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-sage/30 bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="community-name">First name (optional)</Label>
              <Input
                id="community-name"
                type="text"
                autoComplete="given-name"
                placeholder="What we may call you"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-sage/30 bg-white"
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              type="button"
              variant="outline"
              className="w-full border-sage/40"
              onClick={() => setJoinOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="w-full bg-forest hover:bg-forest/90 text-white"
              onClick={handleEnterCommunity}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Opening…
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
