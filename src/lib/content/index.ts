import "server-only";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { parse as parseYaml } from "yaml";
import type { ZodType } from "zod";
import {
  lessonSchema,
  moduleSchema,
  trackSchema,
  type LessonMeta,
  type ModuleMeta,
  type Term,
  type TrackMeta,
} from "./schema";

/**
 * Reads /content/tracks and builds the course tree:
 *   content/tracks/<track>/track.yaml
 *   content/tracks/<track>/<NN-module>/module.yaml
 *   content/tracks/<track>/<NN-module>/<NN-lesson>.mdx
 * The NN- prefix sets the order and is removed from the slug.
 * Reads are synchronous on purpose: the content is fixed at build time,
 * so pages that use it can be prerendered.
 */

const CONTENT_ROOT = path.join(process.cwd(), "content", "tracks");

export type Lesson = LessonMeta & {
  slug: string;
  order: number;
  trackSlug: string;
  moduleSlug: string;
  /** Path used to import the MDX body, relative to content/tracks, without .mdx */
  contentPath: string;
  /** Titles of the <Step> blocks in the body, in order. */
  steps: string[];
};

/** Screens every lesson has, around the steps written in the MDX body. */
export const FIXED_STEPS = {
  objective: "Objetivo",
  summary: "Resumo",
  flashcards: "Flashcards",
  exercise: "Exercício",
} as const;

/** Each key term gets two screens: what it is, and how it is used in practice. */
export function termStepTitles(term: Pick<Term, "term">) {
  return { about: term.term, practice: `${term.term}: na prática` };
}

export type Module = ModuleMeta & { slug: string; order: number; lessons: Lesson[] };
export type Track = TrackMeta & { slug: string; modules: Module[] };
export type GlossaryEntry = Term & { lesson: Pick<Lesson, "slug" | "title" | "trackSlug"> };

function validate<T>(schema: ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid content in ${path.relative(process.cwd(), file)}:\n${issues}`);
  }
  return result.data;
}

function readYaml(file: string) {
  return parseYaml(readFileSync(file, "utf8"));
}

/** Splits "---\nyaml\n---\nbody" into its two parts. */
function splitFrontmatter(source: string, file: string) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`Missing frontmatter in ${path.relative(process.cwd(), file)}`);
  return { data: parseYaml(match[1]), body: match[2] };
}

function ordered(name: string, file: string) {
  const match = name.match(/^(\d+)-(.+)$/);
  if (!match) throw new Error(`Name must start with a number, like 01-name: ${file}`);
  return { order: Number(match[1]), slug: match[2] };
}

function subfolders(dir: string) {
  return readdirSync(dir)
    .filter((name) => !name.startsWith(".") && statSync(path.join(dir, name)).isDirectory())
    .sort();
}

function loadLessons(trackSlug: string, moduleDir: string, moduleSlug: string, folderPath: string) {
  return readdirSync(moduleDir)
    .filter((name) => name.endsWith(".mdx"))
    .sort()
    .map((fileName) => {
      const file = path.join(moduleDir, fileName);
      const { order, slug } = ordered(fileName.replace(/\.mdx$/, ""), file);
      const { data, body } = splitFrontmatter(readFileSync(file, "utf8"), file);
      const meta = validate(lessonSchema, data, file);
      const relative = path.relative(process.cwd(), file);
      const steps = [...body.matchAll(/<Step\s+title="([^"]+)"/g)].map((match) => match[1].trim());
      if (steps.length === 0) throw new Error(`Lesson has no <Step> blocks: ${relative}`);
      const reserved = [
        ...Object.values(FIXED_STEPS),
        ...meta.terms.flatMap((term) => Object.values(termStepTitles(term))),
      ] as string[];
      for (const [index, title] of steps.entries()) {
        if (steps.indexOf(title) !== index) throw new Error(`Step "${title}" appears twice in ${relative}`);
        if (reserved.includes(title)) throw new Error(`Step title "${title}" is reserved in ${relative}`);
      }
      return {
        ...meta,
        slug,
        order,
        trackSlug,
        moduleSlug,
        contentPath: `${folderPath}/${fileName.replace(/\.mdx$/, "")}`,
        steps,
        body,
        file,
      };
    });
}

const loadCourse = cache(() => {
  const tracks: Track[] = [];
  const seenSlugs = new Map<string, string>();
  const definedTerms = new Map<string, GlossaryEntry>();
  const termUsages: Array<{ term: string; file: string }> = [];

  for (const trackSlug of subfolders(CONTENT_ROOT)) {
    const trackDir = path.join(CONTENT_ROOT, trackSlug);
    const trackFile = path.join(trackDir, "track.yaml");
    const trackMeta = validate(trackSchema, readYaml(trackFile), trackFile);
    const modules: Module[] = [];

    for (const moduleFolder of subfolders(trackDir)) {
      const moduleDir = path.join(trackDir, moduleFolder);
      const moduleFile = path.join(moduleDir, "module.yaml");
      const { order, slug: moduleSlug } = ordered(moduleFolder, moduleDir);
      const moduleMeta = validate(moduleSchema, readYaml(moduleFile), moduleFile);
      const rawLessons = loadLessons(trackSlug, moduleDir, moduleSlug, `${trackSlug}/${moduleFolder}`);

      const lessons: Lesson[] = rawLessons.map(({ body, file, ...lesson }) => {
        const relative = path.relative(process.cwd(), file);
        const previous = seenSlugs.get(lesson.slug);
        if (previous) throw new Error(`Duplicate lesson slug "${lesson.slug}" in ${relative} and ${previous}`);
        seenSlugs.set(lesson.slug, relative);

        for (const term of lesson.terms) {
          const key = term.term.toLowerCase();
          const existing = definedTerms.get(key);
          if (existing) {
            throw new Error(`Term "${term.term}" is defined twice: in ${relative} and in lesson "${existing.lesson.slug}"`);
          }
          definedTerms.set(key, { ...term, lesson: { slug: lesson.slug, title: lesson.title, trackSlug } });
        }

        // <Term>persona</Term> or <Term id="user research">pesquisa</Term>
        for (const match of body.matchAll(/<Term(?:\s+id="([^"]+)")?\s*>([^<]+)<\/Term>/g)) {
          termUsages.push({ term: (match[1] ?? match[2]).trim(), file: relative });
        }
        return lesson;
      });

      modules.push({ ...moduleMeta, slug: moduleSlug, order, lessons });
    }
    tracks.push({ ...trackMeta, slug: trackSlug, modules });
  }

  // Every <Term> in a lesson must exist in some lesson's key terms.
  for (const usage of termUsages) {
    if (!definedTerms.has(usage.term.toLowerCase())) {
      throw new Error(`Unknown term "${usage.term}" in ${usage.file}. Add it to the "terms" of a lesson.`);
    }
  }

  tracks.sort((a, b) => a.order - b.order);
  const glossary = [...definedTerms.values()].sort((a, b) => a.term.localeCompare(b.term, "en"));
  return { tracks, glossary };
});

export function getTracks(): Track[] {
  return loadCourse().tracks;
}

export function getAllLessons(): Lesson[] {
  return getTracks().flatMap((track) => track.modules.flatMap((module) => module.lessons));
}

export function getLesson(slug: string): Lesson | undefined {
  return getAllLessons().find((lesson) => lesson.slug === slug);
}

export function getGlossary(): GlossaryEntry[] {
  return loadCourse().glossary;
}
