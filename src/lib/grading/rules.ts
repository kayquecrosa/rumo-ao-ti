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

/** A project case study uses the same 100 points, split for a portfolio. */
export const PROJECT_CRITERIA = [
  { key: "process", label: "Problema e processo", max: 40 },
  { key: "decisions", label: "Decisões e termos", max: 40 },
  { key: "clarity", label: "Clareza para recrutador", max: 20 },
] as const;

export const CASE_FIELDS = [
  { key: "problem", label: "Problema", hint: "O que estava ruim, e para quem?" },
  { key: "process", label: "Processo", hint: "O que você fez, passo a passo? Inclua pesquisa ou testes." },
  { key: "decisions", label: "Decisões", hint: "Que escolhas você fez, e o que descartou? Use os termos técnicos." },
  { key: "result", label: "Resultado", hint: "O que mudou? Um número ou uma fala ajuda muito." },
  { key: "learnings", label: "O que eu faria diferente", hint: "Seja honesto: isso conta a seu favor." },
] as const;
export const CASE_FIELD_MIN = 40;
export const CASE_FIELD_MAX = 1500;

export type CaseField = (typeof CASE_FIELDS)[number]["key"];

export type ProjectGrade = {
  process: number;
  decisions: number;
  clarity: number;
  total: number;
  /** One value per checklist item, in order. */
  checklist: boolean[];
  passed: boolean;
  feedback: string;
  missing: string[];
};

export type ProjectResult = { ok: true; grade: ProjectGrade } | { ok: false; error: string };

export type Grade = {
  terms: number;
  concept: number;
  clarity: number;
  total: number;
  passed: boolean;
  feedback: string;
  missing: string[];
};

/** "xp" is what the boss gave. "isNew" is false when the mission was already done, so nothing is added. */
export type GradeResult = { ok: true; grade: Grade; xp: number; isNew: boolean } | { ok: false; error: string };
