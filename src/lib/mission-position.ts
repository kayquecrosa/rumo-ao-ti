import { z } from "zod";
import { ANSWER_MAX } from "@/lib/grading/rules";

/** Screens worth coming back to. Before the challenge is answered there is nothing to resume. */
export const RESUME_SCREENS = ["concept", "realWorld", "case", "quiz", "boss"] as const;

/** Where the learner stopped in a mission. Shared by the browser and the server. */
export const positionSchema = z.object({
  screen: z.enum(RESUME_SCREENS),
  quizIndex: z.number().int().min(0).max(20),
  xp: z.number().int().min(0).max(1000),
  answer: z.string().max(ANSWER_MAX),
});

export type MissionPosition = z.infer<typeof positionSchema>;
