"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

/**
 * Only allow redirects to paths inside this site. Without this check,
 * a link like /login?next=https://evil.com would send the user away
 * after login (an "open redirect" vulnerability).
 */
function safeNextPath(next: string | null) {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) {
    return next;
  }
  return "/dashboard";
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(event.currentTarget);

    const { error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    if (error) {
      setLoading(false);
      // Same message for wrong email or wrong password, so an attacker
      // cannot discover which emails exist (user enumeration).
      setError(
        error.status === 429
          ? "Muitas tentativas. Espere um minuto e tente de novo."
          : "Email ou senha incorretos.",
      );
      return;
    }

    // Full page load instead of router.replace: the client router may hold
    // a prefetched copy of the destination from before login (a redirect
    // back to /login), which would leave the user stuck on this page.
    window.location.assign(safeNextPath(searchParams.get("next")));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Input
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={error ?? undefined}
      />
      <Button type="submit" loading={loading}>
        {loading ? "Entrando" : "Entrar"}
      </Button>
    </form>
  );
}
