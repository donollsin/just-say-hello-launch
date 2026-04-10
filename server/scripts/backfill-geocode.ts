/**
 * Backfill lat/lng for greetings that have locationName but no coordinates.
 * Run: npx tsx server/scripts/backfill-geocode.ts
 */
import { prisma } from "../lib/prisma";
import { geocodePlace } from "../lib/geocode";

async function main() {
  const needsGeocode = await prisma.plantGreeting.findMany({
    where: {
      isLocationShared: true,
      locationName: { not: null },
      OR: [{ latitude: null }, { longitude: null }],
    },
  });

  console.log(`Found ${needsGeocode.length} greeting(s) needing geocode.`);

  for (const g of needsGeocode) {
    const name = g.locationName?.trim();
    if (!name) continue;

    // "Victoria BC" etc. can resolve to Australia—try Canadian form first
    const lower = name.toLowerCase();
    const looksCanadian = /\b(bc|on|ab|mb|sk|qc|ns|nb|pe|nl|yt|nt|nu)\b/.test(lower) || lower.includes("canada");
    let geo = looksCanadian && name.length < 40
      ? await geocodePlace(`${name}, Canada`)
      : null;
    if (!geo) geo = await geocodePlace(name);
    if (!geo && name.length < 20) {
      geo = await geocodePlace(`${name}, Canada`);
    }
    if (!geo) {
      console.log(`  Skipping id=${g.id}: could not geocode "${name}"`);
      continue;
    }

    await prisma.plantGreeting.update({
      where: { id: g.id },
      data: {
        latitude: String(geo.lat),
        longitude: String(geo.lon),
      },
    });
    console.log(`  Updated id=${g.id}: "${name}" -> ${geo.lat}, ${geo.lon}`);

    // Respect Nominatim rate limit (1 req/sec)
    await new Promise((r) => setTimeout(r, 1100));
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
