import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle, EmptyState } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: "Design system | Rumo ao TI",
  description: "Tokens e componentes do Rumo ao TI.",
};

const colors = [
  { token: "background", use: "Fundo da página" },
  { token: "surface", use: "Fundo de cards e campos" },
  { token: "foreground", use: "Texto principal" },
  { token: "muted", use: "Texto secundário" },
  { token: "border", use: "Bordas decorativas" },
  { token: "border-strong", use: "Bordas de controles (3:1)" },
  { token: "accent", use: "Marca, ações principais" },
  { token: "accent-subtle", use: "Fundo de destaque suave" },
  { token: "streak", use: "Sequência de dias" },
  { token: "success", use: "Aprovado, meta cumprida" },
  { token: "danger", use: "Erro, reprovado" },
];

const typeScale = [
  { cls: "text-5xl", px: "61px" },
  { cls: "text-4xl", px: "49px" },
  { cls: "text-3xl", px: "39px" },
  { cls: "text-2xl", px: "31px" },
  { cls: "text-xl", px: "25px" },
  { cls: "text-lg", px: "20px" },
  { cls: "text-md", px: "16px" },
  { cls: "text-sm", px: "14px" },
  { cls: "text-xs", px: "12px" },
];

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-border pt-8">
      <div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <p className="mt-1 max-w-2xl text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="font-mono text-xs text-muted">{name}</span>
      {children}
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12">
      <header>
        <Badge tone="accent">Design system</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Rumo ao TI</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted">
          Os design tokens e os componentes da plataforma. Todos os pares de texto e fundo passam no
          WCAG AA, nos modos claro e escuro.
        </p>
        <ThemeToggle className="mt-6" />
      </header>

      <Section
        title="Cores"
        description="Semantic tokens: cada cor tem uma função, não um nome de tom. O modo escuro troca os valores e os componentes não mudam."
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {colors.map(({ token, use }) => (
            <li key={token} className="overflow-hidden rounded-md border border-border bg-surface">
              <div className="h-14 border-b border-border" style={{ background: `var(--${token})` }} />
              <div className="p-2.5">
                <p className="font-mono text-xs font-semibold">{token}</p>
                <p className="text-xs text-muted">{use}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Tipografia"
        description="Inter com escala modular Major Third: cada tamanho é o anterior vezes 1.25."
      >
        <div className="flex flex-col gap-3">
          {typeScale.map(({ cls, px }) => (
            <div key={cls} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="w-32 shrink-0 font-mono text-xs text-muted">
                {cls} · {px}
              </span>
              <span className={`${cls} font-semibold tracking-tight`}>Design token</span>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Button"
        description="Variantes para cada nível de importância da ação. Altura de 44px, o alvo de toque mínimo recomendado pela Apple. Passe o mouse para ver o hover e use Tab para ver o focus-visible."
      >
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button size="sm">Small</Button>
        </div>
        <div className="flex flex-wrap gap-6">
          <State name="default"><Button>Começar aula</Button></State>
          <State name="disabled"><Button disabled>Começar aula</Button></State>
          <State name="loading"><Button loading>Corrigindo</Button></State>
        </div>
      </Section>

      <Section
        title="Input"
        description="Sempre com label visível (placeholder não é label). Dica e erro são ligados ao campo com aria-describedby, e o erro usa ícone e texto, nunca só cor."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Input label="Default" placeholder="Explique o que é um design token" hint="Responda com suas palavras." />
          <Input label="Disabled" placeholder="Campo bloqueado" disabled />
          <Input label="Error" defaultValue="Uma cor" error="Faltou mencionar single source of truth." />
        </div>
      </Section>

      <Section
        title="ProgressBar"
        description="Usa role=progressbar com aria-valuenow, então o leitor de tela anuncia o progresso. Verde só quando a meta é cumprida."
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <ProgressBar label="Empty" value={0} max={30} valueText="0 de 30 min" />
          <ProgressBar label="Em andamento" value={12} max={30} valueText="12 de 30 min" />
          <ProgressBar label="Meta cumprida" value={30} max={30} valueText="30 de 30 min" tone="success" />
          <ProgressBar label="Loading" />
        </div>
      </Section>

      <Section
        title="Badge"
        description="Rótulos curtos de status. O texto sempre diz o status, a cor só reforça."
      >
        <div className="flex flex-wrap gap-3">
          <Badge>Neutral</Badge>
          <Badge tone="accent">🔥 9 dias</Badge>
          <Badge tone="success">Aprovado · 82</Badge>
          <Badge tone="danger">Reprovado · 54</Badge>
        </div>
      </Section>

      <Section
        title="Card"
        description="Container de conteúdo. O empty state explica o que vai aparecer ali e oferece a próxima ação."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <div className="flex items-start justify-between gap-2">
              <CardTitle>Meta de hoje</CardTitle>
              <Badge tone="accent">🔥 9 dias</Badge>
            </div>
            <CardDescription>Estude 30 minutos e revise os flashcards.</CardDescription>
            <ProgressBar className="mt-4" label="Tempo ativo" value={12} max={30} valueText="12 de 30 min" />
          </Card>
          <Card>
            <CardTitle>Aulas concluídas</CardTitle>
            <div className="mt-4">
              <EmptyState
                title="Nenhuma aula ainda"
                description="Quando você passar no exercício de uma aula, ela aparece aqui."
                action={<Button size="sm">Ver trilhas</Button>}
              />
            </div>
          </Card>
        </div>
      </Section>
    </main>
  );
}
