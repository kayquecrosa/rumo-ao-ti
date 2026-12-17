/**
 * Diagrams a term can show. Each id has an SVG component in
 * src/components/diagrams. The content validation only accepts these ids.
 */
export const DIAGRAM_IDS = [
  "ux-vs-ui",
  "design-thinking",
  "double-diamond",
  "persona-card",
  "journey-map",
  "site-map",
  "wireframe-sketch",
  "fidelity-spectrum",
  "five-users-curve",
  "nielsen-heuristics",
  "affordance-door",
  "mvp-evolution",
  "ab-test",
] as const;
export type DiagramId = (typeof DIAGRAM_IDS)[number];
