import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { buildReview } from "@/lib/review/session";
import { requireUser } from "@/lib/session";
import { ReviewPlayer } from "./review-player";

export const metadata: Metadata = { title: "Revisão | Rumo ao TI" };

export default function ReviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 px-4 py-6">
      <Suspense fallback={<p className="text-muted">Separando seus termos</p>}>
        <Review />
      </Suspense>
    </main>
  );
}

async function Review() {
  const user = await requireUser();
  const questions = await buildReview(user.id);
  if (questions.length === 0) {
    return (
      <>
        <h1 className="text-2xl font-bold tracking-tight">Revisão</h1>
        <EmptyState
          title="Nada para revisar ainda"
          description="Cada missão concluída coloca um termo aqui, e ele volta no dia certo para você não esquecer."
          action={<LinkButton href="/trilhas">Escolher uma missão</LinkButton>}
        />
      </>
    );
  }
  return <ReviewPlayer initialQuestions={questions} />;
}
