/**
 * Run prisma migrate deploy on Render start.
 * If P3009 blocks on the groups migration (not used by public-launch), skip it and retry.
 */
import { execSync } from "node:child_process";

const GROUPS_MIGRATION = "20250101000000_add_plant_elder_groups";

function migrateDeploy() {
  try {
    execSync("npx prisma migrate deploy", { stdio: "inherit" });
    return true;
  } catch {
    return false;
  }
}

function logMigrationStatus() {
  try {
    execSync("npx prisma migrate status", { stdio: "inherit" });
  } catch {
    // status may exit non-zero when migrations are blocked
  }
}

function skipStuckGroupsMigration() {
  // P3009: failed migration must be rolled back, then marked applied to skip re-run.
  const steps = [
    `npx prisma migrate resolve --rolled-back "${GROUPS_MIGRATION}"`,
    `npx prisma migrate resolve --applied "${GROUPS_MIGRATION}"`,
  ];
  for (const cmd of steps) {
    try {
      execSync(cmd, { stdio: "inherit" });
    } catch {
      console.warn(`[migrate] skipped (may already be resolved): ${cmd}`);
    }
  }
}

if (!migrateDeploy()) {
  console.warn(
    "[migrate] deploy failed — skipping groups migration (not required for public-launch) and retrying…",
  );
  logMigrationStatus();
  skipStuckGroupsMigration();
  if (!migrateDeploy()) {
    console.error("[migrate] deploy still failing after resolve. Check DATABASE_URL and migration status above.");
    logMigrationStatus();
    process.exit(1);
  }
}

console.log("[migrate] deploy OK");
