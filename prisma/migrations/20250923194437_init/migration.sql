-- CreateTable
CREATE TABLE "public"."users" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "bio" TEXT,
    "stripe_customer_id" TEXT,
    "stripe_subscription_id" TEXT,
    "subscription_status" VARCHAR(50) NOT NULL DEFAULT 'inactive',
    "subscription_plan" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."plant_greetings" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "day" INTEGER NOT NULL,
    "plant_number" INTEGER NOT NULL,
    "plant_name" TEXT,
    "photo_path" TEXT,
    "reflection" TEXT,
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "location_name" TEXT,
    "is_location_shared" BOOLEAN NOT NULL DEFAULT false,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plant_greetings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."comments" (
    "id" SERIAL NOT NULL,
    "greeting_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."earthsong_circles" (
    "id" SERIAL NOT NULL,
    "host_id" INTEGER NOT NULL,
    "host_name" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "focus_area" VARCHAR(100) NOT NULL,
    "available_date" DATE NOT NULL,
    "available_time" VARCHAR(50) NOT NULL,
    "meeting_type" VARCHAR(20) NOT NULL DEFAULT 'video_call',
    "contact_email" VARCHAR(255) NOT NULL,
    "max_participants" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "earthsong_circles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."circle_connections" (
    "id" SERIAL NOT NULL,
    "circle_id" INTEGER NOT NULL,
    "requester_id" INTEGER NOT NULL,
    "requester_name" TEXT NOT NULL,
    "requester_email" VARCHAR(255) NOT NULL,
    "personal_message" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "circle_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."challenge_progress" (
    "id" SERIAL NOT NULL,
    "current_day" INTEGER NOT NULL DEFAULT 1,
    "plants_greeted" INTEGER NOT NULL DEFAULT 0,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "reminders_enabled" BOOLEAN NOT NULL DEFAULT true,
    "sounds_enabled" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "challenge_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."sessions" (
    "sid" TEXT NOT NULL,
    "sess" JSONB NOT NULL,
    "expire" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("sid")
);

-- CreateTable
CREATE TABLE "public"."plant_calendar_slots" (
    "id" SERIAL NOT NULL,
    "host_id" INTEGER NOT NULL,
    "host_name" VARCHAR(255) NOT NULL,
    "host_email" VARCHAR(255) NOT NULL,
    "date" VARCHAR(20) NOT NULL,
    "time_slot" VARCHAR(50) NOT NULL,
    "topic" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "max_participants" INTEGER NOT NULL DEFAULT 1,
    "current_participants" INTEGER NOT NULL DEFAULT 0,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "meeting_link" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plant_calendar_slots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."plant_meeting_confirmations" (
    "id" SERIAL NOT NULL,
    "slot_id" INTEGER NOT NULL,
    "participant_id" INTEGER NOT NULL,
    "participant_name" VARCHAR(255) NOT NULL,
    "participant_email" VARCHAR(255) NOT NULL,
    "personal_message" TEXT,
    "status" VARCHAR(50) NOT NULL DEFAULT 'confirmed',
    "confirmed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plant_meeting_confirmations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."groups" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "group_type" VARCHAR(50) NOT NULL DEFAULT 'community',
    "privacy_level" VARCHAR(20) NOT NULL DEFAULT 'private',
    "invite_code" VARCHAR(10),
    "created_by" INTEGER NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "groups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."group_memberships" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'member',
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invited_by" INTEGER,

    CONSTRAINT "group_memberships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."group_posts" (
    "id" SERIAL NOT NULL,
    "plant_greeting_id" INTEGER NOT NULL,
    "group_id" INTEGER NOT NULL,
    "approval_status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "shared_globally" BOOLEAN NOT NULL DEFAULT false,
    "moderated_by" INTEGER,
    "moderated_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "group_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."courses" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "instructor_id" INTEGER NOT NULL,
    "instructor_name" VARCHAR(255) NOT NULL,
    "total_weeks" INTEGER NOT NULL DEFAULT 12,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."lessons" (
    "id" SERIAL NOT NULL,
    "course_id" INTEGER NOT NULL,
    "week_number" INTEGER NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "content" TEXT NOT NULL,
    "video_url" VARCHAR(500),
    "resources" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."course_enrollments" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "course_id" INTEGER NOT NULL,
    "enrolled_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "current_week" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "course_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."lesson_discussions" (
    "id" SERIAL NOT NULL,
    "lesson_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "user_name" VARCHAR(255) NOT NULL,
    "content" TEXT NOT NULL,
    "parentId" INTEGER,
    "is_instructor_post" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lesson_discussions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."student_progress" (
    "id" SERIAL NOT NULL,
    "enrollment_id" INTEGER NOT NULL,
    "lesson_id" INTEGER NOT NULL,
    "week_number" INTEGER NOT NULL,
    "unlocked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "viewed_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "notes" TEXT,

    CONSTRAINT "student_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."podcast_guests" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255),
    "website" VARCHAR(500),
    "bio" TEXT,
    "expertise" TEXT,
    "social_links" TEXT,
    "contact_source" VARCHAR(100),
    "status" VARCHAR(50) NOT NULL DEFAULT 'prospect',
    "priority" VARCHAR(20) NOT NULL DEFAULT 'medium',
    "notes" TEXT,
    "partnership_potential" VARCHAR(50) NOT NULL DEFAULT 'unknown',
    "custom_app_idea" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "podcast_guests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."outreach_campaigns" (
    "id" SERIAL NOT NULL,
    "guest_id" INTEGER NOT NULL,
    "campaign_type" VARCHAR(50) NOT NULL,
    "subject" VARCHAR(255) NOT NULL,
    "email_template" TEXT NOT NULL,
    "personalized_message" TEXT,
    "sent_at" TIMESTAMP(3),
    "opened_at" TIMESTAMP(3),
    "responded_at" TIMESTAMP(3),
    "response" TEXT,
    "response_type" VARCHAR(50),
    "follow_up_scheduled" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outreach_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."podcast_episodes" (
    "id" SERIAL NOT NULL,
    "guest_id" INTEGER,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "scheduled_date" TIMESTAMP(3),
    "recorded_date" TIMESTAMP(3),
    "publish_date" TIMESTAMP(3),
    "duration" INTEGER,
    "recording_url" VARCHAR(500),
    "publish_url" VARCHAR(500),
    "show_notes" TEXT,
    "key_takeaways" TEXT,
    "follow_up_actions" TEXT,
    "status" VARCHAR(50) NOT NULL DEFAULT 'planned',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "podcast_episodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."email_campaigns" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "subject" VARCHAR(255) NOT NULL,
    "html_content" TEXT NOT NULL,
    "segment_type" VARCHAR(50) NOT NULL,
    "segment_filters" JSONB,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "scheduled_at" TIMESTAMP(3),
    "sent_at" TIMESTAMP(3),
    "recipient_count" INTEGER NOT NULL DEFAULT 0,
    "delivered_count" INTEGER NOT NULL DEFAULT 0,
    "opened_count" INTEGER NOT NULL DEFAULT 0,
    "clicked_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."email_campaign_recipients" (
    "id" SERIAL NOT NULL,
    "campaign_id" INTEGER NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "user_id" INTEGER,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "provider_message_id" VARCHAR(255),
    "sent_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "opened_at" TIMESTAMP(3),
    "clicked_at" TIMESTAMP(3),
    "error_message" TEXT,

    CONSTRAINT "email_campaign_recipients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."contacts" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255),
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" VARCHAR(50) NOT NULL DEFAULT 'subscribed',
    "source" VARCHAR(50) NOT NULL DEFAULT 'import',
    "notes" TEXT,
    "unsubscribed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."contact_import_batches" (
    "id" SERIAL NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "source" VARCHAR(50) NOT NULL DEFAULT 'csv',
    "added_count" INTEGER NOT NULL DEFAULT 0,
    "updated_count" INTEGER NOT NULL DEFAULT 0,
    "skipped_count" INTEGER NOT NULL DEFAULT 0,
    "invalid_count" INTEGER NOT NULL DEFAULT 0,
    "total_processed" INTEGER NOT NULL DEFAULT 0,
    "created_by" INTEGER,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_import_batches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");

-- CreateIndex
CREATE INDEX "idx_users_email" ON "public"."users"("email");

-- CreateIndex
CREATE INDEX "idx_users_stripe_customer_id" ON "public"."users"("stripe_customer_id");

-- CreateIndex
CREATE INDEX "idx_users_subscription_status" ON "public"."users"("subscription_status");

-- CreateIndex
CREATE INDEX "idx_users_created_at" ON "public"."users"("created_at");

-- CreateIndex
CREATE INDEX "idx_plant_greetings_user_id" ON "public"."plant_greetings"("user_id");

-- CreateIndex
CREATE INDEX "idx_plant_greetings_created_at" ON "public"."plant_greetings"("created_at");

-- CreateIndex
CREATE INDEX "idx_plant_greetings_is_public" ON "public"."plant_greetings"("is_public");

-- CreateIndex
CREATE INDEX "idx_plant_greetings_location" ON "public"."plant_greetings"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "idx_plant_greetings_user_day" ON "public"."plant_greetings"("user_id", "day");

-- CreateIndex
CREATE INDEX "idx_comments_greeting_id" ON "public"."comments"("greeting_id");

-- CreateIndex
CREATE INDEX "idx_comments_user_id" ON "public"."comments"("user_id");

-- CreateIndex
CREATE INDEX "idx_comments_created_at" ON "public"."comments"("created_at");

-- CreateIndex
CREATE INDEX "IDX_session_expire" ON "public"."sessions"("expire");

-- CreateIndex
CREATE INDEX "idx_calendar_slots_host_id" ON "public"."plant_calendar_slots"("host_id");

-- CreateIndex
CREATE INDEX "idx_calendar_slots_date" ON "public"."plant_calendar_slots"("date");

-- CreateIndex
CREATE INDEX "idx_calendar_slots_available" ON "public"."plant_calendar_slots"("is_available");

-- CreateIndex
CREATE INDEX "idx_calendar_slots_date_available" ON "public"."plant_calendar_slots"("date", "is_available");

-- CreateIndex
CREATE INDEX "idx_meeting_confirmations_slot_id" ON "public"."plant_meeting_confirmations"("slot_id");

-- CreateIndex
CREATE INDEX "idx_meeting_confirmations_participant_id" ON "public"."plant_meeting_confirmations"("participant_id");

-- CreateIndex
CREATE INDEX "idx_meeting_confirmations_status" ON "public"."plant_meeting_confirmations"("status");

-- CreateIndex
CREATE UNIQUE INDEX "groups_invite_code_key" ON "public"."groups"("invite_code");

-- CreateIndex
CREATE INDEX "idx_groups_created_by" ON "public"."groups"("created_by");

-- CreateIndex
CREATE INDEX "idx_groups_invite_code" ON "public"."groups"("invite_code");

-- CreateIndex
CREATE INDEX "idx_groups_group_type" ON "public"."groups"("group_type");

-- CreateIndex
CREATE INDEX "idx_groups_privacy_level" ON "public"."groups"("privacy_level");

-- CreateIndex
CREATE INDEX "idx_groups_is_active" ON "public"."groups"("is_active");

-- CreateIndex
CREATE INDEX "idx_group_memberships_group_id" ON "public"."group_memberships"("group_id");

-- CreateIndex
CREATE INDEX "idx_group_memberships_user_id" ON "public"."group_memberships"("user_id");

-- CreateIndex
CREATE INDEX "idx_group_memberships_role" ON "public"."group_memberships"("role");

-- CreateIndex
CREATE INDEX "idx_group_memberships_status" ON "public"."group_memberships"("status");

-- CreateIndex
CREATE UNIQUE INDEX "unique_group_user_membership" ON "public"."group_memberships"("group_id", "user_id");

-- CreateIndex
CREATE INDEX "idx_group_posts_plant_greeting_id" ON "public"."group_posts"("plant_greeting_id");

-- CreateIndex
CREATE INDEX "idx_group_posts_group_id" ON "public"."group_posts"("group_id");

-- CreateIndex
CREATE INDEX "idx_group_posts_approval_status" ON "public"."group_posts"("approval_status");

-- CreateIndex
CREATE INDEX "idx_group_posts_shared_globally" ON "public"."group_posts"("shared_globally");

-- CreateIndex
CREATE INDEX "idx_group_posts_moderated_by" ON "public"."group_posts"("moderated_by");

-- CreateIndex
CREATE UNIQUE INDEX "unique_greeting_group_post" ON "public"."group_posts"("plant_greeting_id", "group_id");

-- CreateIndex
CREATE INDEX "idx_podcast_guests_status" ON "public"."podcast_guests"("status");

-- CreateIndex
CREATE INDEX "idx_podcast_guests_priority" ON "public"."podcast_guests"("priority");

-- CreateIndex
CREATE INDEX "idx_podcast_guests_partnership_potential" ON "public"."podcast_guests"("partnership_potential");

-- CreateIndex
CREATE INDEX "idx_podcast_guests_created_at" ON "public"."podcast_guests"("created_at");

-- CreateIndex
CREATE INDEX "idx_outreach_campaigns_guest_id" ON "public"."outreach_campaigns"("guest_id");

-- CreateIndex
CREATE INDEX "idx_outreach_campaigns_sent_at" ON "public"."outreach_campaigns"("sent_at");

-- CreateIndex
CREATE INDEX "idx_outreach_campaigns_response_type" ON "public"."outreach_campaigns"("response_type");

-- CreateIndex
CREATE INDEX "idx_outreach_campaigns_follow_up" ON "public"."outreach_campaigns"("follow_up_scheduled");

-- CreateIndex
CREATE INDEX "idx_podcast_episodes_guest_id" ON "public"."podcast_episodes"("guest_id");

-- CreateIndex
CREATE INDEX "idx_podcast_episodes_status" ON "public"."podcast_episodes"("status");

-- CreateIndex
CREATE INDEX "idx_podcast_episodes_scheduled_date" ON "public"."podcast_episodes"("scheduled_date");

-- CreateIndex
CREATE INDEX "idx_podcast_episodes_publish_date" ON "public"."podcast_episodes"("publish_date");

-- CreateIndex
CREATE INDEX "idx_email_campaigns_status" ON "public"."email_campaigns"("status");

-- CreateIndex
CREATE INDEX "idx_email_campaigns_segment_type" ON "public"."email_campaigns"("segment_type");

-- CreateIndex
CREATE INDEX "idx_email_campaigns_created_at" ON "public"."email_campaigns"("created_at");

-- CreateIndex
CREATE INDEX "idx_email_campaign_recipients_campaign_id" ON "public"."email_campaign_recipients"("campaign_id");

-- CreateIndex
CREATE INDEX "idx_email_campaign_recipients_email" ON "public"."email_campaign_recipients"("email");

-- CreateIndex
CREATE INDEX "idx_email_campaign_recipients_user_id" ON "public"."email_campaign_recipients"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_email_key" ON "public"."contacts"("email");

-- CreateIndex
CREATE INDEX "idx_contacts_email" ON "public"."contacts"("email");

-- CreateIndex
CREATE INDEX "idx_contacts_status" ON "public"."contacts"("status");

-- CreateIndex
CREATE INDEX "idx_contacts_source" ON "public"."contacts"("source");

-- CreateIndex
CREATE INDEX "idx_contacts_created_at" ON "public"."contacts"("created_at");

-- CreateIndex
CREATE INDEX "idx_contact_import_batches_created_by" ON "public"."contact_import_batches"("created_by");

-- CreateIndex
CREATE INDEX "idx_contact_import_batches_source" ON "public"."contact_import_batches"("source");

-- CreateIndex
CREATE INDEX "idx_contact_import_batches_created_at" ON "public"."contact_import_batches"("created_at");

-- AddForeignKey
ALTER TABLE "public"."plant_greetings" ADD CONSTRAINT "plant_greetings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."comments" ADD CONSTRAINT "comments_greeting_id_fkey" FOREIGN KEY ("greeting_id") REFERENCES "public"."plant_greetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."comments" ADD CONSTRAINT "comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."earthsong_circles" ADD CONSTRAINT "earthsong_circles_host_id_fkey" FOREIGN KEY ("host_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."circle_connections" ADD CONSTRAINT "circle_connections_circle_id_fkey" FOREIGN KEY ("circle_id") REFERENCES "public"."earthsong_circles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."circle_connections" ADD CONSTRAINT "circle_connections_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."plant_calendar_slots" ADD CONSTRAINT "plant_calendar_slots_host_id_fkey" FOREIGN KEY ("host_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."plant_meeting_confirmations" ADD CONSTRAINT "plant_meeting_confirmations_slot_id_fkey" FOREIGN KEY ("slot_id") REFERENCES "public"."plant_calendar_slots"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."plant_meeting_confirmations" ADD CONSTRAINT "plant_meeting_confirmations_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."groups" ADD CONSTRAINT "groups_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."group_memberships" ADD CONSTRAINT "group_memberships_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."group_memberships" ADD CONSTRAINT "group_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."group_memberships" ADD CONSTRAINT "group_memberships_invited_by_fkey" FOREIGN KEY ("invited_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."group_posts" ADD CONSTRAINT "group_posts_plant_greeting_id_fkey" FOREIGN KEY ("plant_greeting_id") REFERENCES "public"."plant_greetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."group_posts" ADD CONSTRAINT "group_posts_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."group_posts" ADD CONSTRAINT "group_posts_moderated_by_fkey" FOREIGN KEY ("moderated_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lessons" ADD CONSTRAINT "lessons_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."course_enrollments" ADD CONSTRAINT "course_enrollments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."course_enrollments" ADD CONSTRAINT "course_enrollments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lesson_discussions" ADD CONSTRAINT "lesson_discussions_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lesson_discussions" ADD CONSTRAINT "lesson_discussions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."student_progress" ADD CONSTRAINT "student_progress_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "public"."course_enrollments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."student_progress" ADD CONSTRAINT "student_progress_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."outreach_campaigns" ADD CONSTRAINT "outreach_campaigns_guest_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "public"."podcast_guests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."podcast_episodes" ADD CONSTRAINT "podcast_episodes_guest_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "public"."podcast_guests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."email_campaign_recipients" ADD CONSTRAINT "email_campaign_recipients_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "public"."email_campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."email_campaign_recipients" ADD CONSTRAINT "email_campaign_recipients_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."contact_import_batches" ADD CONSTRAINT "contact_import_batches_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
