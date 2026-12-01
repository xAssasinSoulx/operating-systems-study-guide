import { useState } from "react"
import { Button } from "@/components/ui/button"
import { QuizRunner } from "../components/QuizRunner"
import { questions } from "../data/questions"
import { useProgress } from "../lib/progress"
import { MODULE_IDS, type ModuleId } from "../types"

const SITTINGS = [
  { id: "sprint", label: "Sprint", count: 15, minutes: 20, detail: "Fifteen mixed questions. A warm-up, not the final." },
  { id: "mid", label: "Long sitting", count: 25, minutes: 45, detail: "Twenty-five questions, every chapter represented before any chapter repeats." },
  { id: "final", label: "Boss fight", count: 33, minutes: 75, detail: "Three questions from each module. Closest thing here to a mixed final." },
]

function mix(count: number) {
  const buckets = new Map<ModuleId, typeof questions>()
  for (const id of MODULE_IDS) {
    buckets.set(id, shuffle(questions.filter((q) => q.moduleId === id)))
  }
  const picked = []
  let round = 0
  while (picked.length < count) {
    let grew = false
    for (const id of MODULE_IDS) {
      const item = buckets.get(id)?.[round]
      if (item) {
        picked.push(item)
        grew = true
        if (picked.length === count) break
      }
    }
    if (!grew) break
    round += 1
  }
  return shuffle(picked)
}

function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = copy[i]!
    copy[i] = copy[j]!
    copy[j] = swap
  }
  return copy
}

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
      />
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">Final exam simulator</p>
        <h1 className="font-heading text-4xl">Boss fight</h1>
        <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
          Questions are drawn round-robin across all eleven modules, so deadlock and file systems are not optional extras you can skip by accident. The clock submits the paper when it hits zero. Blank answers are skips. Wrong answers follow the marking mode you leave on.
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
      <div className="grid gap-3 md:grid-cols-3">
        {SITTINGS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="rounded-2xl border bg-card p-4 text-left hover:border-primary"
            onClick={() => {
              setSitting(item)
              setPaper(mix(item.count))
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
