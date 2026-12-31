/** Grading rules shared by the server and the browser. */
export const PASSING_SCORE = 70;
export const DAILY_GRADING_LIMIT = 10;
export const ANSWER_MIN = 40;
export const ANSWER_MAX = 2000;

export const CRITERIA = [
  { key: "terms", label: "Termos técnicos", max: 40 },
  { key: "concept", label: "Conceito correto", max: 40 },
  { key: "clarity", label: "Clareza", max: 20 },
] as const;

export type Grade = {
  terms: number;
  concept: number;
  clarity: number;
  total: number;
  passed: boolean;
  feedback: string;
  missing: string[];
};

export type GradeResult = { ok: true; grade: Grade } | { ok: false; error: string };
