import { useId, type ReactNode } from "react";

/* Diagrams for lessons 2 to 6 of the UX track. Same rules as index.tsx:
 * design tokens for colors, and a <title> and <desc> on every drawing. */

export const c = {
  fg: "var(--foreground)",
  muted: "var(--muted)",
  line: "var(--border-strong)",
  soft: "var(--border)",
  surface: "var(--surface)",
  accent: "var(--accent)",
  onAccent: "var(--on-accent)",
  subtle: "var(--accent-subtle)",
  danger: "var(--danger)",
  success: "var(--success)",
};

export function Svg({ title, desc, viewBox, children }: { title: string; desc: string; viewBox: string; children: ReactNode }) {
  const id = useId();
  return (
    <svg role="img" aria-labelledby={`${id}-t ${id}-d`} viewBox={viewBox} className="h-auto w-full" style={{ fontFamily: "inherit" }}>
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{desc}</desc>
      {children}
    </svg>
  );
}

function Arrow({ id }: { id: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={c.line} />
    </marker>
  );
}

export function PersonaCard() {
  const row = (y: number, label: string, text: string) => (
    <g key={label}>
      <text x={22} y={y} fontSize={11} fontWeight={700} fill={c.accent}>{label}</text>
      <text x={96} y={y} fontSize={11} fill={c.fg}>{text}</text>
    </g>
  );
  return (
    <Svg
      title="Exemplo de cartão de persona"
      desc="Cartão da persona Ana, 34 anos, arquiteta, que usa o celular na obra. Objetivo: registrar a obra rápido. Dores: mãos ocupadas e pouco tempo. Contexto: sol forte e internet fraca. Baseada em 8 entrevistas."
      viewBox="0 0 340 220"
    >
      <rect x={6} y={6} width={328} height={208} rx={16} fill={c.surface} stroke={c.line} strokeWidth={1.5} />
      <circle cx={52} cy={56} r={28} fill={c.subtle} stroke={c.accent} strokeWidth={1.5} />
      <text x={52} y={62} textAnchor="middle" fontSize={16} fontWeight={700} fill={c.fg}>AN</text>
      <text x={94} y={50} fontSize={14} fontWeight={700} fill={c.fg}>Ana, 34, arquiteta</text>
      <text x={94} y={68} fontSize={11} fill={c.muted}>Usa o celular dentro da obra</text>
      <line x1={22} y1={96} x2={318} y2={96} stroke={c.soft} />
      {row(122, "Objetivo", "Registrar a obra em segundos")}
      {row(150, "Dores", "Mãos ocupadas, pouco tempo")}
      {row(178, "Contexto", "Sol forte, internet fraca")}
      <text x={318} y={202} textAnchor="end" fontSize={9.5} fill={c.muted}>baseada em 8 entrevistas</text>
    </Svg>
  );
}

export function JourneyMap() {
  const stages = ["Descobre", "Cadastra", "Usa", "Paga", "Suporte"];
  const touch = ["anúncio", "app", "app", "site", "chat"];
  const xs = [44, 108, 172, 236, 300];
  const ys = [70, 128, 74, 122, 92];
  const pain = [false, true, false, true, false];
  return (
    <Svg
      title="Exemplo de user journey map"
      desc="Cinco etapas da jornada: descobre, cadastra, usa, paga e suporte. Uma linha mostra a emoção do usuário: boa ao descobrir e usar, ruim no cadastro e no pagamento, que são os pain points, e neutra no suporte."
      viewBox="0 0 340 210"
    >
      {xs.map((x, i) => (
        <g key={stages[i]}>
          <line x1={x} y1={30} x2={x} y2={150} stroke={c.soft} strokeDasharray="3 3" />
          <text x={x} y={20} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>{stages[i]}</text>
          <text x={x} y={196} textAnchor="middle" fontSize={9.5} fill={c.muted}>{touch[i]}</text>
        </g>
      ))}
      <text x={2} y={62} fontSize={9} fill={c.muted}>bom</text>
      <text x={2} y={136} fontSize={9} fill={c.muted}>ruim</text>
      <polyline points={xs.map((x, i) => `${x},${ys[i]}`).join(" ")} fill="none" stroke={c.accent} strokeWidth={2.5} />
      {xs.map((x, i) => (
        <g key={`p${i}`}>
          <circle cx={x} cy={ys[i]} r={6} fill={pain[i] ? c.danger : c.accent} />
          {pain[i] && <text x={x} y={ys[i] + 22} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={c.danger}>pain point</text>}
        </g>
      ))}
      <line x1={10} y1={172} x2={330} y2={172} stroke={c.soft} />
      <text x={170} y={184} textAnchor="middle" fontSize={9} fill={c.muted}>touchpoints (pontos de contato)</text>
    </Svg>
  );
}

export function SiteMap() {
  const box = (x: number, y: number, w: number, label: string, strong = false) => (
    <g key={label}>
      <rect x={x - w / 2} y={y - 15} width={w} height={30} rx={8} fill={strong ? c.accent : c.subtle} stroke={c.accent} strokeWidth={1.2} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill={strong ? c.onAccent : c.fg}>{label}</text>
    </g>
  );
  const link = (x1: number, y1: number, x2: number, y2: number) => (
    <path key={`${x1}${x2}${y2}`} d={`M${x1} ${y1} V${(y1 + y2) / 2} H${x2} V${y2}`} fill="none" stroke={c.line} strokeWidth={1.2} />
  );
  return (
    <Svg
      title="Information architecture em forma de árvore"
      desc="Mapa do site em árvore. Início leva a Trilhas, Glossário e Perfil. Trilhas se divide em UX e AI. Perfil se divide em Metas e Ajustes."
      viewBox="0 0 340 190"
    >
      {link(170, 40, 66, 80)}
      {link(170, 40, 170, 80)}
      {link(170, 40, 274, 80)}
      {link(66, 110, 34, 150)}
      {link(66, 110, 100, 150)}
      {link(274, 110, 240, 150)}
      {link(274, 110, 306, 150)}
      {box(170, 26, 80, "Início", true)}
      {box(66, 96, 76, "Trilhas")}
      {box(170, 96, 80, "Glossário")}
      {box(274, 96, 70, "Perfil")}
      {box(34, 166, 56, "UX")}
      {box(100, 166, 56, "AI")}
      {box(240, 166, 58, "Metas")}
      {box(306, 166, 60, "Ajustes")}
    </Svg>
  );
}

export function WireframeSketch() {
  const note = (x: number, y: number, tx: number, text: string, anchor: "start" | "end") => (
    <g key={text}>
      <line x1={x} y1={y} x2={tx} y2={y} stroke={c.line} strokeDasharray="2 2" />
      <text x={anchor === "end" ? tx - 4 : tx + 4} y={y + 4} textAnchor={anchor} fontSize={10} fill={c.muted}>{text}</text>
    </g>
  );
  return (
    <Svg
      title="Esboço de wireframe de uma tela de celular"
      desc="Uma tela de celular só com caixas cinzas: cabeçalho no topo, uma imagem marcada com um X, linhas representando texto e um botão de ação principal embaixo. Sem cores nem fotos."
      viewBox="0 0 340 220"
    >
      <rect x={112} y={6} width={116} height={208} rx={16} fill={c.surface} stroke={c.line} strokeWidth={1.5} />
      <rect x={124} y={22} width={92} height={12} rx={3} fill={c.soft} />
      <rect x={124} y={44} width={92} height={58} rx={4} fill="none" stroke={c.line} />
      <line x1={124} y1={44} x2={216} y2={102} stroke={c.line} />
      <line x1={216} y1={44} x2={124} y2={102} stroke={c.line} />
      <rect x={124} y={114} width={92} height={6} rx={3} fill={c.soft} />
      <rect x={124} y={126} width={78} height={6} rx={3} fill={c.soft} />
      <rect x={124} y={138} width={86} height={6} rx={3} fill={c.soft} />
      <rect x={124} y={176} width={92} height={24} rx={6} fill="none" stroke={c.fg} strokeWidth={1.5} />
      <text x={170} y={192} textAnchor="middle" fontSize={10} fontWeight={700} fill={c.fg}>Botão</text>
      {note(124, 28, 104, "Cabeçalho", "end")}
      {note(124, 128, 104, "Texto", "end")}
      {note(216, 73, 236, "Imagem", "start")}
      {note(216, 188, 236, "Ação principal", "start")}
    </Svg>
  );
}

export function FidelitySpectrum() {
  const arrow = `${useId()}-arrow`;
  return (
    <Svg
      title="Escala de fidelidade"
      desc="Uma seta vai da baixa para a alta fidelidade. À esquerda, rascunho no papel, feito em minutos. No meio, wireframe, feito em horas. À direita, protótipo no Figma com cores e interação, feito em dias."
      viewBox="0 0 340 175"
    >
      <defs><Arrow id={arrow} /></defs>
      <text x={16} y={18} fontSize={10.5} fontWeight={700} fill={c.fg}>Baixa fidelidade</text>
      <text x={324} y={18} textAnchor="end" fontSize={10.5} fontWeight={700} fill={c.fg}>Alta fidelidade</text>
      <line x1={16} y1={30} x2={322} y2={30} stroke={c.line} strokeWidth={1.5} markerEnd={`url(#${arrow})`} />
      <rect x={26} y={48} width={66} height={82} rx={8} fill="none" stroke={c.muted} strokeDasharray="4 3" />
      <path d="M36 64 q 10 -6 20 0 t 20 0 M36 84 q 10 -6 20 0 t 20 0 M36 104 q 10 -6 20 0" fill="none" stroke={c.muted} />
      <rect x={137} y={48} width={66} height={82} rx={8} fill={c.surface} stroke={c.line} />
      <rect x={146} y={58} width={48} height={20} rx={3} fill={c.soft} />
      <rect x={146} y={84} width={48} height={5} rx={2} fill={c.soft} />
      <rect x={146} y={94} width={36} height={5} rx={2} fill={c.soft} />
      <rect x={146} y={110} width={48} height={12} rx={3} fill="none" stroke={c.line} />
      <rect x={248} y={48} width={66} height={82} rx={8} fill={c.surface} stroke={c.accent} strokeWidth={1.5} />
      <rect x={257} y={58} width={48} height={20} rx={4} fill={c.subtle} />
      <rect x={257} y={84} width={48} height={5} rx={2} fill={c.fg} />
      <rect x={257} y={94} width={36} height={5} rx={2} fill={c.muted} />
      <rect x={257} y={110} width={48} height={12} rx={4} fill={c.accent} />
      {[
        [59, "Rascunho", "minutos"],
        [170, "Wireframe", "horas"],
        [281, "Protótipo", "dias"],
      ].map(([x, a, b]) => (
        <g key={a as string}>
          <text x={x as number} y={150} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>{a}</text>
          <text x={x as number} y={166} textAnchor="middle" fontSize={10} fill={c.muted}>{b}</text>
        </g>
      ))}
    </Svg>
  );
}

export function FiveUsersCurve() {
  const pts = Array.from({ length: 16 }, (_, n) => {
    const pct = 1 - Math.pow(1 - 0.31, n);
    return { n, pct, x: 44 + n * 18, y: 170 - pct * 136 };
  });
  const five = pts[5];
  return (
    <Svg
      title="Quantos usuários testar"
      desc="Curva de Jakob Nielsen. Com 1 usuário você encontra cerca de 31% dos problemas de usabilidade, com 5 usuários cerca de 85%, e depois disso cada pessoa nova encontra pouca coisa nova."
      viewBox="0 0 340 205"
    >
      <line x1={44} y1={170} x2={320} y2={170} stroke={c.line} />
      <line x1={44} y1={30} x2={44} y2={170} stroke={c.line} />
      <text x={38} y={38} textAnchor="end" fontSize={9.5} fill={c.muted}>100%</text>
      <text x={38} y={173} textAnchor="end" fontSize={9.5} fill={c.muted}>0%</text>
      {[0, 5, 10, 15].map((n) => (
        <text key={n} x={44 + n * 18} y={185} textAnchor="middle" fontSize={9.5} fill={c.muted}>{n}</text>
      ))}
      <text x={182} y={200} textAnchor="middle" fontSize={10} fill={c.muted}>pessoas testadas</text>
      <text x={50} y={20} fontSize={10} fill={c.muted}>problemas encontrados</text>
      <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={c.accent} strokeWidth={2.5} />
      <line x1={five.x} y1={five.y} x2={five.x} y2={170} stroke={c.accent} strokeDasharray="3 3" />
      <circle cx={five.x} cy={five.y} r={6} fill={c.accent} />
      <text x={five.x + 10} y={five.y + 22} fontSize={11} fontWeight={700} fill={c.fg}>5 pessoas: cerca de 85%</text>
    </Svg>
  );
}

export function NielsenHeuristics() {
  const items = [
    ["Visibility of system status", "mostre o que está acontecendo"],
    ["Match between system and the real world", "fale a língua do usuário"],
    ["User control and freedom", "deixe desfazer e sair"],
    ["Consistency and standards", "siga padrões conhecidos"],
    ["Error prevention", "evite o erro antes que aconteça"],
    ["Recognition rather than recall", "mostre, não obrigue a lembrar"],
    ["Flexibility and efficiency of use", "atalhos para quem já sabe"],
    ["Aesthetic and minimalist design", "só o que importa na tela"],
    ["Help users recognize and recover from errors", "erros claros, com saída"],
    ["Help and documentation", "ajuda fácil de achar"],
  ];
  return (
    <Svg
      title="As 10 heurísticas de Nielsen"
      desc={items.map(([en, pt], i) => `${i + 1}. ${en}: ${pt}.`).join(" ")}
      viewBox="0 0 340 372"
    >
      {items.map(([en, pt], i) => {
        const y = 6 + i * 36.5;
        return (
          <g key={en}>
            <rect x={6} y={y} width={328} height={32} rx={8} fill={i % 2 ? c.surface : c.subtle} />
            <circle cx={24} cy={y + 16} r={10} fill={c.accent} />
            <text x={24} y={y + 20} textAnchor="middle" fontSize={10} fontWeight={700} fill={c.onAccent}>{i + 1}</text>
            <text x={42} y={y + 14} fontSize={10} fontWeight={700} fill={c.fg}>{en}</text>
            <text x={42} y={y + 27} fontSize={9.5} fill={c.muted}>{pt}</text>
          </g>
        );
      })}
    </Svg>
  );
}

export function AffordanceDoor() {
  return (
    <Svg
      title="Affordance em portas"
      desc="Duas portas. A da esquerda tem uma placa lisa de metal, que sugere empurrar. A da direita tem um puxador vertical, que sugere puxar. O próprio objeto mostra como usar, sem precisar de aviso escrito."
      viewBox="0 0 340 200"
    >
      <rect x={30} y={10} width={110} height={150} rx={4} fill={c.surface} stroke={c.line} strokeWidth={1.5} />
      <rect x={112} y={70} width={18} height={34} rx={3} fill={c.subtle} stroke={c.accent} strokeWidth={1.5} />
      <rect x={200} y={10} width={110} height={150} rx={4} fill={c.surface} stroke={c.line} strokeWidth={1.5} />
      <rect x={284} y={56} width={8} height={62} rx={4} fill={c.accent} />
      <line x1={284} y1={62} x2={278} y2={62} stroke={c.accent} strokeWidth={3} />
      <line x1={284} y1={112} x2={278} y2={112} stroke={c.accent} strokeWidth={3} />
      <text x={85} y={180} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>Placa lisa: empurre</text>
      <text x={255} y={180} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>Puxador: puxe</text>
      <text x={170} y={196} textAnchor="middle" fontSize={9.5} fill={c.muted}>o formato já diz como usar</text>
    </Svg>
  );
}

export function MvpEvolution() {
  const arrow = `${useId()}-arrow`;
  const row = (y: number, items: string[], faces: string[]) =>
    items.map((emoji, i) => {
      const x = 92 + i * 66;
      return (
        <g key={`${y}-${i}`}>
          <text x={x} y={y} textAnchor="middle" fontSize={26}>{emoji}</text>
          <text x={x} y={y + 26} textAnchor="middle" fontSize={16}>{faces[i]}</text>
          {i < items.length - 1 && (
            <line x1={x + 20} y1={y - 9} x2={x + 46} y2={y - 9} stroke={c.line} markerEnd={`url(#${arrow})`} />
          )}
        </g>
      );
    });
  return (
    <Svg
      title="MVP: entregar algo útil a cada passo"
      desc="Linha de cima, jeito errado: entregar uma roda, depois um chassi, e só no fim o carro; o cliente fica insatisfeito até o final. Linha de baixo, jeito certo: skate, patinete, bicicleta e carro; cada versão já resolve o problema de se locomover e o cliente fica satisfeito desde o começo."
      viewBox="0 0 340 200"
    >
      <defs><Arrow id={arrow} /></defs>
      <text x={8} y={46} fontSize={11} fontWeight={700} fill={c.danger}>Errado</text>
      {row(50, ["🛞", "🔩", "🛞", "🚗"], ["😞", "😞", "😞", "😀"])}
      <line x1={8} y1={96} x2={332} y2={96} stroke={c.soft} />
      <text x={8} y={142} fontSize={11} fontWeight={700} fill={c.success}>Certo</text>
      {row(146, ["🛹", "🛴", "🚲", "🚗"], ["🙂", "🙂", "😀", "😍"])}
    </Svg>
  );
}

export function AbTest() {
  const arrow = `${useId()}-arrow`;
  return (
    <Svg
      title="Como funciona um A/B test"
      desc="Os visitantes são divididos ao acaso: 50% veem a versão A e 50% veem a versão B. Na versão A, 3,1% compram. Na versão B, 4,2% compram. A versão B vence."
      viewBox="0 0 340 190"
    >
      <defs><Arrow id={arrow} /></defs>
      <rect x={6} y={74} width={74} height={42} rx={8} fill={c.subtle} stroke={c.accent} />
      <text x={43} y={99} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>Visitantes</text>
      <path d="M80 88 C 100 88, 104 46, 124 46" fill="none" stroke={c.line} markerEnd={`url(#${arrow})`} />
      <path d="M80 102 C 100 102, 104 144, 124 144" fill="none" stroke={c.line} markerEnd={`url(#${arrow})`} />
      <text x={86} y={60} textAnchor="middle" fontSize={10} fill={c.muted}>50%</text>
      <text x={86} y={140} textAnchor="middle" fontSize={10} fill={c.muted}>50%</text>
      <rect x={128} y={26} width={86} height={40} rx={8} fill={c.surface} stroke={c.line} />
      <text x={171} y={44} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>Versão A</text>
      <text x={171} y={58} textAnchor="middle" fontSize={9.5} fill={c.muted}>botão cinza</text>
      <rect x={128} y={124} width={86} height={40} rx={8} fill={c.surface} stroke={c.accent} strokeWidth={1.5} />
      <text x={171} y={142} textAnchor="middle" fontSize={11} fontWeight={700} fill={c.fg}>Versão B</text>
      <text x={171} y={156} textAnchor="middle" fontSize={9.5} fill={c.muted}>botão laranja</text>
      <text x={228} y={44} fontSize={12} fontWeight={700} fill={c.fg}>3,1%</text>
      <text x={228} y={58} fontSize={9.5} fill={c.muted}>compram</text>
      <text x={228} y={142} fontSize={12} fontWeight={700} fill={c.success}>4,2%</text>
      <text x={228} y={156} fontSize={9.5} fill={c.success}>compram, vence</text>
    </Svg>
  );
}
