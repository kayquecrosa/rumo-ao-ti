import { cn } from "@/lib/cn";
import type { DayKey } from "@/lib/dates";
import type { DayStatus } from "@/lib/game/engine";

const NAMES = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

/** Each state has its own symbol, so the meaning never depends on color alone. */
const STYLES: Record<DayStatus, { symbol: string; label: string; className: string }> = {
  met: { symbol: "✓", label: "meta cumprida", className: "bg-success-subtle text-success" },
  frozen: { symbol: "❄", label: "folga usada", className: "bg-accent-subtle text-on-accent-subtle" },
  missed: { symbol: "✕", label: "meta perdida", className: "bg-danger-subtle text-danger" },
  today: { symbol: "•", label: "hoje, em andamento", className: "border-2 border-accent text-accent" },
  future: { symbol: "", label: "ainda não chegou", className: "border border-border-strong" },
  none: { symbol: "", label: "sem contagem", className: "border border-border" },
};

export function WeekStrip({ week, today }: { week: { day: DayKey; status: DayStatus }[]; today: DayKey }) {
  return (
    <ol className="mt-4 grid grid-cols-7 gap-1" aria-label="Esta semana">
      {week.map(({ day, status }, index) => (
        <li key={day} className="flex flex-col items-center gap-1 text-xs" aria-current={day === today ? "date" : undefined}>
          <span aria-hidden="true" className={day === today ? "font-bold" : "text-muted"}>
            {NAMES[index].slice(0, 3)}
          </span>
          <span aria-hidden="true" className={cn("flex size-9 items-center justify-center rounded-full font-bold", STYLES[status].className)}>
            {STYLES[status].symbol}
          </span>
          <span className="sr-only">
            {NAMES[index]}: {STYLES[status].label}
          </span>
        </li>
      ))}
    </ol>
  );
}
