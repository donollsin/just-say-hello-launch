export interface InfluencerConfig {
  displayName: string;
  tagline: string;
  avatarUrl?: string;
  bannerUrl?: string;
  featuredCourse: {
    title: string;
    summary: string;
    ctaLabel: string;
    externalUrl: string;
  };
  theme: {
    primary: string; // HSL format
    accent: string;  // HSL format
  };
}

export const influencerConfigs: Record<string, InfluencerConfig> = {
  rosemary: {
    displayName: "Rosemary",
    tagline: "Plant wisdom teacher and spiritual guide",
    featuredCourse: {
      title: "The EarthSong Course",
      summary: "A transformative 12-week journey into plant consciousness and communication. Learn to develop deep relationships with the plant kingdom through guided meditation, attunement practices, and conscious connection techniques.",
      ctaLabel: "Start Your Plant Journey",
      externalUrl: "https://earthsong.podia.com/plant-consciousness-course"
    },
    theme: {
      primary: "320 45% 35%", // Deep rose/purple
      accent: "50 60% 65%"    // Warm golden yellow
    }
  }
};

export const defaultConfig: InfluencerConfig = {
  displayName: "EarthSong Movement",
  tagline: "Collectively awakening humanity's conscious relationship with plants",
  featuredCourse: {
    title: "Plant Connection Experience",
    summary: "Begin your journey with a simple 3-day challenge to connect with plants through daily greetings, photo capture, and reflective journaling.",
    ctaLabel: "Start Plant Experience",
    externalUrl: "/plant-experience"
  },
  theme: {
    primary: "85 62% 25%", // Forest green (existing)
    accent: "32 86% 24%"   // Leaf brown (existing)
  }
};