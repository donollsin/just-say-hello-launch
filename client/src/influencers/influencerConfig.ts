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
    displayName: "Rosemary Gladstar",
    tagline: "Herbal Greetings. I warmly invite you to join me on a magical and marvelous journey into the very heart of herbalism.",
    featuredCourse: {
      title: "The Science & Art of Herbalism",
      summary: "An Outstanding Herbal Home Study Course. The Science & Art of Herbalism has continued to inspire, inform and teach hundreds of students over the past three decades. In this 10-lesson course you will learn all of the basics of herbalism from hands on preparation and medicine making to plant identification and hundreds of herbal recipes for health and healing.",
      ctaLabel: "Learn More",
      externalUrl: "https://scienceandartofherbalism.com"
    },
    theme: {
      primary: "120 40% 25%", // Deep forest green from her site
      accent: "280 60% 45%"   // Deep purple from her login area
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