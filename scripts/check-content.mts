/**
 * Validates every track, module and mission in /content without a full build.
 * Usage: npm run check:content
 */
import { getAllMissions, getGlossary } from "../src/lib/content/index";

try {
  const missions = getAllMissions();
  for (const mission of missions) {
    console.log(`  ${mission.trackSlug} / ${mission.order}. ${mission.slug} (${mission.challenge.type})`);
  }
  console.log(`\n${missions.length} missions and ${getGlossary().length} glossary terms are valid.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
