"use client";

import { use } from "react";
import { Button } from "@/components/ui/button";
import type { MissionPosition } from "@/lib/mission-position";

const SCREEN_NAMES: Record<MissionPosition["screen"], string> = {
  concept: "estudo",
  realWorld: "prática",
  case: "caso real",
  quiz: "jogo rápido",
  boss: "entrevista",
};

/** The first screen's buttons. Offers to continue when there is a saved position. */
export function StartButtons({
  saved,
  onStart,
  onResume,
}: {
  saved: Promise<MissionPosition | null>;
  onStart: () => void;
  onResume: (position: MissionPosition) => void;
}) {
  const position = use(saved);
  if (!position) {
    return (
      <Button className="h-12 text-lg" onClick={onStart}>
        Começar
      </Button>
    );
  }
  return (
    <>
      <Button className="h-12 text-lg" onClick={() => onResume(position)}>
        Continuar de onde parei ({SCREEN_NAMES[position.screen]})
      </Button>
      <Button variant="secondary" onClick={onStart}>
        Começar do início
      </Button>
    </>
  );
}
