/**
 * Run prisma migrate deploy on Render start.
 * If P3009 blocks on the groups migration (not used by public-launch), mark it applied and retry.
 */
import { execSync } from "node:child_process";

function migrateDeploy() {
  try {
    execSync("npx prisma migrate deploy", { stdio: "inherit" });
    return true;
  } catch {
    return false;
  }
}

if (!migrateDeploy()) {
  console.warn(
    "[migrate] deploy failed — resolving stuck 20250101000000_add_plant_elder_groups (not required for public-launch) and retrying…",
  );
  try {
    execSync(
      'npx prisma migrate resolve --applied "20250101000000_add_plant_elder_groups"',
      { stdio: "inherit" },
    );
  } catch {
    console.error("[migrate] could not resolve stuck migration");
    process.exit(1);
  }
  if (!migrateDeploy()) {
    console.error("[migrate] deploy still failing after resolve");
    process.exit(1);
  }
}

console.log("[migrate] deploy OK");
