import { useId, type ReactNode } from "react";
import type { DiagramId } from "@/lib/content/diagram-ids";
import {
  AbTest,
  AffordanceDoor,
  FidelitySpectrum,
  FiveUsersCurve,
  JourneyMap,
  MvpEvolution,
  NielsenHeuristics,
  PersonaCard,
  SiteMap,
  WireframeSketch,
} from "./more";

/*
 * Mission diagrams drawn in SVG with design tokens, so they follow light
 * and dark mode. Each one has a <title> and <desc> for screen readers.
 */

const c = {
  fg: "var(--foreground)",
  muted: "var(--muted)",
  line: "var(--border-strong)",
  surface: "var(--surface)",
  accent: "var(--accent)",
  onAccent: "var(--on-accent)",
  subtle: "var(--accent-subtle)",
};

function Svg({ title, desc, viewBox, children }: { title: string; desc: string; viewBox: string; children: ReactNode }) {
  const id = useId();
  return (
    <svg
      role="img"
      aria-labelledby={`${id}-t ${id}-d`}
      viewBox={viewBox}
      className="h-auto w-full"
      style={{ fontFamily: "inherit" }}
    >
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{desc}</desc>
      {children}
    </svg>
  );
}

function UxVsUi() {
  const chip = (x: number, y: number, label: string) => (
    <g key={label}>
      <rect x={x} y={y} width={76} height={26} rx={13} fill={c.subtle} />
      <text x={x + 38} y={y + 17} textAnchor="middle" fontSize={11} fontWeight={600} fill={c.fg}>
        {label}
      </text>
    </g>
  );
  return (
    <Svg
      title="UI dentro de UX"
      desc="Um retângulo grande chamado UX contém pesquisa, fluxo, conteúdo e suporte. No centro, um retângulo menor chamado UI representa telas, botões e cores. A UI é uma parte da UX."
      viewBox="0 0 340 220"
    >
      <rect x={6} y={6} width={328} height={208} rx={18} fill={c.surface} stroke={c.line} strokeWidth={1.5} />
      <text x={22} y={34} fontSize={14} fontWeight={700} fill={c.fg}>UX: a experiência inteira</text>
      {chip(18, 96, "Pesquisa")}
      {chip(246, 96, "Fluxo")}
      {chip(18, 170, "Conteúdo")}
      {chip(246, 170, "Suporte")}
      <rect x={110} y={78} width={120} height={84} rx={14} fill={c.accent} />
      <text x={170} y={114} textAnchor="middle" fontSize={20} fontWeight={700} fill={c.onAccent}>UI</text>
      <text x={170} y={136} textAnchor="middle" fontSize={11} fill={c.onAccent}>telas, botões, cores</text>
    </Svg>
  );
}

function DesignThinking() {
  const phases = [
    ["Empathize", "entender"],
    ["Define", "definir"],
    ["Ideate", "gerar ideias"],
    ["Prototype", "prototipar"],
    ["Test", "testar"],
  ];
  const xs = [36, 102, 170, 238, 304];
  const arrowId = `${useId()}-arrow`;
  return (
    <Svg
      title="As 5 fases do design thinking"
      desc="Cinco círculos em sequência: Empathize, Define, Ideate, Prototype e Test. Uma seta sai de Test e volta para Define, mostrando que o processo se repete com o que foi aprendido."
      viewBox="0 0 340 170"
    >
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={c.accent} />
        </marker>
      </defs>
      <path d="M304 48 C 286 4, 120 4, 104 46" fill="none" stroke={c.accent} strokeWidth={2} strokeDasharray="5 4" markerEnd={`url(#${arrowId})`} />
      <text x={204} y={38} textAnchor="middle" fontSize={10} fill={c.muted}>aprende e volta</text>
      <line x1={36} y1={74} x2={304} y2={74} stroke={c.line} strokeWidth={1.5} />
      {phases.map(([en, pt], i) => (
        <g key={en}>
          <circle cx={xs[i]} cy={74} r={24} fill={i === 0 ? c.accent : c.subtle} stroke={c.accent} strokeWidth={1.5} />
          <text x={xs[i]} y={79} textAnchor="middle" fontSize={14} fontWeight={700} fill={i === 0 ? c.onAccent : c.fg}>
            {i + 1}
          </text>
          <text x={xs[i]} y={122} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>{en}</text>
          <text x={xs[i]} y={138} textAnchor="middle" fontSize={10} fill={c.muted}>{pt}</text>
        </g>
      ))}
    </Svg>
  );
}

function DoubleDiamond() {
  const half = (x: number, en: string, pt: string) => (
    <g key={en}>
      <text x={x} y={100} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>{en}</text>
      <text x={x} y={114} textAnchor="middle" fontSize={9.5} fill={c.muted}>{pt}</text>
    </g>
  );
  return (
    <Svg
      title="Double diamond"
      desc="Dois losangos lado a lado. O primeiro é o problema: Discover abre e explora, Define fecha e escolhe o foco. O segundo é a solução: Develop abre e explora ideias, Deliver fecha e entrega a melhor."
      viewBox="0 0 340 200"
    >
      <text x={85} y={18} textAnchor="middle" fontSize={12} fontWeight={700} fill={c.fg}>Problema</text>
      <text x={255} y={18} textAnchor="middle" fontSize={12} fontWeight={700} fill={c.fg}>Solução</text>
      <polygon points="8,100 85,28 162,100 85,172" fill={c.subtle} stroke={c.accent} strokeWidth={1.5} />
      <polygon points="178,100 255,28 332,100 255,172" fill={c.surface} stroke={c.accent} strokeWidth={1.5} />
      <line x1={85} y1={30} x2={85} y2={170} stroke={c.line} strokeDasharray="3 3" />
      <line x1={255} y1={30} x2={255} y2={170} stroke={c.line} strokeDasharray="3 3" />
      {half(48, "Discover", "descobrir")}
      {half(122, "Define", "definir")}
      {half(218, "Develop", "desenvolver")}
      {half(292, "Deliver", "entregar")}
      <text x={48} y={192} textAnchor="middle" fontSize={10} fill={c.muted}>abre</text>
      <text x={122} y={192} textAnchor="middle" fontSize={10} fill={c.muted}>fecha</text>
      <text x={218} y={192} textAnchor="middle" fontSize={10} fill={c.muted}>abre</text>
      <text x={292} y={192} textAnchor="middle" fontSize={10} fill={c.muted}>fecha</text>
    </Svg>
  );
}

const diagrams: Record<DiagramId, () => ReactNode> = {
  "ux-vs-ui": UxVsUi,
  "design-thinking": DesignThinking,
  "double-diamond": DoubleDiamond,
  "persona-card": PersonaCard,
  "journey-map": JourneyMap,
  "site-map": SiteMap,
  "wireframe-sketch": WireframeSketch,
  "fidelity-spectrum": FidelitySpectrum,
  "five-users-curve": FiveUsersCurve,
  "nielsen-heuristics": NielsenHeuristics,
  "affordance-door": AffordanceDoor,
  "mvp-evolution": MvpEvolution,
  "ab-test": AbTest,
};

export function Diagram({ id }: { id: DiagramId }) {
  const Component = diagrams[id];
  return (
    <figure className="rounded-lg border border-border bg-surface p-4">
      <Component />
    </figure>
  );
}
