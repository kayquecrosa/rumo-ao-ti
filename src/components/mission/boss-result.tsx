import { ProgressBar } from "@/components/ui/progress-bar";
import { CRITERIA, PASSING_SCORE, type Grade } from "@/lib/grading/rules";

/** The interviewer's feedback: score per criterion, what was missing and a model answer. */
export function BossResult({ grade, modelAnswer }: { grade: Grade; modelAnswer: string }) {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4">
        <p className="flex items-baseline justify-between gap-3">
          <span className="font-semibold">Sua nota</span>
          <span className="text-sm text-muted">
            <span className="text-4xl font-black text-accent tabular-nums">{grade.total}</span> de 100, passa com {PASSING_SCORE}
          </span>
        </p>
        {CRITERIA.map(({ key, label, max }) => (
          <ProgressBar
            key={key}
            label={label}
            value={grade[key]}
            max={max}
            valueText={`${grade[key]} de ${max}`}
            tone={grade.passed ? "success" : "accent"}
          />
        ))}
      </div>
      <p className="text-lg leading-relaxed">{grade.feedback}</p>
      {grade.missing.length > 0 && (
        <div>
          <p className="font-bold">O que faltou</p>
          <ul className="mt-1 list-disc pl-5">
            {grade.missing.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      <details className="rounded-lg border border-border bg-surface p-4">
        <summary className="cursor-pointer font-semibold text-on-accent-subtle outline-focus-ring focus-visible:outline-2">
          Comparar com uma resposta modelo
        </summary>
        <p className="mt-3 text-lg leading-relaxed">{modelAnswer}</p>
      </details>
    </>
  );
}
