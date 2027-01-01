import type { Metadata } from "next";
import { Suspense } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { PushSettings } from "./push-settings";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = { title: "Configurações | Rumo ao TI" };

export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
      <Card>
        <CardTitle>Lembretes</CardTitle>
        <CardDescription>
          No máximo 3 por dia: 20:00, 21:30 e 23:00. Só chegam se a meta do dia ainda não foi cumprida.
        </CardDescription>
        <div className="mt-4">
          <Suspense fallback={<p className="text-sm text-muted">Carregando</p>}>
            <Push />
          </Suspense>
        </div>
      </Card>
      <Card>
        <CardTitle>Aparência</CardTitle>
        <ThemeToggle className="mt-3" />
      </Card>
      <Card>
        <CardTitle>Conta</CardTitle>
        <Suspense fallback={<CardDescription>Carregando</CardDescription>}>
          <Account />
        </Suspense>
      </Card>
    </main>
  );
}

async function Push() {
  await requireUser();
  // Public by design: the browser needs it to subscribe. The private key never leaves the server.
  return <PushSettings publicKey={process.env.VAPID_PUBLIC_KEY ?? null} />;
}

async function Account() {
  const user = await requireUser();
  return (
    <div className="mt-1 flex items-center justify-between gap-4">
      <p className="truncate text-sm text-muted">{user.email}</p>
      <SignOutButton />
    </div>
  );
}
