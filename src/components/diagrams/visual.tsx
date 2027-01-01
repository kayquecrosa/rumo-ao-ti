import type { Visual } from "@/lib/content/schema";

/** Draws a visual described in the mission's YAML. Plain HTML lists, so screen readers get it for free. */
export function VisualDiagram({ visual }: { visual: Visual }) {
  if (visual.type === "compare") {
    return (
      <div className="grid grid-cols-2 gap-3">
        {[visual.left, visual.right].map((side, index) => (
          <div
            key={side.title}
            className={`rounded-lg border-2 bg-surface p-3 ${index === 0 ? "border-border-strong" : "border-accent"}`}
          >
            <p className="leading-snug font-bold">{side.title}</p>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-muted">
              {side.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  const isFlow = visual.type === "flow";
  const List = isFlow ? "ol" : "ul";
  return (
    <List className="flex flex-col">
      {visual.steps.map((step, index) => (
        <li key={step} className="flex flex-col items-center">
          {index > 0 &&
            (isFlow ? (
              <span aria-hidden="true" className="leading-tight font-bold text-accent">
                ↓
              </span>
            ) : (
              <span aria-hidden="true" className="h-2" />
            ))}
          <span className="w-full rounded-md bg-accent-subtle px-3 py-2 text-center font-semibold text-on-accent-subtle">
            {step}
          </span>
        </li>
      ))}
    </List>
  );
}
