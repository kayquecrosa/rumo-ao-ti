import type { MDXComponents } from "mdx/types";

/** Global MDX components. Lesson-specific ones are passed by the lesson page. */
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
