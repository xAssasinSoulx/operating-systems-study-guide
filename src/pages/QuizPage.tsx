import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { QuizRunner } from "../components/QuizRunner"
import { moduleById, modules } from "../data/modules"
import { questions } from "../data/questions"
import { useProgress } from "../lib/progress"
import type { ModuleId } from "../types"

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

export function QuizHome() {
  const { state, setScoring } = useProgress()
  return (
    <div>
      <h1 className="font-heading text-4xl">Quiz arena</h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
        {questions.length} questions across the eleven modules. Check gives you the explanation immediately. The boss fight hides it until the end.
      </p>
      <div className="mt-4 flex items-center gap-3 text-sm">
        <span>Negative marking</span>
        <Button variant={state.scoring === "penalty" ? "default" : "outline"} size="sm" onClick={() => setScoring(state.scoring === "penalty" ? "standard" : "penalty")}>
          {state.scoring === "penalty" ? "On · +1 / −0.5 / skip 0" : "Off · +1 / 0"}
        </Button>
        <Link to="/quiz/missed" className="underline-offset-4 hover:underline">
          Missed deck ({state.missed.length})
        </Link>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {modules.map((mod) => (
          <Link key={mod.id} to={`/quiz/${mod.id}`} className="rounded-2xl border bg-card p-4 hover:border-primary">
            <p className="text-xs text-muted-foreground">{mod.chapterLabel}</p>
            <p className="font-heading text-xl">{mod.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{questions.filter((q) => q.moduleId === mod.id).length} questions</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function QuizSession() {
  const { moduleId } = useParams()
  const { state } = useProgress()
  const [runId, setRunId] = useState(0)
  const bank = useMemo(() => {
    if (moduleId === "missed") {
      const ids = new Set(state.missed)
      return shuffle(questions.filter((q) => ids.has(q.id)))
    }
    return shuffle(questions.filter((q) => q.moduleId === moduleId))
    // runId lets "try again" reshuffle; missed deck should refresh when the user restarts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, runId])

  if (moduleId !== "missed" && !moduleById(moduleId ?? "")) {
    return <p>Unknown quiz. <Link to="/quiz">Pick a chapter.</Link></p>
  }
  const title = moduleId === "missed" ? "Missed questions" : (moduleById(moduleId ?? "")?.title ?? "Quiz")
  return (
    <div className="space-y-4">
      <QuizRunner key={`${moduleId}-${runId}`} title={title} questions={bank} mode={moduleId === "missed" ? "review" : "practice"} />
      <Button variant="outline" onClick={() => setRunId((n) => n + 1)}>
        Shuffle and restart
      </Button>
    </div>
  )
}

export function isModuleId(value: string | undefined): value is ModuleId {
  return modules.some((mod) => mod.id === value)
}
