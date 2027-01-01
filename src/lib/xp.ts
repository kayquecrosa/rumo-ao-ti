/** XP earned on each screen of a mission. Shared by the player and the server. */
export const XP = { challengeFirstTry: 15, challengeRetry: 5, realWorld: 10, quizItem: 5, boss: 20, bossFirstTry: 5 };

/** The most XP a mission can give before the boss question. */
export function maxXpBeforeBoss(quizItems: number) {
  return XP.challengeFirstTry + XP.realWorld + XP.quizItem * quizItems;
}
