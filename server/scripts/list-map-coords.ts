/**
 * List coordinates of map-eligible greetings (to check for stacking).
 * Run: npx tsx server/scripts/list-map-coords.ts
 */
import { prisma } from "../lib/prisma";

async function main() {
  const items = await prisma.plantGreeting.findMany({
    where: {
      isLocationShared: true,
      latitude: { not: null },
      longitude: { not: null },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      locationName: true,
      latitude: true,
      longitude: true,
      plantName: true,
      createdAt: true,
    },
  });

  console.log(`Map-eligible greetings: ${items.length}\n`);
  items.forEach((g, i) => {
    const lat = g.latitude ? Number(g.latitude) : null;
    const lng = g.longitude ? Number(g.longitude) : null;
    console.log(`${i + 1}. id=${g.id} ${g.plantName || "Plant"} @ ${g.locationName}`);
    console.log(`   lat=${lat} lng=${lng}`);
  });

  const coords = new Set(items.map((g) => `${g.latitude},${g.longitude}`));
  if (coords.size < items.length) {
    console.log(`\n⚠️ ${items.length - coords.size} marker(s) stacked (same coordinates)`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
