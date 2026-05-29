/**
 * Run prisma migrate deploy on start.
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
  console.error("[migrate] deploy failed — check DATABASE_URL and migration status");
  process.exit(1);
}

console.log("[migrate] deploy OK");
