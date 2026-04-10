/**
 * Clear all plant greetings from the database.
 * Run: npx tsx server/scripts/clear-greetings.ts
 * Use when you want to start fresh and test with new posts.
 */
import { prisma } from "../lib/prisma";

async function main() {
  const result = await prisma.plantGreeting.deleteMany({});
  console.log(`Cleared ${result.count} plant greeting(s) from the database.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
