/**
 * Diagrams a term can show. Each id has an SVG component in
 * src/components/diagrams. The content validation only accepts these ids.
 */
export const DIAGRAM_IDS = ["ux-vs-ui", "design-thinking", "double-diamond"] as const;
export type DiagramId = (typeof DIAGRAM_IDS)[number];
