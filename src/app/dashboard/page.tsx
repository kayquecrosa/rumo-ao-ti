import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = { title: "Painel | Rumo ao TI" };

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-12">
      {/* The session is read at request time, so it streams in behind Suspense. */}
      <Suspense fallback={<p className="text-muted">Carregando seu painel</p>}>
        <Greeting />
      </Suspense>
      <Card>
        <CardTitle>Em construção</CardTitle>
        <CardDescription>
          Aqui vão aparecer sua meta do dia, a sequência e as próximas aulas.
        </CardDescription>
      </Card>
    </main>
  );
}

async function Greeting() {
  const user = await requireUser();
  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Olá, {user.name}</h1>
        <p className="mt-1 text-sm text-muted">{user.email}</p>
      </div>
      <SignOutButton />
    </header>
  );
}
