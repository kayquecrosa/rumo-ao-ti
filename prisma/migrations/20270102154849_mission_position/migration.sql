-- CreateTable
CREATE TABLE "mission_position" (
    "userId" TEXT NOT NULL,
    "missionSlug" TEXT NOT NULL,
    "screen" TEXT NOT NULL,
    "quizIndex" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL,
    "answer" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mission_position_pkey" PRIMARY KEY ("userId","missionSlug")
);

-- AddForeignKey
ALTER TABLE "mission_position" ADD CONSTRAINT "mission_position_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
