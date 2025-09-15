#!/usr/bin/env tsx
import { db } from "../lib/db";
import { users, plantGreetings, comments, earthSongCircles, circleConnections, plantCalendarSlots } from "@shared/schema";
import bcrypt from "bcryptjs";

async function seedDatabase() {
  console.log("🌱 Starting database seeding...");

  try {
    // Create demo users
    console.log("Creating demo users...");
    const hashedPassword = await bcrypt.hash("password123", 12);
    
    const [user1, user2, user3] = await db.insert(users).values([
      {
        name: "Sarah Chen",
        email: "sarah@earthsong.com",
        passwordHash: hashedPassword,
        bio: "Plant communication researcher and forest therapy guide. I believe every tree has a story to tell.",
        subscriptionStatus: "active",
        subscriptionPlan: "monthly"
      },
      {
        name: "Marcus Green",
        email: "marcus@plantwhisperer.com", 
        passwordHash: hashedPassword,
        bio: "Herbalist and plant consciousness explorer. Teaching people to hear the wisdom of green allies.",
        subscriptionStatus: "active",
        subscriptionPlan: "yearly"
      },
      {
        name: "Luna Rodriguez",
        email: "luna@treespeaker.org",
        passwordHash: hashedPassword,
        bio: "Indigenous wisdom keeper, sharing ancient plant communication practices with modern seekers.",
        subscriptionStatus: "active",
        subscriptionPlan: "monthly"
      }
    ]).returning();

    // Create diverse plant greetings across the globe
    console.log("Creating plant greetings...");
    const greetings = await db.insert(plantGreetings).values([
      // Sarah's greetings
      {
        userId: user1.id,
        day: 1,
        plantNumber: 1,
        plantName: "Ancient Oak",
        reflection: "Found this magnificent oak in Central Park. Its presence felt like standing before an elder - patient, wise, and deeply rooted. I whispered my gratitude and felt a warm response in my heart.",
        latitude: "40.78290000",
        longitude: "-73.96540000", 
        locationName: "Central Park, New York, USA",
        isLocationShared: true,
        isPublic: true
      },
      {
        userId: user1.id,
        day: 2,
        plantNumber: 1, 
        plantName: "Sidewalk Dandelion",
        reflection: "This resilient dandelion growing through concrete reminded me that life finds a way. Such fierce determination in something so small - a true urban warrior teaching persistence.",
        latitude: "40.75890000",
        longitude: "-73.98510000",
        locationName: "Brooklyn, New York, USA", 
        isLocationShared: true,
        isPublic: true
      },
      // Marcus's greetings
      {
        userId: user2.id,
        day: 1,
        plantNumber: 1,
        plantName: "Morning Glory Vine",
        reflection: "Discovered this climbing vine reaching toward the sunrise. Each bloom opens with such trust, teaching me about surrender and embracing new days with hope.",
        latitude: "37.77490000",
        longitude: "-122.41940000",
        locationName: "San Francisco, California, USA",
        isLocationShared: true,
        isPublic: true
      },
      {
        userId: user2.id,
        day: 3,
        plantNumber: 1,
        plantName: "Lavender Bush",
        reflection: "Spent time with the lavender in my garden. Its fragrance transported me to childhood memories. Plants are living bridges to our past and future selves.",
        latitude: "37.77490000", 
        longitude: "-122.41940000",
        locationName: "Marin County, California, USA",
        isLocationShared: true,
        isPublic: true
      },
      // Luna's greetings
      {
        userId: user3.id,
        day: 1,
        plantNumber: 1,
        plantName: "Kitchen Fern",
        reflection: "The fern by my window unfurled a new frond today. Growth happens quietly, in spaces between our busy moments. Thank you for teaching me patience.",
        latitude: "51.50740000",
        longitude: "-0.12780000",
        locationName: "London, UK",
        isLocationShared: true,
        isPublic: true
      },
      {
        userId: user3.id,
        day: 2,
        plantNumber: 1,
        plantName: "Cherry Blossom",
        reflection: "Even in winter, I could feel this cherry tree's spring dreams stirring beneath its bark. Hope lives in the darkness, waiting for its season.",
        latitude: "48.85660000",
        longitude: "2.35220000",
        locationName: "Paris, France", 
        isLocationShared: true,
        isPublic: true
      },
      // Anonymous global greetings
      {
        userId: null,
        day: 1,
        plantNumber: 1,
        plantName: "Eucalyptus Tree",
        reflection: "This eucalyptus spoke of resilience and adaptation. The scent alone was medicine for my soul - cleansing and awakening.",
        latitude: "-31.95050000",
        longitude: "115.86050000",
        locationName: "Perth, Australia",
        isLocationShared: true,
        isPublic: true
      },
      {
        userId: null,
        day: 2,
        plantNumber: 1,
        plantName: "Redwood Giant", 
        reflection: "Standing beside this ancient redwood, I felt connected to centuries of earth wisdom. Some beings teach us simply by being themselves.",
        latitude: "37.89740000",
        longitude: "-122.56970000", 
        locationName: "Muir Woods, California, USA",
        isLocationShared: true,
        isPublic: true
      },
      {
        userId: null,
        day: 1,
        plantNumber: 1,
        plantName: "Olive Tree",
        reflection: "This ancient olive tree has witnessed generations of human stories. Its gnarled branches spoke of endurance through countless seasons.",
        latitude: "43.76960000",
        longitude: "11.25580000",
        locationName: "Tuscany, Italy",
        isLocationShared: true,
        isPublic: true
      },
      {
        userId: null,
        day: 3,
        plantNumber: 1,
        plantName: "Weeping Willow",
        reflection: "The willow's drooping branches created a natural sanctuary where I felt deeply held and protected. Sometimes we need plant medicine for the soul.",
        latitude: "51.50740000",
        longitude: "-0.12780000",
        locationName: "London, UK",
        isLocationShared: true,
        isPublic: true
      }
    ]).returning();

    // Create meaningful comments
    console.log("Creating comments...");
    await db.insert(comments).values([
      {
        greetingId: greetings[0].id,
        userId: user2.id,
        content: "That oak is one of my favorite meditation spots too! There's something so grounding about its energy."
      },
      {
        greetingId: greetings[0].id,
        userId: user3.id,
        content: "Ancient trees like this hold so much wisdom. Did you feel the connection to all the lives it has witnessed?"
      },
      {
        greetingId: greetings[2].id,
        userId: user1.id,
        content: "Morning glories are such beautiful teachers about opening to each new day with fresh hope."
      }
    ]);

    // Create plant attunement circles
    console.log("Creating plant attunement circles...");
    const circles = await db.insert(earthSongCircles).values([
      {
        hostId: user1.id,
        hostName: user1.name,
        title: "Deep Tree Communication Session",
        description: "Join me for a guided journey into conscious communication with ancient trees. We'll practice presence, deep listening, and reciprocal exchange with our green allies.",
        focusArea: "Tree Communication",
        availableDate: "2025-09-15",
        availableTime: "2:00 PM - 3:30 PM EST",
        contactEmail: user1.email,
        maxParticipants: 1
      },
      {
        hostId: user2.id,
        hostName: user2.name,
        title: "Plant Essence & Herbal Wisdom Circle",
        description: "Explore the subtle energetic communications of medicinal plants. Learn to sense their healing properties and receive guidance about their traditional uses.",
        focusArea: "Herbal Communication",
        availableDate: "2025-09-20",
        availableTime: "7:00 PM - 8:30 PM PST",
        contactEmail: user2.email,
        maxParticipants: 1
      },
      {
        hostId: user3.id,
        hostName: user3.name,
        title: "Indigenous Plant Wisdom Sharing",
        description: "Learn traditional approaches to plant communication based on ancestral wisdom. We'll honor the sacred relationship between humans and the plant kingdom.",
        focusArea: "Traditional Plant Wisdom",
        availableDate: "2025-09-25",
        availableTime: "3:00 PM - 4:30 PM GMT",
        contactEmail: user3.email,
        maxParticipants: 1
      }
    ]).returning();

    // Create connection requests
    console.log("Creating circle connections...");
    await db.insert(circleConnections).values([
      {
        circleId: circles[0].id,
        requesterId: user2.id,
        requesterName: user2.name,
        requesterEmail: user2.email,
        personalMessage: "I'm fascinated by tree communication and would love to learn from your approach. I work a lot with herbal energetics and feel this could deepen my practice."
      },
      {
        circleId: circles[1].id,
        requesterId: user3.id,
        requesterName: user3.name,
        requesterEmail: user3.email,
        personalMessage: "Your herbal wisdom sessions resonate deeply with traditional practices I learned from my elders. I'd love to explore this exchange together."
      }
    ]);

    // Create plant communication calendar slots
    console.log("Creating calendar slots...");
    await db.insert(plantCalendarSlots).values([
      {
        hostId: user1.id,
        hostName: user1.name,
        hostEmail: user1.email,
        date: "2025-09-10",
        timeSlot: "10:00 AM - 11:00 AM EST",
        topic: "Introduction to Tree Language",
        description: "A gentle introduction to communicating with trees through presence, intention, and heart-centered listening.",
        maxParticipants: 1,
        meetingLink: "https://meet.jit.si/earthsong-tree-session-001"
      },
      {
        hostId: user2.id,
        hostName: user2.name,
        hostEmail: user2.email,
        date: "2025-09-12",
        timeSlot: "6:00 PM - 7:00 PM PST", 
        topic: "Garden Plant Communication",
        description: "Learn to sense the needs and messages of your garden plants. Perfect for beginning plant communicators.",
        maxParticipants: 1,
        meetingLink: "https://meet.jit.si/earthsong-garden-session-002"
      },
      {
        hostId: user3.id,
        hostName: user3.name,
        hostEmail: user3.email,
        date: "2025-09-14",
        timeSlot: "2:00 PM - 3:00 PM GMT",
        topic: "Sacred Plant Relationships",
        description: "Exploring the spiritual dimensions of human-plant connections through traditional wisdom and modern practice.",
        maxParticipants: 1,
        meetingLink: "https://meet.jit.si/earthsong-sacred-session-003"
      }
    ]);

    console.log("✅ Database seeding completed successfully!");
    console.log(`Created ${greetings.length} plant greetings across the globe`);
    console.log(`Created ${circles.length} plant communication circles`);
    console.log("Seeded data includes diverse plant experiences from multiple continents");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run seeding
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedDatabase };