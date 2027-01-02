"use client";

import type { Challenge } from "@/lib/content/schema";
import { cn } from "@/lib/cn";

type Element = Extract<Challenge, { type: "tap" }>["screen"][number];

/**
 * A fake phone screen described in the mission YAML. Every element is a
 * button, so it works with touch, mouse and keyboard. The phone keeps a
 * light look in dark mode, like a real app screenshot.
 */
export function MockPhone({
  screen,
  onTap,
  picked,
  answered,
}: {
  screen: Element[];
  onTap: (index: number) => void;
  picked: { index: number; ok: boolean } | null;
  /** Locks the screen and shows the right element. */
  answered: boolean;
}) {
  const styles: Record<Element["kind"], string> = {
    title: "text-center text-lg font-extrabold",
    text: "text-center text-sm text-[#57534e]",
    field: "rounded-lg border border-[#d6d3d1] bg-[#fff] px-3 py-2.5 text-left text-sm text-[#78716c]",
    error: "text-center text-[13px] font-semibold text-[#b91c1c]",
    button: "rounded-lg bg-[#c2410c] px-3 py-3 text-center text-sm font-bold text-[#fff]",
    "button-muted": "rounded-lg bg-[#d6d3d1] px-3 py-3 text-center text-sm font-bold text-[#78716c]",
    link: "text-center text-xs text-[#78716c] underline",
    image: "flex h-20 items-center justify-center rounded-lg bg-[#d6d3d1] text-xs text-[#57534e]",
    card: "rounded-lg border border-[#e7e5e4] bg-[#fff] px-3 py-3 text-left text-sm font-semibold",
    toggle: "flex items-center justify-between rounded-lg bg-[#fff] px-3 py-2.5 text-left text-sm",
  };

  return (
    <div
      role="group"
      aria-label="Tela de um app"
      className="mx-auto flex w-full max-w-[300px] flex-col gap-2.5 rounded-[34px] border-8 border-[#292524] bg-[#f5f5f4] px-4 pt-6 pb-5 text-[#1c1917]"
    >
      {screen.map((element, index) => (
        <button
          key={`${element.kind}-${element.label}`}
          type="button"
          disabled={answered}
          onClick={() => onTap(index)}
          className={cn(
            "rounded-lg outline-offset-4 transition-[outline-color] focus-visible:outline-3 focus-visible:outline-[#c2410c]",
            answered && element.correct && "outline-3 outline-[#15803d]",
            picked?.index === index && !picked.ok && "outline-3 outline-dashed outline-[#b91c1c]",
            styles[element.kind],
          )}
        >
          {element.label}
          {answered && element.correct && <span className="sr-only"> (resposta certa)</span>}
          {picked?.index === index && !picked.ok && <span className="sr-only"> (sua resposta)</span>}
          {element.kind === "toggle" && <span aria-hidden="true" className="h-5 w-9 rounded-full bg-[#d6d3d1]" />}
        </button>
      ))}
    </div>
  );
}
