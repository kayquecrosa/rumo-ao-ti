import "server-only";
import { getAllMissions, type Mission } from "@/lib/content";
import { dayOf } from "@/lib/dates";
import { db } from "@/lib/db";
import { getCompletedMissions } from "@/lib/progress";
import { pickCards, type CardState } from "./srs";

export type Question = {
  slug: string;
  definition: string;
  options: { slug: string; term: string }[];
};

const OPTIONS = 4;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function getCards(userId: string): Promise<Map<string, CardState>> {
  const rows = await db.flashcard.findMany({
    where: { userId },
    select: { missionSlug: true, box: true, dueDay: true, lastReviewedDay: true },
  });
  return new Map(rows.map(({ missionSlug, ...card }) => [missionSlug, card]));
}

/** Wrong options come from the same module first, because similar terms are the useful ones to tell apart. */
function buildQuestion(mission: Mission, all: Mission[]): Question {
  const others = shuffle(all.filter((other) => other.slug !== mission.slug));
  const rank = (other: Mission) =>
    other.trackSlug !== mission.trackSlug ? 2 : other.moduleSlug !== mission.moduleSlug ? 1 : 0;
  const wrong = others.sort((a, b) => rank(a) - rank(b)).slice(0, OPTIONS - 1);
  return {
    slug: mission.slug,
    definition: mission.term.definition,
    options: shuffle([mission, ...wrong]).map(({ slug, term }) => ({ slug, term: term.term })),
  };
}

/** The questions of today's review: terms from finished missions, due ones first. */
export async function buildReview(userId: string): Promise<Question[]> {
  const all = getAllMissions();
  const [completed, cards] = await Promise.all([getCompletedMissions(userId), getCards(userId)]);
  const learned = new Map(all.filter((mission) => completed.has(mission.slug)).map((mission) => [mission.slug, mission]));
  const picked = pickCards([...learned.keys()], cards, dayOf());
  return shuffle(picked).map((slug) => buildQuestion(learned.get(slug)!, all));
}
