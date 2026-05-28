-- Align plant_greetings with Prisma/Drizzle schema (snake_case columns).
ALTER TABLE "plant_greetings" ADD COLUMN IF NOT EXISTS "creator_display_name" TEXT;

-- Dev DBs created via `prisma db push` may have camelCase columns; rename to snake_case.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'plantNumber'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "plantNumber" TO "plant_number";
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'plantName'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "plantName" TO "plant_name";
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'photoPath'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "photoPath" TO "photo_path";
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'locationName'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "locationName" TO "location_name";
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'isLocationShared'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "isLocationShared" TO "is_location_shared";
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'isPublic'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "isPublic" TO "is_public";
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'userId'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "userId" TO "user_id";
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'plant_greetings' AND column_name = 'createdAt'
  ) THEN
    ALTER TABLE "plant_greetings" RENAME COLUMN "createdAt" TO "created_at";
  END IF;
END $$;
