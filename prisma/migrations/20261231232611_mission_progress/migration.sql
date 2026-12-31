-- CreateTable
CREATE TABLE "mission_attempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "missionSlug" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "termsScore" INTEGER NOT NULL,
    "conceptScore" INTEGER NOT NULL,
    "clarityScore" INTEGER NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "feedback" TEXT NOT NULL,
    "missing" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mission_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mission_completion" (
    "userId" TEXT NOT NULL,
    "missionSlug" TEXT NOT NULL,
    "xp" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mission_completion_pkey" PRIMARY KEY ("userId","missionSlug")
);

-- CreateIndex
CREATE INDEX "mission_attempt_userId_createdAt_idx" ON "mission_attempt"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "mission_attempt" ADD CONSTRAINT "mission_attempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mission_completion" ADD CONSTRAINT "mission_completion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
