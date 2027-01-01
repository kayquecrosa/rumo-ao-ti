import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { CERTIFICATIONS, type CertificationStatus } from "@/lib/certifications";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { StatusPicker } from "./status-picker";

export const metadata: Metadata = { title: "Certificações | Rumo ao TI" };

export default function CertificationsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Certificações</h1>
        <p className="mt-1 text-muted">Cursos de fora que somam no currículo. Marque em que pé está cada um.</p>
      </header>
      <Suspense fallback={<p className="text-muted">Carregando</p>}>
        <List />
      </Suspense>
    </main>
  );
}

async function List() {
  const user = await requireUser();
  const rows = await db.certificationProgress.findMany({ where: { userId: user.id } });
  const status = new Map(rows.map((row) => [row.slug, row.status as CertificationStatus]));
  return CERTIFICATIONS.map((item) => (
    <Card key={item.slug}>
      <CardTitle>{item.title}</CardTitle>
      <CardDescription>{item.detail}</CardDescription>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <StatusPicker slug={item.slug} title={item.title} initial={status.get(item.slug) ?? "todo"} />
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center font-semibold text-on-accent-subtle underline underline-offset-2 outline-focus-ring focus-visible:outline-2"
        >
          Abrir página
        </a>
      </div>
    </Card>
  ));
}
