/**
 * Validates every track, module and lesson in /content without a full build.
 * Usage: npm run check:content
 */
import { getAllLessons, getGlossary } from "../src/lib/content/index";

try {
  const lessons = getAllLessons();
  for (const lesson of lessons) {
    console.log(`  ${lesson.trackSlug} / ${lesson.slug}: ${lesson.terms.length} terms, ${lesson.steps.length} intro steps`);
  }
  console.log(`\n${lessons.length} lessons and ${getGlossary().length} glossary terms are valid.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
