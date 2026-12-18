import type { Metadata } from "next";
import { getGlossary } from "@/lib/content";
import { GlossaryList } from "./glossary-list";

export const metadata: Metadata = { title: "Glossário | Rumo ao TI" };

export default function GlossaryPage() {
  const entries = getGlossary();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Glossário</h1>
        <p className="mt-1 text-muted">
          Todos os termos das missões, com o porquê, o quando, o como e um exemplo. Os termos ficam em inglês, como são cobrados
          em entrevista.
        </p>
      </header>
      <GlossaryList entries={entries} />
    </main>
  );
}
