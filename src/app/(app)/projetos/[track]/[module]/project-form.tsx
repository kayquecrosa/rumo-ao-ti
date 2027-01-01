"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CASE_FIELD_MAX, CASE_FIELD_MIN, CASE_FIELDS, type CaseField } from "@/lib/grading/rules";
import { submitProject } from "./actions";

type Values = Record<CaseField, string> & { link: string; isPublic: boolean };

export function ProjectForm({ projectKey, initial }: { projectKey: string; initial: Values }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const set = (key: keyof Values, value: string | boolean) => setValues((current) => ({ ...current, [key]: value }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const result = await submitProject({ projectKey, ...values });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        window.scrollTo({ top: 0 });
        router.refresh(); // The page shows the saved grade.
      } catch {
        setError("Sem conexão. Seu texto continua aqui. Tente enviar de novo.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Seu estudo de caso</h2>
        <p className="mt-1 text-sm text-muted">
          A IA corrige pelo texto e não abre o link, então conte aqui o que importa. Entre {CASE_FIELD_MIN} e {CASE_FIELD_MAX}{" "}
          caracteres em cada parte.
        </p>
      </div>
      <Input
        label="Link do projeto"
        type="url"
        inputMode="url"
        placeholder="https://"
        required
        disabled={isPending}
        value={values.link}
        onChange={(event) => set("link", event.target.value)}
      />
      {CASE_FIELDS.map(({ key, label, hint }) => (
        <Textarea
          key={key}
          label={label}
          hint={hint}
          required
          minLength={CASE_FIELD_MIN}
          maxLength={CASE_FIELD_MAX}
          disabled={isPending}
          value={values[key]}
          onChange={(event) => set(key, event.target.value)}
        />
      ))}
      <label className="flex min-h-11 items-start gap-3">
        <input
          type="checkbox"
          checked={values.isPublic}
          disabled={isPending}
          onChange={(event) => set("isPublic", event.target.checked)}
          className="mt-1 size-5 accent-accent"
        />
        <span>
          <span className="font-semibold">Mostrar na página pública quando for aprovado</span>
          <span className="block text-sm text-muted">Qualquer pessoa vai poder ler. Não coloque nome nem dado de cliente.</span>
        </span>
      </label>
      <p role="status" className="font-semibold text-danger empty:hidden">
        {error}
      </p>
      <Button type="submit" className="h-12 text-lg" loading={isPending}>
        {isPending ? "Corrigindo" : "Enviar para correção"}
      </Button>
    </form>
  );
}
