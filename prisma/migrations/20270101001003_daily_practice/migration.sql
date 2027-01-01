-- CreateTable
CREATE TABLE "study_day" (
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "activeSeconds" INTEGER NOT NULL DEFAULT 0,
    "lastPingAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_day_pkey" PRIMARY KEY ("userId","day")
);

-- CreateTable
CREATE TABLE "flashcard" (
    "userId" TEXT NOT NULL,
    "missionSlug" TEXT NOT NULL,
    "box" INTEGER NOT NULL,
    "dueDay" TEXT NOT NULL,
    "lastReviewedDay" TEXT NOT NULL,

    CONSTRAINT "flashcard_pkey" PRIMARY KEY ("userId","missionSlug")
);

-- CreateTable
CREATE TABLE "flashcard_review" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "correct" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flashcard_review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_submission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectKey" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "problem" TEXT NOT NULL,
    "process" TEXT NOT NULL,
    "decisions" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "learnings" TEXT NOT NULL,
    "processScore" INTEGER NOT NULL,
    "decisionsScore" INTEGER NOT NULL,
    "clarityScore" INTEGER NOT NULL,
    "checklist" BOOLEAN[],
    "passed" BOOLEAN NOT NULL,
    "feedback" TEXT NOT NULL,
    "missing" TEXT[],
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certification_progress" (
    "userId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certification_progress_pkey" PRIMARY KEY ("userId","slug")
);

-- CreateTable
CREATE TABLE "push_device" (
    "endpoint" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "push_device_pkey" PRIMARY KEY ("endpoint")
);

-- CreateIndex
CREATE INDEX "flashcard_review_userId_day_idx" ON "flashcard_review"("userId", "day");

-- CreateIndex
CREATE INDEX "project_submission_userId_projectKey_createdAt_idx" ON "project_submission"("userId", "projectKey", "createdAt");

-- CreateIndex
CREATE INDEX "push_device_userId_idx" ON "push_device"("userId");

-- AddForeignKey
ALTER TABLE "study_day" ADD CONSTRAINT "study_day_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard" ADD CONSTRAINT "flashcard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_review" ADD CONSTRAINT "flashcard_review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_submission" ADD CONSTRAINT "project_submission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certification_progress" ADD CONSTRAINT "certification_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_device" ADD CONSTRAINT "push_device_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
