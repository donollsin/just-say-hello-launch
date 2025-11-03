import { PrismaClient, GroupKind } from "../generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  try {
    // Create demo users
    console.log("Creating demo users...");
    const hashedPassword = await bcrypt.hash("password123", 12);
    
    const [user1, user2, user3] = await Promise.all([
      prisma.user.upsert({
        where: { email: "sarah@earthsong.com" },
        update: {},
        create: {
          name: "Sarah Chen",
          email: "sarah@earthsong.com",
          passwordHash: hashedPassword,
          bio: "Plant communication researcher and forest therapy guide. I believe every tree has a story to tell.",
          subscriptionStatus: "active",
          subscriptionPlan: "monthly"
        }
      }),
      prisma.user.upsert({
        where: { email: "marcus@plantwhisperer.com" },
        update: {},
        create: {
          name: "Marcus Green",
          email: "marcus@plantwhisperer.com",
          passwordHash: hashedPassword,
          bio: "Herbalist and plant consciousness explorer. Teaching people to hear the wisdom of green allies.",
          subscriptionStatus: "active",
          subscriptionPlan: "yearly"
        }
      }),
      prisma.user.upsert({
        where: { email: "luna@treespeaker.org" },
        update: {},
        create: {
          name: "Luna Rodriguez",
          email: "luna@treespeaker.org",
          passwordHash: hashedPassword,
          bio: "Indigenous wisdom keeper, sharing ancient plant communication practices with modern seekers.",
          subscriptionStatus: "active",
          subscriptionPlan: "monthly"
        }
      })
    ]);

    console.log(`✅ Created ${user1 ? 3 : 0} users`);

    // Create groups with different kinds
    console.log("Creating groups...");
    const [plantElderGroup, oakGroup, mushroomGroup, coffeeGroup, generalGroup] = await Promise.all([
      prisma.group.upsert({
        where: { slug: "plant-elder" },
        update: {},
        create: {
          slug: "plant-elder",
          name: "Plant Elder",
          kind: GroupKind.PLANT_ELDER,
          description: "A circle for elders and elder-in-spirit to share attunement, lineage, and transmission with plants. Slow time. Deep listening. Reciprocity.",
          imageUrl: "/images/groups/plant-elder.jpg"
        }
      }),
      prisma.group.upsert({
        where: { slug: "oak-brotherhood" },
        update: {},
        create: {
          slug: "oak-brotherhood",
          name: "Oak Brotherhood",
          kind: "OAK",
          description: "Dedicated to the mighty oak trees and their profound teachings. Share oak encounters, acorn wisdom, and forest communion experiences.",
          imageUrl: null
        }
      }),
      prisma.group.upsert({
        where: { slug: "mushroom-mycelium-network" },
        update: {},
        create: {
          slug: "mushroom-mycelium-network",
          name: "Mushroom Mycelium Network",
          kind: "MUSHROOM",
          description: "Explore the hidden world of fungi and their interconnected networks. Share mushroom encounters, foraging wisdom, and mycelial consciousness.",
          imageUrl: null
        }
      }),
      prisma.group.upsert({
        where: { slug: "coffee-community" },
        update: {},
        create: {
          slug: "coffee-community",
          name: "Coffee Plant Community",
          kind: "COFFEE",
          description: "Celebrating the sacred coffee plant and its journey from bean to cup. Share stories, rituals, and gratitude for this beloved plant ally.",
          imageUrl: null
        }
      }),
      prisma.group.upsert({
        where: { slug: "general-plant-lovers" },
        update: {},
        create: {
          slug: "general-plant-lovers",
          name: "Plant Lovers Community",
          kind: "GENERAL",
          description: "A welcoming space for all plant enthusiasts to share their daily plant greetings, reflections, and experiences.",
          imageUrl: null
        }
      })
    ]);

    console.log(`✅ Created groups`);

    // Add users as members to groups
    console.log("Creating group memberships...");
    
    // Sarah is OWNER of Plant Elder
    await prisma.groupMember.upsert({
      where: {
        groupId_userId: {
          groupId: plantElderGroup.id,
          userId: user1.id
        }
      },
      update: {},
      create: {
        groupId: plantElderGroup.id,
        userId: user1.id,
        role: "OWNER"
      }
    });

    // Marcus is OWNER of Oak Brotherhood
    await prisma.groupMember.upsert({
      where: {
        groupId_userId: {
          groupId: oakGroup.id,
          userId: user2.id
        }
      },
      update: {},
      create: {
        groupId: oakGroup.id,
        userId: user2.id,
        role: "OWNER"
      }
    });

    // Luna is OWNER of Mushroom Mycelium Network
    await prisma.groupMember.upsert({
      where: {
        groupId_userId: {
          groupId: mushroomGroup.id,
          userId: user3.id
        }
      },
      update: {},
      create: {
        groupId: mushroomGroup.id,
        userId: user3.id,
        role: "OWNER"
      }
    });

    // Cross-memberships
    await prisma.groupMember.upsert({
      where: {
        groupId_userId: {
          groupId: plantElderGroup.id,
          userId: user2.id
        }
      },
      update: {},
      create: {
        groupId: plantElderGroup.id,
        userId: user2.id,
        role: "MEMBER"
      }
    });

    await prisma.groupMember.upsert({
      where: {
        groupId_userId: {
          groupId: oakGroup.id,
          userId: user1.id
        }
      },
      update: {},
      create: {
        groupId: oakGroup.id,
        userId: user1.id,
        role: "MEMBER"
      }
    });

    // Create some group posts
    console.log("Creating group posts...");
    await Promise.all([
      prisma.groupPost.create({
        data: {
          groupId: plantElderGroup.id,
          authorId: user1.id,
          title: "The Wisdom of Ancient Trees",
          body: "I've been spending time with a 300-year-old redwood tree, and it's teaching me about patience, longevity, and the slow accumulation of wisdom. The tree communicates not through words, but through presence - a deep, grounding energy that roots me in the present moment. What ancient trees have you connected with?"
        }
      }),
      prisma.groupPost.create({
        data: {
          groupId: oakGroup.id,
          authorId: user2.id,
          title: "Acorn Medicine",
          body: "Collected acorns from a majestic oak today. The tree shared stories of generations - of acorns becoming saplings, saplings becoming giants. There's powerful medicine in these small seeds that hold the blueprint for centuries of growth."
        }
      }),
      prisma.groupPost.create({
        data: {
          groupId: mushroomGroup.id,
          authorId: user3.id,
          title: "Mycelial Networks",
          body: "Walked through the forest and felt the mycelial network beneath my feet - an underground internet of fungal connections linking trees, sharing nutrients, and maintaining the health of the whole ecosystem. We can learn so much from these interconnected networks."
        }
      })
    ]);

    console.log(`✅ Created group posts`);

    console.log("✅ Database seeding completed successfully!");
    console.log("🌿 Seeded Plant Elder group.");
    console.log("Seeded groups:");
    console.log(`  - ${plantElderGroup.name} (${plantElderGroup.kind})`);
    console.log(`  - ${oakGroup.name} (${oakGroup.kind})`);
    console.log(`  - ${mushroomGroup.name} (${mushroomGroup.kind})`);

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
