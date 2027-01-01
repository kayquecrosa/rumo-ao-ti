/**
 * Validates every track, module and mission in /content without a full build.
 * Usage: npm run check:content
 */
import { getAllMissions, getGlossary, getProjects } from "../src/lib/content/index";

try {
  const missions = getAllMissions();
  for (const mission of missions) {
    console.log(`  ${mission.trackSlug} / ${mission.order}. ${mission.slug} (${mission.challenge.type})`);
  }
  console.log(`\n${missions.length} missions, ${getGlossary().length} glossary terms and ${getProjects().length} projects are valid.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
