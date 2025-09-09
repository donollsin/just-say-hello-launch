// Fallback data for Creator Dashboard when server is down
export const fallbackPodcastGuests = [
  {
    id: 1,
    name: "Rosemary Gladstar",
    email: "rosemary@gladstar.com",
    website: "https://rosemarygladstar.com",
    bio: "Pioneer of modern herbalism movement. Author of multiple herbal medicine books. Founded United Plant Savers.",
    expertise: "Herbalism, Plant Medicine, Women's Health",
    status: "prospect",
    priority: "high",
    partnershipPotential: "high",
    customAppIdea: "Herbal wisdom sharing platform",
    notes: "Pioneer of modern herbalism movement. Author of multiple herbal medicine books. Founded United Plant Savers.",
    createdAt: "2025-09-01T00:00:00Z"
  },
  {
    id: 2,
    name: "Fritjof Capra",
    email: "info@fritjofcapra.net",
    website: "https://www.fritjofcapra.net",
    bio: "Renowned physicist and systems theorist. Expert in web of life concepts and ecological thinking.",
    expertise: "Systems Theory, Ecology, Consciousness",
    status: "prospect", 
    priority: "high",
    partnershipPotential: "high",
    customAppIdea: "Ecological systems learning app",
    notes: "Renowned physicist and systems theorist. Expert in web of life concepts and ecological thinking.",
    createdAt: "2025-09-01T00:00:00Z"
  },
  {
    id: 3,
    name: "Susan Leopold",
    email: "susan@unitedplantsavers.org",
    website: "https://unitedplantsavers.org",
    bio: "Executive Director of United Plant Savers. Leading advocate for medicinal plant conservation and sustainable wildcrafting practices.",
    expertise: "Plant Conservation, Sustainable Wildcrafting, Medicinal Plant Advocacy",
    status: "prospect",
    priority: "high",
    partnershipPotential: "high", 
    customAppIdea: "Plant conservation awareness platform",
    notes: "Executive Director of United Plant Savers. Leading advocate for medicinal plant conservation and sustainable wildcrafting practices.",
    createdAt: "2025-09-01T00:00:00Z"
  }
];

export const fallbackOutreachCampaigns = [
  {
    id: 1,
    guestId: 1,
    campaignType: "initial_outreach",
    subject: "Partnership Opportunity: Plant Communication Guide Interview",
    sentAt: "2025-09-01",
    responseType: "pending",
    followUpScheduled: "2025-09-08"
  },
  {
    id: 2,
    guestId: 2,
    campaignType: "initial_outreach", 
    subject: "Exploring Plant Consciousness & Systems Thinking",
    sentAt: "2025-09-02",
    responseType: "pending",
    followUpScheduled: "2025-09-09"
  }
];

export const fallbackPodcastEpisodes = [
  {
    id: 1,
    guestId: 1,
    title: "Rediscovering Plant Wisdom with Rosemary Gladstar",
    scheduledDate: "2025-09-15",
    status: "planned",
    duration: 60
  },
  {
    id: 2,
    title: "The Web of Plant Life: Systems Thinking in Nature",
    scheduledDate: "2025-09-22", 
    status: "planned",
    duration: 60
  }
];