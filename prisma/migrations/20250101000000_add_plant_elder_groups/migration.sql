-- CreateEnum
CREATE TYPE IF NOT EXISTS "GroupKind" AS ENUM ('GENERAL', 'PLANT_ELDER', 'OAK', 'MUSHROOM', 'COFFEE');

-- CreateEnum
CREATE TYPE IF NOT EXISTS "GroupRole" AS ENUM ('OWNER', 'MODERATOR', 'MEMBER');

-- Step 1: Migrate existing groups data (if any) before dropping tables
-- Create temporary table to store existing data
CREATE TABLE IF NOT EXISTS "groups_backup" AS 
SELECT * FROM "groups" WHERE 1=0;

-- Backup existing groups if they exist
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'groups') THEN
    INSERT INTO "groups_backup" 
    SELECT * FROM "groups";
  END IF;
END $$;

-- Drop old constraints and tables if they exist
ALTER TABLE IF EXISTS "group_posts" DROP CONSTRAINT IF EXISTS "group_posts_group_id_fkey";
ALTER TABLE IF EXISTS "group_posts" DROP CONSTRAINT IF EXISTS "group_posts_plant_greeting_id_fkey";
ALTER TABLE IF EXISTS "group_posts" DROP CONSTRAINT IF EXISTS "group_posts_moderated_by_fkey";
ALTER TABLE IF EXISTS "group_memberships" DROP CONSTRAINT IF EXISTS "group_memberships_group_id_fkey";
ALTER TABLE IF EXISTS "group_memberships" DROP CONSTRAINT IF EXISTS "group_memberships_user_id_fkey";
ALTER TABLE IF EXISTS "group_memberships" DROP CONSTRAINT IF EXISTS "group_memberships_invited_by_fkey";
ALTER TABLE IF EXISTS "groups" DROP CONSTRAINT IF EXISTS "groups_created_by_fkey";

-- Drop old tables
DROP TABLE IF EXISTS "group_posts" CASCADE;
DROP TABLE IF EXISTS "group_memberships" CASCADE;
DROP TABLE IF EXISTS "groups" CASCADE;

-- Create new groups table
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

-- Migrate existing groups data if backup exists
DO $$
DECLARE
  group_rec RECORD;
  new_id TEXT;
  new_slug TEXT;
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'groups_backup') THEN
    FOR group_rec IN SELECT * FROM "groups_backup" LOOP
      new_id := gen_random_uuid()::text;
      -- Generate slug from name or use id
      new_slug := COALESCE(
        LOWER(REGEXP_REPLACE(
          COALESCE(
            (SELECT column_name FROM information_schema.columns WHERE table_name = 'groups_backup' AND (column_name = 'name' OR column_name = 'groupName') LIMIT 1)::text,
            'group-' || (SELECT id FROM groups_backup WHERE id = group_rec.id LIMIT 1)::text
          ),
          '[^a-z0-9-]', '-', 'g'
        )) || '-' || new_id,
        'group-' || new_id
      );
      
      INSERT INTO "groups" ("id", "slug", "name", "kind", "description", "image_url", "created_at", "updated_at")
      VALUES (
        new_id,
        new_slug,
        COALESCE(group_rec."name", COALESCE((group_rec."groupName")::text, 'Unnamed Group')),
        'GENERAL'::"GroupKind",
        COALESCE(group_rec."description", ''),
        NULL,
        COALESCE(group_rec."created_at", CURRENT_TIMESTAMP),
        CURRENT_TIMESTAMP
      );
    END LOOP;
    
    -- Drop backup table
    DROP TABLE IF EXISTS "groups_backup";
  END IF;
END $$;

-- Create new group_members table
CREATE TABLE "group_members" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "role" "GroupRole" NOT NULL DEFAULT 'MEMBER',
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_members_pkey" PRIMARY KEY ("id")
);

-- Create new group_posts table
CREATE TABLE "group_posts" (
    "id" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "author_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_posts_pkey" PRIMARY KEY ("id")
);

-- Create indexes
CREATE UNIQUE INDEX "groups_slug_key" ON "groups"("slug");
CREATE INDEX "idx_groups_slug" ON "groups"("slug");
CREATE INDEX "idx_groups_kind" ON "groups"("kind");

CREATE UNIQUE INDEX "unique_group_user_membership" ON "group_members"("group_id", "user_id");
CREATE INDEX "idx_group_members_group_id" ON "group_members"("group_id");
CREATE INDEX "idx_group_members_user_id" ON "group_members"("user_id");
CREATE INDEX "idx_group_members_role" ON "group_members"("role");

CREATE INDEX "idx_group_posts_group_id" ON "group_posts"("group_id");
CREATE INDEX "idx_group_posts_author_id" ON "group_posts"("author_id");
CREATE INDEX "idx_group_posts_created_at" ON "group_posts"("created_at");

-- Add foreign keys
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "group_posts" ADD CONSTRAINT "group_posts_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "group_posts" ADD CONSTRAINT "group_posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;