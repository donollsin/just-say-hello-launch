import { Link } from "wouter";
import { ArrowLeft, Building2, ExternalLink, HeartHandshake, Mail, Mic } from "lucide-react";
import { NavigationHeader } from "@/components/navigation-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const SUPPORT_CONTACT_EMAIL = "don@grassrootsherbalism.com";

// TODO: Replace these with the live Stripe payment links.
const ONE_TIME_SUPPORT_URL = "https://buy.stripe.com/28E6oAa2X72H1uV7976AM00";
const MONTHLY_SUPPORT_URL = "";

const sponsorContactHref = `mailto:${SUPPORT_CONTACT_EMAIL}?subject=EarthSong%20sponsors%20and%20partners`;
const podcastContactHref = `mailto:${SUPPORT_CONTACT_EMAIL}?subject=EarthSong%20podcast%20or%20guest%20appearance`;

function SupportActionButton({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  if (!href) {
    return (
      <Button
        disabled
        className="w-full bg-forest text-white opacity-70"
      >
        {label}
      </Button>
    );
  }

  return (
    <Button asChild className="w-full bg-forest hover:bg-forest/90 text-white">
      <a href={href} target="_blank" rel="noreferrer">
        {label}
        <ExternalLink className="w-4 h-4 ml-2" />
      </a>
    </Button>
  );
}

export default function Donate() {
  return (
    <div className="min-h-screen bg-[#F6F1E6]">
      <NavigationHeader />

      <section className="px-4 pt-8 pb-12">
        <div className="w-full max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <p className="font-nature text-3xl md:text-4xl font-semibold text-forest">
              Support EarthSong
            </p>
            <p className="text-lg text-leaf leading-relaxed max-w-2xl mx-auto">
              This work is simple, but it needs support to continue.
            </p>
            <p className="text-lg text-leaf leading-relaxed max-w-2xl mx-auto">
              Your support helps sustain the map, the community, and the spread of one million hellos.
            </p>
          </div>

          <Card className="border-sage/25 shadow-sm bg-white/70">
            <CardContent className="p-6 md:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-earth flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5 text-forest" />
                </div>
                <div>
                  <h2 className="font-nature text-2xl text-forest">Individual Support</h2>
                  <p className="text-leaf/80">
                    Support as an individual, either once or over time.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <SupportActionButton href={ONE_TIME_SUPPORT_URL} label="One-Time Support" />
                <SupportActionButton href={MONTHLY_SUPPORT_URL} label="Monthly Support" />
              </div>

              {(!ONE_TIME_SUPPORT_URL || !MONTHLY_SUPPORT_URL) && (
                <p className="text-sm text-leaf/70">
                  Stripe support links will be added here next.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-sage/25 shadow-sm bg-white/70">
            <CardContent className="p-6 md:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-earth flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-forest" />
                </div>
                <div>
                  <h2 className="font-nature text-2xl text-forest">Sponsors and Partners</h2>
                </div>
              </div>

              <p className="text-leaf leading-relaxed">
                EarthSong is a growing invitation to reconnect with the living plant world.
              </p>
              <p className="text-leaf leading-relaxed">
                If you represent an organization, foundation, or company aligned with plants, ecology, or environmental education, your support can help expand this work while keeping it simple and accessible.
              </p>

              <Button asChild variant="outline" className="w-full md:w-auto border-forest text-forest hover:bg-forest hover:text-white">
                <a href={sponsorContactHref}>
                  <Mail className="w-4 h-4 mr-2" />
                  Contact / Connect
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-sage/25 shadow-sm bg-white/70">
            <CardContent className="p-6 md:p-8 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-earth flex items-center justify-center">
                  <Mic className="w-5 h-5 text-forest" />
                </div>
                <div>
                  <h2 className="font-nature text-2xl text-forest">Podcasts & Guest Appearances</h2>
                </div>
              </div>

              <p className="text-leaf leading-relaxed">
                If you host a podcast or platform, or know someone who does, and this resonates, I&apos;d be glad to share this work.
              </p>

              <Button asChild variant="outline" className="w-full md:w-auto border-forest text-forest hover:bg-forest hover:text-white">
                <a href={podcastContactHref}>
                  <Mail className="w-4 h-4 mr-2" />
                  Contact / Invite
                </a>
              </Button>
            </CardContent>
          </Card>

          <div className="flex justify-center pt-2">
            <Button asChild variant="ghost" className="text-forest hover:bg-forest/5">
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back home
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
