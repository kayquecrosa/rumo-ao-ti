import { z } from "zod";
import { DIAGRAM_IDS } from "./diagram-ids";

/**
 * The shape every content file must follow. If a file breaks a rule,
 * the build fails with a message that points to the file and the field.
 */

const noEmDash = (value: string) => !value.includes("\u2014");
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
  /** Other names, usually in Portuguese, so the glossary search finds the term. */
  aliases: z.array(text).optional(),
  /** One or two sentences in Portuguese. Shown when the term is tapped. */
  definition: text,
  /** Why it exists: the problem it solves. */
  why: text,
  /** When to use it: the moment in a project. */
  when: text,
  /** How to use it, step by step. */
  how: z.array(text).min(2),
  /** A real situation showing the term being used. */
  example: z.object({
    /** Short label for the situation, e.g. "App de banco". */
    context: text,
    story: text,
  }),
  /** Optional drawing for visual concepts. */
  diagram: z.enum(DIAGRAM_IDS).optional(),
  /** Where the concept comes from, to quote in an interview. */
  source: z.object({
    name: text,
    url: z.url().optional(),
  }),
});

export const exerciseSchema = z.object({
  /** In Portuguese. Only technical terms stay in English. */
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
  /** Key terms: each gets two screens, and they feed the glossary and the flashcards. */
  terms: z.array(termSchema).min(1).max(6),
  exercise: exerciseSchema,
});

export type TrackMeta = z.infer<typeof trackSchema>;
export type ModuleMeta = z.infer<typeof moduleSchema>;
export type LessonMeta = z.infer<typeof lessonSchema>;
export type Term = z.infer<typeof termSchema>;
