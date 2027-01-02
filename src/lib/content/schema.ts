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

/** The project that closes a module: a real problem, delivered as a link and a short case study. */
export const projectSchema = z.object({
  title: text.max(60),
  pitch: text.max(160),
  /** A bigger project for the main portfolio. Only a few modules have one. */
  capstone: z.boolean().default(false),
  deliverable: text.max(160),
  checklist: z.array(text.max(110)).min(3).max(5),
  /** How the grader decides. Never shown before the answer. */
  rubric: text,
});

/** A simple drawing described as data, so a new mission needs no new code. */
const side = z.object({ title: text.max(32), items: z.array(text.max(44)).min(1).max(3) });
export const visualSchema = z.discriminatedUnion("type", [
  /** Steps in a sequence. */
  z.object({ type: z.literal("flow"), steps: z.array(text.max(36)).min(2).max(5) }),
  /** Parts of a whole, in no special order. */
  z.object({ type: z.literal("parts"), steps: z.array(text.max(36)).min(2).max(5) }),
  /** Two ideas side by side. */
  z.object({ type: z.literal("compare"), left: side, right: side }),
]);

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
  /** Or a simple drawing made from data. */
  visual: visualSchema.optional(),
  /** Where the concept comes from, to quote in an interview. */
  source: z.object({
    name: text,
    url: z.url().optional(),
  }),
});


/** Text with a maximum size: missions must stay short and visual. */
const short = (max: number) =>
  text.refine((value) => value.length <= max, { message: `Keep it under ${max} characters.` });

const source = z.object({ name: text, url: z.url().optional() });

/** One element of the fake phone screen used in "tap" challenges. */
const mockElement = z.object({
  kind: z.enum(["title", "text", "field", "error", "button", "button-muted", "link", "image", "card", "toggle"]),
  label: short(80),
  /** The element the learner should tap. Exactly one per screen. */
  correct: z.boolean().optional(),
});

const exactlyOneCorrect = (items: Array<{ correct?: boolean }>) =>
  items.filter((item) => item.correct).length === 1;

/** The app removes "Isso!" when it shows this text after a mistake. */
const successText = short(170).startsWith("Isso! ");

/** The first screen after the intro: one try, before reading anything. */
export const challengeSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("tap"),
    prompt: short(140),
    screen: z.array(mockElement).min(3).max(8).refine(exactlyOneCorrect, "Mark exactly one element as correct."),
    success: successText,
  }),
  z.object({
    type: z.literal("choice"),
    prompt: short(170),
    options: z
      .array(z.object({ label: short(110), correct: z.boolean().optional(), feedback: short(170) }))
      .min(2)
      .max(4)
      .refine(exactlyOneCorrect, "Mark exactly one option as correct.")
      .refine((options) => options.every((option) => !option.correct || option.feedback.startsWith("Isso! ")), 'The correct feedback must start with "Isso! ".'),
  }),
  z.object({
    type: z.literal("order"),
    prompt: short(140),
    /** Written in the correct order. The app shuffles them. */
    items: z.array(short(44)).min(3).max(6),
    success: successText,
  }),
]);

/** A small task in a real app on the learner's phone. */
const realWorldSchema = z.object({
  prompt: short(170),
  detail: short(170).optional(),
  input: z.discriminatedUnion("type", [
    z.object({
      type: z.literal("counter"),
      unit: short(50),
      /** Feedback by range: the first range whose max is >= the count is used. */
      ranges: z.array(z.object({ max: z.number().int().positive(), feedback: short(170) })).min(2),
    }),
    z.object({
      type: z.literal("choice"),
      options: z.array(z.object({ label: short(90), feedback: short(170) })).min(2).max(4),
    }),
    z.object({ type: z.literal("done"), button: short(40), feedback: short(170) }),
  ]),
});

export const missionSchema = z.object({
  /** The hook on the first screen, as a question or a provocation. */
  title: short(90),
  minutes: z.number().int().min(3).max(10),
  /** The key term, with all the depth (shown in "Estudar a fundo" and in the glossary). */
  term: termSchema,
  challenge: challengeSchema,
  concept: z.object({ text: short(220), highlight: short(220).optional() }),
  realWorld: realWorldSchema,
  case: z.object({
    headline: short(28),
    title: short(70),
    story: short(380),
    source,
  }),
  quiz: z.object({
    question: short(70),
    items: z
      .array(z.object({ statement: short(140), answer: z.enum(["sim", "nao"]), why: short(150) }))
      .min(3)
      .max(4),
  }),
  boss: z.object({
    /** In Portuguese. Only technical terms stay in English. */
    question: short(170),
    /** Terms a good answer must use. */
    mustMention: z.array(text).min(1),
    /** What a correct answer explains. Used by the AI grader (stage 5). */
    rubric: text,
    modelAnswer: short(520),
  }),
});

export type TrackMeta = z.infer<typeof trackSchema>;
export type ModuleMeta = z.infer<typeof moduleSchema>;
export type ProjectMeta = z.infer<typeof projectSchema>;
export type MissionMeta = z.infer<typeof missionSchema>;
export type Challenge = z.infer<typeof challengeSchema>;
export type Visual = z.infer<typeof visualSchema>;
export type Term = z.infer<typeof termSchema>;
