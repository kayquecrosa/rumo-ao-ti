import { z } from "zod";

/**
 * The shape every content file must follow. If a file breaks a rule,
 * the build fails with a message that points to the file and the field.
 */

const noEmDash = (value: string) => !value.includes("—");
const text = z
  .string()
  .trim()
  .min(1)
  .refine(noEmDash, { message: "Do not use em dashes (U+2014)." });

export const trackSchema = z.object({
  title: text,
  description: text,
  order: z.number().int().positive(),
});

export const moduleSchema = z.object({
  title: text,
  description: text,
});

export const termSchema = z.object({
  /** The term as used in interviews, in English. */
  term: text,
  /** Short explanation in Portuguese. */
  definition: text,
});

export const exerciseSchema = z.object({
  question: text,
  /** Terms a good answer must use. */
  mustMention: z.array(text).min(1),
  /** What a correct answer explains. Used by the AI grader (stage 5). */
  rubric: text,
});

export const lessonSchema = z.object({
  title: text,
  /** What the learner can do after the lesson. */
  objective: text,
  /** Estimated reading time in minutes. */
  minutes: z.number().int().min(1).max(60),
  /** Key terms: they feed the glossary and the flashcards. */
  terms: z.array(termSchema).min(1),
  exercise: exerciseSchema,
});

export type TrackMeta = z.infer<typeof trackSchema>;
export type ModuleMeta = z.infer<typeof moduleSchema>;
export type LessonMeta = z.infer<typeof lessonSchema>;
export type Term = z.infer<typeof termSchema>;
