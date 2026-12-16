import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { QuizRunner } from "../components/QuizRunner"
import { moduleById, modules } from "../data/modules"
import { questions } from "../data/questions"
import { useProgress } from "../lib/progress"
import { workbookQuestions } from "../data/workbook"
import { finalQuestions } from "../data/questions/final"
import { examQuestions, formats, shuffle } from "../lib/paper"

export function QuizHome() {
  const { state, setScoring } = useProgress()
  return (
    <div>
      <h1 className="font-heading text-4xl">Quiz arena</h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
        {questions.length} questions across the eleven modules. Check gives you the explanation immediately. The boss fight hides it until the end.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        <span>Negative marking</span>
        <Button variant={state.scoring === "penalty" ? "default" : "outline"} size="sm" onClick={() => setScoring(state.scoring === "penalty" ? "standard" : "penalty")}>
          {state.scoring === "penalty" ? "On · +1 / −0.5 / skip 0" : "Off · +1 / 0"}
        </Button>
        <Link to="/quiz/missed" className="underline-offset-4 hover:underline">
          Missed deck ({state.missed.length})
        </Link>
      </div>
      <h2 className="mt-6 font-heading text-2xl">Practice by final format</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {Object.entries(formats).map(([kind, label]) => (
          <Button key={kind} variant="outline" asChild>
            <Link to={`/quiz/format-${kind}`}>{label} · {examQuestions.filter((q) => q.kind === kind).length}</Link>
          </Button>
        ))}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/workbook" className="rounded-2xl border border-primary bg-card p-4">
          <p className="text-xs text-muted-foreground">27 textbook exercises · 9 original challenges</p>
          <p className="font-heading text-xl">Problem workbook</p>
          <p className="mt-1 text-sm text-muted-foreground">{workbookQuestions.length} parts with hints and worked solutions</p>
        </Link>
        <Link to="/quiz/checkup" className="rounded-2xl border border-primary bg-card p-4">
          <p className="text-xs text-muted-foreground">Chapters 1–7, 9 and 10</p>
          <p className="font-heading text-xl">Final review set</p>
          <p className="mt-1 text-sm text-muted-foreground">{finalQuestions.length} review questions across all nine chapters</p>
        </Link>
        {modules.map((mod) => (
          <Link key={mod.id} to={`/quiz/${mod.id}`} className="rounded-2xl border bg-card p-4 hover:border-primary">
            <p className="text-xs text-muted-foreground">{mod.chapterLabel}{mod.onExam ? "" : " · Outside final"}</p>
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
  const format = Object.entries(formats).find(([kind]) => moduleId === "format-" + kind)
  const missed = moduleId === "missed" || moduleId === "final-missed" || moduleId === "workbook-missed"
  const bank = useMemo(() => {
    if (format) return shuffle(examQuestions.filter((q) => q.kind === format[0]))
    if (moduleId === "checkup") return shuffle(finalQuestions)
    if (missed) {
      const ids = new Set(state.missed)
      const pool = moduleId === "workbook-missed" ? workbookQuestions : moduleId === "final-missed" ? examQuestions : questions
      return shuffle(pool.filter((q) => ids.has(q.id)))
    }
    return shuffle(questions.filter((q) => q.moduleId === moduleId))
    // runId lets "try again" reshuffle; missed deck should refresh when the user restarts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, runId])

  if (!format && !missed && moduleId !== "checkup" && !moduleById(moduleId ?? "")) {
    return <p>Unknown quiz. <Link to="/quiz">Pick a chapter.</Link></p>
  }
  const title = format ? format[1] : moduleId === "checkup" ? "Final review set" : missed ? "Missed questions" : (moduleById(moduleId ?? "")?.title ?? "Quiz")
  return (
    <div className="space-y-4">
      <QuizRunner key={`${moduleId}-${runId}`} title={title} questions={bank} mode={missed ? "review" : "practice"} />
      <Button variant="outline" onClick={() => setRunId((n) => n + 1)}>
        Shuffle and restart
      </Button>
    </div>
  )
}
