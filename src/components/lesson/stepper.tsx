"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Mode = "steps" | "all";
type StepperState = { mode: Mode; current: string };

const StepperContext = createContext<StepperState | null>(null);

/** Stable id for a step heading, used to move keyboard focus. */
export function stepHeadingId(title: string) {
  return `step-${title.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}`;
}

/** True when the step with this title should be on screen. */
export function useStepVisible(title: string) {
  const state = use(StepperContext);
  return !state || state.mode === "all" || state.current === title;
}

/**
 * Shows a lesson one screen at a time, with "Voltar" and "Continuar".
 * Every step is already in the HTML; the ones not on screen are hidden,
 * so "Ver aula inteira" just reveals them.
 */
export function LessonStepper({ titles, children }: { titles: string[]; children: ReactNode }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<Mode>("steps");
  const isFirst = index === 0;
  const isLast = index === titles.length - 1;

  function goTo(next: number) {
    setIndex(next);
    window.scrollTo({ top: 0 });
    // Move focus to the new heading, so screen readers announce the new screen.
    requestAnimationFrame(() => document.getElementById(stepHeadingId(titles[next]))?.focus());
  }

  return (
    <StepperContext value={{ mode, current: titles[index] }}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted tabular-nums">
          {mode === "steps" ? `${index + 1} de ${titles.length}` : "Aula inteira"}
        </p>
        <Button variant="ghost" size="sm" onClick={() => setMode(mode === "steps" ? "all" : "steps")}>
          {mode === "steps" ? "Ver aula inteira" : "Voltar ao passo a passo"}
        </Button>
      </div>

      {mode === "steps" && (
        <div className="flex gap-1.5" aria-hidden="true">
          {titles.map((title, i) => (
            <span
              key={title}
              className={cn("h-1.5 flex-1 rounded-full", i <= index ? "bg-accent" : "bg-border")}
            />
          ))}
        </div>
      )}

      <div className={cn("flex flex-col", mode === "all" ? "gap-10" : "gap-0")}>{children}</div>

      {mode === "steps" && (
        <nav
          aria-label="Navegação da aula"
          className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur"
        >
          <div className="mx-auto flex max-w-2xl gap-3">
            <Button variant="secondary" className="flex-1" disabled={isFirst} onClick={() => goTo(index - 1)}>
              Voltar
            </Button>
            {isLast ? (
              <Button className="flex-1" onClick={() => router.push("/trilhas")}>
                Voltar às trilhas
              </Button>
            ) : (
              <Button className="flex-1" onClick={() => goTo(index + 1)}>
                Continuar
              </Button>
            )}
          </div>
        </nav>
      )}
    </StepperContext>
  );
}
