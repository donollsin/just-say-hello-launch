import { PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient();

async function applyMigration() {
  console.log("Applying migration SQL...");
  
  try {
    // Create enums first
    console.log("Creating GroupKind enum...");
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "GroupKind" AS ENUM ('GENERAL', 'PLANT_ELDER', 'OAK', 'MUSHROOM', 'COFFEE');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    
    console.log("Creating GroupRole enum...");
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "GroupRole" AS ENUM ('OWNER', 'MODERATOR', 'MEMBER');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    
    // Drop old constraints one by one
    console.log("Dropping old constraints...");
    const dropConstraints = [
      'ALTER TABLE IF EXISTS "group_posts" DROP CONSTRAINT IF EXISTS "group_posts_group_id_fkey"',
      'ALTER TABLE IF EXISTS "group_posts" DROP CONSTRAINT IF EXISTS "group_posts_plant_greeting_id_fkey"',
      'ALTER TABLE IF EXISTS "group_posts" DROP CONSTRAINT IF EXISTS "group_posts_moderated_by_fkey"',
      'ALTER TABLE IF EXISTS "group_memberships" DROP CONSTRAINT IF EXISTS "group_memberships_group_id_fkey"',
      'ALTER TABLE IF EXISTS "group_memberships" DROP CONSTRAINT IF EXISTS "group_memberships_user_id_fkey"',
      'ALTER TABLE IF EXISTS "group_memberships" DROP CONSTRAINT IF EXISTS "group_memberships_invited_by_fkey"',
      'ALTER TABLE IF EXISTS "groups" DROP CONSTRAINT IF EXISTS "groups_created_by_fkey"'
    ];
    
    for (const sql of dropConstraints) {
      try {
        await prisma.$executeRawUnsafe(sql);
      } catch (error: any) {
        // Ignore errors for non-existent constraints
        console.log(`Skipped: ${sql}`);
      }
    }
    
    // Drop old tables one by one
    console.log("Dropping old tables...");
    const dropTables = [
      'DROP TABLE IF EXISTS "group_posts" CASCADE',
      'DROP TABLE IF EXISTS "group_memberships" CASCADE',
      'DROP TABLE IF EXISTS "groups" CASCADE'
    ];
    
    for (const sql of dropTables) {
      try {
        await prisma.$executeRawUnsafe(sql);
      } catch (error: any) {
        console.log(`Table might not exist: ${sql}`);
      }
    }
    
    // Create new groups table
    console.log("Creating new groups table...");
    await prisma.$executeRawUnsafe(`
      CREATE TABLE "groups" (
        "id" TEXT NOT NULL,
        "slug" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "kind" "GroupKind" NOT NULL DEFAULT 'GENERAL',
        "description" TEXT NOT NULL,
        "image_url" TEXT,
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "groups_pkey" PRIMARY KEY ("id")
      );
    `);
    
    // Create new group_members table
    console.log("Creating group_members table...");
    await prisma.$executeRawUnsafe(`
      CREATE TABLE "group_members" (
        "id" TEXT NOT NULL,
        "group_id" TEXT NOT NULL,
        "user_id" INTEGER NOT NULL,
        "role" "GroupRole" NOT NULL DEFAULT 'MEMBER',
        "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "group_members_pkey" PRIMARY KEY ("id")
      );
    `);
    
    // Create new group_posts table
    console.log("Creating group_posts table...");
    await prisma.$executeRawUnsafe(`
      CREATE TABLE "group_posts" (
        "id" TEXT NOT NULL,
        "group_id" TEXT NOT NULL,
        "author_id" INTEGER NOT NULL,
        "title" TEXT NOT NULL,
        "body" TEXT NOT NULL,
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "group_posts_pkey" PRIMARY KEY ("id")
      );
    `);
    
    // Create indexes one by one
    console.log("Creating indexes...");
    const indexes = [
      'CREATE UNIQUE INDEX IF NOT EXISTS "groups_slug_key" ON "groups"("slug")',
      'CREATE INDEX IF NOT EXISTS "idx_groups_slug" ON "groups"("slug")',
      'CREATE INDEX IF NOT EXISTS "idx_groups_kind" ON "groups"("kind")',
      'CREATE UNIQUE INDEX IF NOT EXISTS "unique_group_user_membership" ON "group_members"("group_id", "user_id")',
      'CREATE INDEX IF NOT EXISTS "idx_group_members_group_id" ON "group_members"("group_id")',
      'CREATE INDEX IF NOT EXISTS "idx_group_members_user_id" ON "group_members"("user_id")',
      'CREATE INDEX IF NOT EXISTS "idx_group_members_role" ON "group_members"("role")',
      'CREATE INDEX IF NOT EXISTS "idx_group_posts_group_id" ON "group_posts"("group_id")',
      'CREATE INDEX IF NOT EXISTS "idx_group_posts_author_id" ON "group_posts"("author_id")',
      'CREATE INDEX IF NOT EXISTS "idx_group_posts_created_at" ON "group_posts"("created_at")'
    ];
    
    for (const sql of indexes) {
      try {
        await prisma.$executeRawUnsafe(sql);
      } catch (error: any) {
        console.log(`Index might already exist: ${sql}`);
      }
    }
    
    // Add foreign keys one by one
    console.log("Adding foreign keys...");
    const foreignKeys = [
      'ALTER TABLE "group_members" ADD CONSTRAINT "group_members_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE',
      'ALTER TABLE "group_members" ADD CONSTRAINT "group_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE',
      'ALTER TABLE "group_posts" ADD CONSTRAINT "group_posts_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE',
      'ALTER TABLE "group_posts" ADD CONSTRAINT "group_posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE'
    ];
    
    for (const sql of foreignKeys) {
      try {
        await prisma.$executeRawUnsafe(sql);
      } catch (error: any) {
        if (error.meta?.message?.includes('already exists')) {
          console.log(`Constraint already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }
    
    console.log("✅ Migration applied successfully!");
  } catch (error: any) {
    console.error("❌ Error applying migration:", error);
    if (error.code === 'P2010') {
      console.error("SQL Error:", error.meta?.message);
    }
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

applyMigration();
