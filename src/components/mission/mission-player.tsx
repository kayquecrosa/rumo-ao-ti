"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { submitBossAnswer } from "@/app/(mission)/missoes/[slug]/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";
import type { MissionMeta } from "@/lib/content/schema";
import { ANSWER_MAX, ANSWER_MIN, type Grade } from "@/lib/grading/rules";
import type { MissionPosition } from "@/lib/mission-position";
import { maxXpBeforeBoss, XP } from "@/lib/xp";
import { BossResult } from "./boss-result";
import { MockPhone } from "./mock-phone";
import { StartButtons } from "./start-buttons";
import { useSavePosition } from "./use-save-position";

type Feedback = { tone: "ok" | "no" | "info"; title: string; text: string } | null;

const SCREENS = ["intro", "challenge", "concept", "realWorld", "case", "quiz", "boss", "end"] as const;
type Screen = (typeof SCREENS)[number];

/** Same order on the server and in the browser (no hydration mismatch), never the solved order. */
function seededShuffle<T>(items: T[], seed: string): T[] {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    hash = (hash * 1103515245 + 12345) | 0;
    const j = Math.abs(hash) % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.every((item, i) => item === items[i])) result.push(result.shift()!);
  return result;
}

/** Shown before starting, so the learner knows where the studying happens. */
const STEPS = [
  ["Desafio", "você chuta antes de aprender. Errar é normal."],
  ["Estudo", "a explicação, com desenho e exemplo."],
  ["Prática", "um caso real e um jogo rápido."],
  ["Entrevista", "você explica o termo, e a IA corrige."],
];

/** Right or wrong, without depending only on color. */
function Mark({ symbol, text }: { symbol: string; text: string }) {
  return (
    <span className="shrink-0">
      <span aria-hidden="true">{symbol}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs font-extrabold tracking-widest text-on-accent-subtle uppercase">{children}</p>;
}

export function MissionPlayer({
  mission,
  slug,
  saved,
  nextHref,
  diagram,
  details,
}: {
  mission: MissionMeta;
  slug: string;
  saved: Promise<MissionPosition | null>;
  nextHref: string | null;
  diagram: ReactNode;
  details: ReactNode;
}) {
  const [screenIndex, setScreenIndex] = useState(0);
  const [xp, setXp] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [ready, setReady] = useState(true);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const screen: Screen = SCREENS[screenIndex];
  const maxXp = maxXpBeforeBoss(mission.quiz.items.length) + XP.boss + XP.bossFirstTry;

  // Challenge state
  const challenge = mission.challenge;
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState<{ index: number; ok: boolean } | null>(null);
  const shuffled = useMemo(
    () => (mission.challenge.type === "order" ? seededShuffle(mission.challenge.items, slug) : []),
    [mission.challenge, slug],
  );
  const [ordered, setOrdered] = useState<string[]>([]);

  // Real world, quiz and boss state
  const [count, setCount] = useState(0);
  const [realDone, setRealDone] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<"sim" | "nao" | null>(null);
  const [answer, setAnswer] = useState("");
  const [grade, setGrade] = useState<Grade | null>(null);
  const [bossXp, setBossXp] = useState(0);
  const [isReplay, setIsReplay] = useState(false);
  const [isGrading, startGrading] = useTransition();

  // Move keyboard and screen reader focus to the new screen's heading.
  useEffect(() => {
    headingRef.current?.focus();
  }, [screenIndex, quizIndex, grade]);

  function goTo(next: number) {
    setScreenIndex(next);
    setFeedback(null);
    setPicked(null);
    const nextScreen = SCREENS[next];
    setReady(!["challenge", "realWorld", "quiz"].includes(nextScreen));
    window.scrollTo({ top: 0 });
  }

  /** One try only. After a mistake the right answer is shown and the mission goes on, with no XP. */
  function answerChallenge(ok: boolean, why = "") {
    const success = challenge.type === "choice" ? challenge.options.find((option) => option.correct)!.feedback : challenge.success;
    setAnswered(true);
    setReady(true);
    if (ok) {
      setXp((value) => value + XP.challenge);
      setFeedback({ tone: "ok", title: `+${XP.challenge} XP`, text: success });
      return;
    }
    // Content starts the success text with "Isso!", which makes no sense after a mistake.
    setFeedback({ tone: "no", title: "Não foi essa.", text: `${why} ${success.replace(/^Isso! /, "")}`.trim() });
  }

  function finishRealWorld(text: string) {
    if (!realDone) setXp((value) => value + XP.realWorld);
    setRealDone(true);
    setReady(true);
    setFeedback({ tone: "info", title: `+${XP.realWorld} XP`, text });
  }

  function submitAnswer() {
    setFeedback(null);
    startGrading(async () => {
      try {
        const result = await submitBossAnswer({ slug, answer, earnedXp: xp });
        if (!result.ok) {
          setFeedback({ tone: "no", title: "Ainda não corrigi.", text: result.error });
          return;
        }
        setGrade(result.grade);
        window.scrollTo({ top: 0 });
        if (result.grade.passed) {
          setBossXp(result.xp);
          setXp((value) => value + result.xp);
          setIsReplay(!result.isNew);
        }
      } catch {
        // No connection: the answer stays on the screen.
        setFeedback({ tone: "no", title: "Sem conexão.", text: "Sua resposta continua aqui. Tente enviar de novo." });
      }
    });
  }

  const real = mission.realWorld;
  const quizItem = mission.quiz.items[quizIndex];
  const isLastQuiz = quizIndex === mission.quiz.items.length - 1;

  /** A question already answered counts as done, so coming back never gives a second try. */
  function getPositionToSave(): MissionPosition | null {
    const at = (next: MissionPosition["screen"], index = 0) => ({ screen: next, quizIndex: index, xp, answer });
    if (isGrading || grade) return null; // The server already saved the result.
    if (screen === "challenge") return answered ? at("concept") : null;
    if (screen === "realWorld") return at(realDone ? "case" : "realWorld");
    if (screen === "quiz") {
      if (quizAnswer === null) return at("quiz", quizIndex);
      return isLastQuiz ? at("boss") : at("quiz", quizIndex + 1);
    }
    return screen === "intro" || screen === "end" ? null : at(screen);
  }
  useSavePosition(slug, getPositionToSave());

  function resume(position: MissionPosition) {
    setXp(position.xp);
    setAnswer(position.answer);
    setQuizIndex(Math.min(position.quizIndex, mission.quiz.items.length - 1));
    goTo(SCREENS.indexOf(position.screen));
  }

  function handleNext() {
    if (screen === "realWorld" && real.input.type === "counter" && !realDone) {
      if (count === 0) {
        setFeedback({ tone: "no", title: "Conte os toques.", text: "Use o + e o − para marcar quantos foram." });
        return;
      }
      const range = real.input.ranges.find((item) => count <= item.max) ?? real.input.ranges.at(-1)!;
      finishRealWorld(range.feedback);
      return;
    }
    if (screen === "quiz" && !isLastQuiz) {
      setQuizIndex(quizIndex + 1);
      setQuizAnswer(null);
      setFeedback(null);
      setReady(false);
      return;
    }
    if (screen === "boss" && !grade) {
      submitAnswer();
      return;
    }
    if (screen === "boss" && !grade?.passed) {
      setGrade(null); // Back to the question, with the answer still there to improve.
      return;
    }
    if (screenIndex < SCREENS.length - 1) goTo(screenIndex + 1);
  }

  const nextLabel: Record<Screen, string> = {
    intro: "",
    challenge: answered ? "Ver a explicação" : "Responda para continuar",
    concept: "Continuar",
    realWorld: real.input.type === "counter" && !realDone ? "Pronto, contei" : "Continuar",
    case: "Continuar",
    quiz: !ready ? "Responda para continuar" : isLastQuiz ? "Continuar" : "Próxima",
    boss: isGrading ? "Corrigindo" : !grade ? "Enviar resposta" : grade.passed ? "Continuar" : "Tentar de novo",
    end: "",
  };
  const answerTooShort = screen === "boss" && !grade && answer.trim().length < ANSWER_MIN;
  const counterNeedsCheck = screen === "realWorld" && real.input.type === "counter" && !realDone;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="flex items-center gap-3 py-2">
        <Link href="/trilhas" aria-label="Sair da missão" className="flex size-10 items-center justify-center rounded-full text-xl text-muted hover:text-foreground">
          ✕
        </Link>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${(screenIndex / (SCREENS.length - 1)) * 100}%` }}
          />
        </div>
        <p className="min-w-14 text-right text-sm font-extrabold text-accent tabular-nums" aria-live="polite">
          {xp} XP
        </p>
      </div>

      <main className={cn("flex flex-1 flex-col gap-4 pt-5", feedback ? "pb-80" : "pb-48")}>
        {screen === "intro" && (
          <>
            <span className="self-start rounded-full bg-accent-subtle px-3 py-1.5 text-sm font-bold text-on-accent-subtle">
              Missão · {mission.minutes} min · até {maxXp} XP
            </span>
            <h1 ref={headingRef} tabIndex={-1} className="text-3xl leading-tight font-extrabold tracking-tight outline-none">
              {mission.title}
            </h1>
            <ol className="flex flex-col gap-2 text-lg">
              {STEPS.map(([name, text], index) => (
                <li key={name}>
                  <span className="font-bold">
                    {index + 1}. {name}:
                  </span>{" "}
                  {text}
                </li>
              ))}
            </ol>
            <p className="text-sm text-muted">Pode parar quando quiser. O site guarda onde você parou.</p>
            <p className="text-sm text-muted">
              Termo que você vai dominar:{" "}
              <span className="rounded-sm bg-accent-subtle px-1 font-bold text-on-accent-subtle" lang="en">
                {mission.term.term}
              </span>
            </p>
          </>
        )}

        {screen === "challenge" && (
          <>
            <Kicker>Desafio: pode errar</Kicker>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl leading-snug font-bold tracking-tight outline-none">
              {challenge.prompt}
            </h2>

            {challenge.type === "tap" && (
              <MockPhone
                screen={challenge.screen}
                picked={picked}
                answered={answered}
                onTap={(index) => {
                  const ok = !!challenge.screen[index].correct;
                  setPicked({ index, ok });
                  answerChallenge(ok, ok ? "" : "A resposta certa está marcada em verde.");
                }}
              />
            )}

            {challenge.type === "choice" && (
              <div className="flex flex-col gap-3">
                {challenge.options.map((option, index) => {
                  const isRight = answered && !!option.correct;
                  const isWrong = picked?.index === index && !picked.ok;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setPicked({ index, ok: !!option.correct });
                        answerChallenge(!!option.correct, option.correct ? "" : option.feedback);
                      }}
                      className={cn(
                        "flex min-h-14 items-center justify-between gap-3 rounded-lg border-2 bg-surface px-4 py-3 text-left font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                        isRight && "border-success bg-success-subtle text-success",
                        isWrong && "border-danger bg-danger-subtle text-danger",
                        !isRight && !isWrong && "border-border-strong",
                        answered && !isRight && !isWrong && "opacity-50",
                      )}
                    >
                      {option.label}
                      {isRight && <Mark symbol="✓" text="Resposta certa" />}
                      {isWrong && <Mark symbol="✗" text="Sua resposta" />}
                    </button>
                  );
                })}
              </div>
            )}

            {challenge.type === "order" && (
              <div className="flex flex-col gap-3">
                {(answered ? challenge.items : shuffled).map((item, index) => {
                  const position = answered ? index : ordered.indexOf(item);
                  const done = ordered.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={done || answered}
                      onClick={() => {
                        if (item !== challenge.items[ordered.length]) {
                          answerChallenge(false, `Você tocou em "${item}" na posição ${ordered.length + 1}. A ordem certa está na tela.`);
                          return;
                        }
                        const next = [...ordered, item];
                        setOrdered(next);
                        if (next.length === challenge.items.length) answerChallenge(true);
                      }}
                      className={cn(
                        "flex min-h-14 items-center gap-3 rounded-lg border-2 px-4 py-3 text-left font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                        done ? "border-success bg-success-subtle text-success" : "border-border-strong bg-surface",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold",
                          done ? "bg-success text-on-accent" : "border border-border-strong text-muted",
                        )}
                      >
                        {position >= 0 ? position + 1 : ""}
                      </span>
                      {item}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {screen === "concept" && (
          <>
            <Kicker>Estudo: a explicação</Kicker>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
              Isso tem nome:{" "}
              <span className="rounded-sm bg-accent-subtle px-1 text-on-accent-subtle" lang="en">
                {mission.term.term}
              </span>
            </h2>
            <p className="text-lg leading-relaxed">{mission.concept.text}</p>
            {mission.concept.highlight && (
              <div className="rounded-lg border border-border bg-surface p-4 text-lg leading-relaxed font-semibold">
                {mission.concept.highlight}
              </div>
            )}
            {diagram}
            <details className="rounded-lg border border-border bg-surface p-4">
              <summary className="cursor-pointer font-semibold text-on-accent-subtle outline-focus-ring focus-visible:outline-2">
                Estudar a fundo: por que existe, quando e como usar
              </summary>
              <div className="mt-3">{details}</div>
            </details>
          </>
        )}

        {screen === "realWorld" && (
          <>
            <Kicker>Missão no mundo real</Kicker>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl leading-snug font-bold tracking-tight outline-none">
              {real.prompt}
            </h2>
            {real.detail && <p className="text-lg">{real.detail}</p>}

            {real.input.type === "counter" && (
              <div className="flex flex-col items-center gap-2 py-4">
                <div className="flex items-center gap-6" role="group" aria-label={real.input.unit}>
                  <button
                    type="button"
                    aria-label="Menos um"
                    disabled={realDone}
                    onClick={() => setCount(Math.max(0, count - 1))}
                    className="size-16 rounded-full border-2 border-border-strong bg-surface text-3xl font-bold outline-focus-ring focus-visible:outline-2 disabled:opacity-50"
                  >
                    −
                  </button>
                  <output aria-live="polite" className="min-w-20 text-center text-5xl font-extrabold tabular-nums">
                    {count}
                  </output>
                  <button
                    type="button"
                    aria-label="Mais um"
                    disabled={realDone}
                    onClick={() => setCount(Math.min(99, count + 1))}
                    className="size-16 rounded-full border-2 border-border-strong bg-surface text-3xl font-bold outline-focus-ring focus-visible:outline-2 disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
                <p className="text-sm text-muted">{real.input.unit}</p>
              </div>
            )}

            {real.input.type === "choice" && (
              <div className="flex flex-col gap-3">
                {real.input.options.map((option, index) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => {
                      setPicked({ index, ok: true });
                      finishRealWorld(option.feedback);
                    }}
                    className={cn(
                      "min-h-14 rounded-lg border-2 bg-surface px-4 py-3 text-left font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                      realDone && picked?.index === index ? "border-accent bg-accent-subtle" : "border-border-strong",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}

            {real.input.type === "done" && !realDone && (
              <Button variant="secondary" onClick={() => finishRealWorld(real.input.type === "done" ? real.input.feedback : "")}>
                {real.input.button}
              </Button>
            )}
          </>
        )}

        {screen === "case" && (
          <>
            <Kicker>Caso real</Kicker>
            <p className="text-4xl leading-none font-black tracking-tight text-accent">{mission.case.headline}</p>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
              {mission.case.title}
            </h2>
            <p className="text-lg leading-relaxed">{mission.case.story}</p>
            <p className="text-sm text-muted">
              Fonte:{" "}
              {mission.case.source.url ? (
                <a href={mission.case.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                  {mission.case.source.name}
                </a>
              ) : (
                mission.case.source.name
              )}
            </p>
          </>
        )}

        {screen === "quiz" && quizItem && (
          <>
            <Kicker>Jogo rápido</Kicker>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
              {mission.quiz.question}
            </h2>
            <div className="rounded-lg border border-border bg-surface p-4">
              <p className="text-sm font-bold text-muted">
                {quizIndex + 1} de {mission.quiz.items.length}
              </p>
              <p className="mt-1 text-xl leading-snug font-bold">{quizItem.statement}</p>
            </div>
            <div className="flex gap-3">
              {(["sim", "nao"] as const).map((answer) => {
                const isPicked = quizAnswer === answer;
                const right = answer === quizItem.answer;
                return (
                  <button
                    key={answer}
                    type="button"
                    disabled={quizAnswer !== null}
                    onClick={() => {
                      setQuizAnswer(answer);
                      if (right) setXp((value) => value + XP.quizItem);
                      setFeedback({
                        tone: right ? "ok" : "no",
                        title: right ? `Certo! +${XP.quizItem} XP` : "Não exatamente.",
                        text: quizItem.why,
                      });
                      setReady(true);
                    }}
                    className={cn(
                      "h-14 flex-1 rounded-lg border-2 bg-surface text-lg font-extrabold outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
                      isPicked && right && "border-success bg-success-subtle text-success",
                      isPicked && !right && "border-danger bg-danger-subtle text-danger",
                      !isPicked && "border-border-strong",
                    )}
                  >
                    {answer === "sim" ? "Sim" : "Não"}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {screen === "boss" && !grade && (
          <>
            <Kicker>Chefão: a entrevista</Kicker>
            <div className="rounded-lg border-2 border-accent bg-surface p-4">
              <p className="text-sm text-muted">O entrevistador pergunta:</p>
              <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-xl leading-snug font-bold outline-none">
                {mission.boss.question}
              </h2>
            </div>
            <p>
              Tente usar:{" "}
              {mission.boss.mustMention.map((term, i) => (
                <span key={term}>
                  <span className="font-semibold" lang="en">
                    {term}
                  </span>
                  {i < mission.boss.mustMention.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
            <Textarea
              label="Sua resposta"
              hint="Prefere falar? Toque no microfone do teclado. Duas ou três frases bastam, com um exemplo."
              value={answer}
              maxLength={ANSWER_MAX}
              disabled={isGrading}
              onChange={(event) => setAnswer(event.target.value)}
            />
          </>
        )}

        {screen === "boss" && grade && (
          <>
            <Kicker>Chefão: resultado</Kicker>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
              {grade.passed ? `Você passou${bossXp > XP.boss ? " de primeira" : ""}! +${bossXp} XP` : "Ainda não foi desta vez."}
            </h2>
            <BossResult grade={grade} modelAnswer={mission.boss.modelAnswer} />
          </>
        )}

        {screen === "end" && (
          <div className="flex flex-col items-center gap-4 pt-6 text-center">
            <p className="text-5xl" aria-hidden="true">
              🏆
            </p>
            <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none">
              Missão concluída!
            </h1>
            <div className="grid w-full grid-cols-3 gap-3">
              {[
                [`${xp}`, "XP"],
                [`${mission.minutes} min`, "de estudo"],
                ["1", "termo novo"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-lg border border-border bg-surface p-3">
                  <p className="text-2xl font-extrabold text-accent">{value}</p>
                  <p className="text-sm text-muted">{label}</p>
                </div>
              ))}
            </div>
            <p className="text-lg">
              Agora você sabe explicar{" "}
              <span className="rounded-sm bg-accent-subtle px-1 font-bold text-on-accent-subtle" lang="en">
                {mission.term.term}
              </span>{" "}
              com um exemplo seu. O termo já entrou na sua revisão diária.
            </p>
            {isReplay && <p className="text-sm text-muted">Você já tinha concluído esta missão, então o XP não soma de novo.</p>}
          </div>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-lg flex-col gap-3">
          {feedback && (
            <div
              role="status"
              className={cn(
                "rounded-lg px-4 py-3 leading-snug",
                feedback.tone === "ok" && "bg-success-subtle text-success",
                feedback.tone === "no" && "bg-danger-subtle text-danger",
                feedback.tone === "info" && "bg-accent-subtle text-on-accent-subtle",
              )}
            >
              <p className="font-extrabold">{feedback.title}</p>
              <p className="text-sm">{feedback.text}</p>
            </div>
          )}
          {screen === "end" ? (
            <div className="flex gap-3">
              <Link
                href="/trilhas"
                className="inline-flex h-12 flex-1 items-center justify-center rounded-md border border-border-strong bg-surface font-semibold outline-focus-ring focus-visible:outline-2"
              >
                Trilhas
              </Link>
              {nextHref && (
                <Link
                  href={nextHref}
                  className="inline-flex h-12 flex-1 items-center justify-center rounded-md bg-accent font-bold text-on-accent outline-focus-ring hover:bg-accent-hover focus-visible:outline-2"
                >
                  Próxima missão
                </Link>
              )}
            </div>
          ) : screen === "intro" ? (
            <Suspense
              fallback={
                <Button className="h-12 text-lg" loading>
                  Começar
                </Button>
              }
            >
              <StartButtons saved={saved} onStart={handleNext} onResume={resume} />
            </Suspense>
          ) : (
            <Button className="h-12 text-lg" disabled={(!ready && !counterNeedsCheck) || answerTooShort} loading={isGrading} onClick={handleNext}>
              {nextLabel[screen]}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
