/**
 * Joins class names, skipping empty values.
 * Example: cn("p-4", isActive && "bg-accent") -> "p-4 bg-accent"
 */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
