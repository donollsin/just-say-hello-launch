/**
 * Quick diagnostic: how many greetings are map-eligible?
 * Run: npx tsx server/scripts/check-map-data.ts
 */
import { prisma } from "../lib/prisma";

async function main() {
  const total = await prisma.plantGreeting.count();
  const shared = await prisma.plantGreeting.count({
    where: { isLocationShared: true },
  });
  const withCoords = await prisma.plantGreeting.count({
    where: {
      isLocationShared: true,
      latitude: { not: null },
      longitude: { not: null },
    },
  });
  const needsGeocode = await prisma.plantGreeting.count({
    where: {
      isLocationShared: true,
      locationName: { not: null },
      OR: [{ latitude: null }, { longitude: null }],
    },
  });

  console.log("Plant Greetings:");
  console.log(`  Total: ${total}`);
  console.log(`  Shared with community (isLocationShared): ${shared}`);
  console.log(`  Map-eligible (shared + has lat/lng): ${withCoords}`);
  console.log(`  Needs geocode (shared + locationName but no coords): ${needsGeocode}`);

  if (needsGeocode > 0) {
    console.log("\n→ Run: npm run db:backfill-geocode");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
