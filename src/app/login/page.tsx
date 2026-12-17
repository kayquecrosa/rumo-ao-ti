import type { Metadata } from "next";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar | Rumo ao TI" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-sm p-6">
        <h1 className="text-2xl font-bold tracking-tight">Entrar</h1>
        <p className="mt-1 mb-6 text-sm text-muted">Acesso pessoal ao Rumo ao TI.</p>
        {/* The form reads ?next= from the URL, which only exists at request time. */}
        <Suspense>
          <LoginForm />
        </Suspense>
      </Card>
    </main>
  );
}
