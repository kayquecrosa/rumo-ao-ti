import "server-only";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { parse as parseYaml } from "yaml";
import type { ZodType } from "zod";
import {
  missionSchema,
  moduleSchema,
  projectSchema,
  trackSchema,
  type MissionMeta,
  type ModuleMeta,
  type ProjectMeta,
  type Term,
  type TrackMeta,
} from "./schema";

/**
 * Reads /content/tracks and builds the course tree:
 *   content/tracks/<track>/track.yaml
 *   content/tracks/<track>/<NN-module>/module.yaml
 *   content/tracks/<track>/<NN-module>/project.yaml
 *   content/tracks/<track>/<NN-module>/<NN-mission>.yaml
 * The NN- prefix sets the order and is removed from the slug.
 * Reads are synchronous on purpose: the content is fixed at build time,
 * so pages that use it can be prerendered.
 */

const CONTENT_ROOT = path.join(process.cwd(), "content", "tracks");

export type Mission = MissionMeta & {
  slug: string;
  order: number;
  trackSlug: string;
  moduleSlug: string;
};

/** "key" is "track/module" and identifies the project in the database. */
export type Project = ProjectMeta & { key: string; trackSlug: string; moduleSlug: string; moduleTitle: string };
export type Module = ModuleMeta & { slug: string; order: number; missions: Mission[]; project: Project };
export type Track = TrackMeta & { slug: string; modules: Module[] };
export type GlossaryEntry = Term & { mission: Pick<Mission, "slug" | "title"> };

function relative(file: string) {
  return path.relative(process.cwd(), file);
}

function validate<T>(schema: ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid content in ${relative(file)}:\n${issues}`);
  }
  return result.data;
}

function readYaml(file: string) {
  try {
    return parseYaml(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`YAML error in ${relative(file)}: ${error instanceof Error ? error.message : error}`);
  }
}

function ordered(name: string, file: string) {
  const match = name.match(/^(\d+)-(.+)$/);
  if (!match) throw new Error(`Name must start with a number, like 01-name: ${relative(file)}`);
  return { order: Number(match[1]), slug: match[2] };
}

function subfolders(dir: string) {
  return readdirSync(dir)
    .filter((name) => !name.startsWith(".") && statSync(path.join(dir, name)).isDirectory())
    .sort();
}

const loadCourse = cache(() => {
  const tracks: Track[] = [];
  const seenSlugs = new Map<string, string>();
  const glossary = new Map<string, GlossaryEntry>();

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

      const missions = readdirSync(moduleDir)
        .filter((name) => /^\d+-.+\.yaml$/.test(name))
        .sort()
        .map((fileName): Mission => {
          const file = path.join(moduleDir, fileName);
          const { order: missionOrder, slug } = ordered(fileName.replace(/\.yaml$/, ""), file);
          const meta = validate(missionSchema, readYaml(file), file);

          const previous = seenSlugs.get(slug);
          if (previous) throw new Error(`Duplicate mission slug "${slug}" in ${relative(file)} and ${previous}`);
          seenSlugs.set(slug, relative(file));

          const key = meta.term.term.toLowerCase();
          const existing = glossary.get(key);
          if (existing) {
            throw new Error(`Term "${meta.term.term}" is used by two missions: ${relative(file)} and "${existing.mission.slug}"`);
          }
          glossary.set(key, { ...meta.term, mission: { slug, title: meta.title } });

          return { ...meta, slug, order: missionOrder, trackSlug, moduleSlug };
        });

      const projectFile = path.join(moduleDir, "project.yaml");
      const project: Project = {
        ...validate(projectSchema, readYaml(projectFile), projectFile),
        key: `${trackSlug}/${moduleSlug}`,
        trackSlug,
        moduleSlug,
        moduleTitle: moduleMeta.title,
      };
      modules.push({ ...moduleMeta, slug: moduleSlug, order, missions, project });
    }
    tracks.push({ ...trackMeta, slug: trackSlug, modules });
  }

  tracks.sort((a, b) => a.order - b.order);
  return {
    tracks,
    glossary: [...glossary.values()].sort((a, b) => a.term.localeCompare(b.term, "en")),
  };
});

export function getTracks(): Track[] {
  return loadCourse().tracks;
}

export function getAllMissions(): Mission[] {
  return getTracks().flatMap((track) => track.modules.flatMap((trackModule) => trackModule.missions));
}

export function getMission(slug: string): Mission | undefined {
  return getAllMissions().find((mission) => mission.slug === slug);
}

/** The mission that comes after this one, moving on to the next module and track. */
export function getNextMission(slug: string): Mission | undefined {
  const missions = getAllMissions();
  const index = missions.findIndex((mission) => mission.slug === slug);
  return index >= 0 ? missions[index + 1] : undefined;
}

export function getProjects(): Project[] {
  return getTracks().flatMap((track) => track.modules.map((trackModule) => trackModule.project));
}

export function getGlossary(): GlossaryEntry[] {
  return loadCourse().glossary;
}
