import { ProgressBar } from "@/components/ui/progress-bar";
import { PASSING_SCORE, PROJECT_CRITERIA, type ProjectGrade } from "@/lib/grading/rules";

export function ProjectGradeView({ grade, checklist }: { grade: ProjectGrade; checklist: string[] }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5">
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{grade.passed ? "Aprovado" : "Ainda não passou"}</span>
        <span className="text-sm text-muted">
          <span className="text-4xl font-black text-accent tabular-nums">{grade.total}</span> de 100, passa com {PASSING_SCORE}
        </span>
      </p>
      {!grade.passed && grade.total >= PASSING_SCORE && (
        <p className="text-sm font-semibold text-danger">A nota já basta, mas falta cumprir toda a lista abaixo.</p>
      )}
      {PROJECT_CRITERIA.map(({ key, label, max }) => (
        <ProgressBar
          key={key}
          label={label}
          value={grade[key]}
          max={max}
          valueText={`${grade[key]} de ${max}`}
          tone={grade.passed ? "success" : "accent"}
        />
      ))}
      <ul className="flex flex-col gap-1 text-sm">
        {checklist.map((item, index) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true" className={grade.checklist[index] ? "text-success" : "text-danger"}>
              {grade.checklist[index] ? "✓" : "✕"}
            </span>
            <span>
              <span className="sr-only">{grade.checklist[index] ? "Atendido: " : "Falta: "}</span>
              {item}
            </span>
          </li>
        ))}
      </ul>
      <p className="leading-relaxed">{grade.feedback}</p>
      {grade.missing.length > 0 && (
        <div>
          <p className="font-bold">O que melhorar</p>
          <ul className="mt-1 list-disc pl-5">
            {grade.missing.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
