/** XP earned on each screen of a mission. Shared by the player and the server. */
export const XP = { challenge: 15, realWorld: 10, quizItem: 5, boss: 20, bossFirstTry: 5 };

/** The most XP a mission can give before the boss question. */
export function maxXpBeforeBoss(quizItems: number) {
  return XP.challenge + XP.realWorld + XP.quizItem * quizItems;
}
