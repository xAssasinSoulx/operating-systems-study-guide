import { useState } from "react"
import { Button } from "@/components/ui/button"
import { QuizRunner } from "../components/QuizRunner"
import { questions } from "../data/questions"
import { useProgress } from "../lib/progress"
import { formatPaper, mix } from "../lib/paper"

const SITTINGS = [
  { id: "format", label: "Seven-format mock", count: 16, minutes: 60, detail: "All nine chapters. Four calculations and two each of true/false, fill-in, short answer, long answer, diagrams and pseudo C." },
  { id: "sprint", label: "Sprint", count: 15, minutes: 20, detail: "Fifteen mixed questions from the posted coverage." },
  { id: "mid", label: "Long sitting", count: 24, minutes: 45, detail: "Two or three questions per covered chapter in random order." },
  { id: "final", label: "Boss fight", count: 27, minutes: 75, detail: "Three questions from each of chapters 1–7, 9, and 10." },
]

export function ExamPage() {
  const { state, setScoring } = useProgress()
  const [sitting, setSitting] = useState<(typeof SITTINGS)[number] | null>(null)
  const [paper, setPaper] = useState<typeof questions | null>(null)

  if (sitting && paper) {
    return (
      <QuizRunner
        title={sitting.label}
        questions={paper}
        mode="exam"
        seconds={sitting.minutes * 60}
        onExit={() => setSitting(null)}
      />
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">Final exam simulator</p>
        <h1 className="font-heading text-4xl">Boss fight</h1>
        <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
          The posted final covers OSC chapters 1–7 and 9–10 only, through the Monday 7 December lecture. Chapter 6 liveness and Chapter 7 deadlock examples remain in scope. These timings, weights and penalties are practice choices. The notice allows other question types too. The seven-format mock mixes true/false, fill-in-the-blank, short and long answers, calculations, diagrams, and pseudo C. Short, long, diagram, and code answers are self-graded against a model and a rubric after you submit. The clock submits the paper at zero. Blanks are skips.
        </p>
      </header>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
        <div>
          <p className="font-medium">Negative marking</p>
          <p className="text-sm text-muted-foreground">+1 correct, −0.5 wrong, 0 skip. Blind guessing on four options is worth −0.125.</p>
        </div>
        <Button className="ml-auto" variant={state.scoring === "penalty" ? "default" : "outline"} onClick={() => setScoring(state.scoring === "penalty" ? "standard" : "penalty")}>
          {state.scoring === "penalty" ? "Penalty mode on" : "Standard mode on"}
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {SITTINGS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="rounded-2xl border bg-card p-4 text-left hover:border-primary"
            onClick={() => {
              setSitting(item)
              setPaper(item.id === "format" ? formatPaper() : mix(item.count))
            }}
          >
            <p className="font-heading text-2xl">{item.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{item.count} questions · {item.minutes} minutes</p>
            <p className="mt-3 text-sm leading-6">{item.detail}</p>
          </button>
        ))}
      </div>
      {state.exams.length > 0 ? (
        <section>
          <h2 className="font-heading text-2xl">Recent sittings</h2>
          <ul className="mt-3 space-y-2">
            {state.exams.map((exam) => (
              <li key={exam.at} className="rounded-xl border px-4 py-3 text-sm">
                {exam.label} · {exam.points} / {exam.total} · {exam.scoring === "penalty" ? "penalty" : "standard"} · {new Date(exam.at).toLocaleString()}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
