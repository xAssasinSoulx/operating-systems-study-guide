import { useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { ArrowRight, Check, ChevronRight, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { EXAM_MODULE_IDS, moduleById } from "../data/modules"
import { workbook, workbookQuestions } from "../data/workbook"
import type { Problem } from "../data/workbook/parts"
import { formats } from "../lib/paper"
import { judge, type Outcome } from "../lib/grade"
import { useProgress } from "../lib/progress"
import { isSelfGraded } from "../types"

const label = (p: Problem) => p.challenge ? "Challenge" : "OSC " + p.id
const marks = { correct: "Correct", partial: "Partial", wrong: "Incorrect", skip: "Unmarked" }

export function WorkbookPage() {
  const { problemId } = useParams()
  const [params] = useSearchParams()
  const { state } = useProgress()
  const selected = params.get("chapter")
  const problem = workbook.find((p) => p.id === problemId)
  const chapters = EXAM_MODULE_IDS.filter((id) => !selected || selected === id)
  if (problem) return <Worksheet key={problem.id} problem={problem} />
  const completed = workbookQuestions.filter((q) => state.results[q.id] === "correct").length
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">EECS 3221 B · Final practice</p>
        <h1 className="font-heading text-4xl">Problem workbook</h1>
        <p className="max-w-3xl leading-7">
          Work through 27 selected exercises from <em>Operating System Concepts</em>, 10th edition, and nine original challenges. Each numbered set uses a paraphrased setup, original solutions and extra follow-up questions. The letters follow this workbook’s order.
        </p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <strong>{completed} / {workbookQuestions.length} parts correct</strong>
          <progress className="h-2 w-48 max-w-full accent-primary" value={completed} max={workbookQuestions.length} aria-label="Workbook progress" />
          <Link className="font-medium text-primary hover:underline" to="/quiz/workbook-missed">Retry missed parts ({workbookQuestions.filter((q) => state.missed.includes(q.id)).length})</Link>
        </div>
      </header>
      <nav className="flex flex-wrap gap-2" aria-label="Workbook chapters">
        <Button size="sm" asChild variant={!selected ? "default" : "outline"}><Link to="/workbook">All chapters</Link></Button>
        {EXAM_MODULE_IDS.map((id) => (
          <Button size="sm" key={id} asChild variant={selected === id ? "default" : "outline"}>
            <Link to={`/workbook?chapter=${id}`}>Ch {id.slice(2)}</Link>
          </Button>
        ))}
      </nav>
      <div className="grid gap-5 lg:grid-cols-2">
        {chapters.map((id) => (
          <section key={id} className="rounded-2xl border bg-card px-4 py-3 sm:px-5">
            <h2 className="mb-3 font-heading text-xl">{id.slice(2)} · {moduleById(id)?.title}</h2>
            <ul className="divide-y">
              {workbook.filter((p) => p.moduleId === id).map((p) => {
                const score = p.questions.filter((q) => state.results[q.id] === "correct").length
                return (
                  <li key={p.id}>
                    <Link to={`/workbook/${p.id}`} className="group flex items-center gap-3 py-3 text-sm hover:text-primary">
                      <span className={`w-20 shrink-0 text-xs font-semibold ${p.challenge ? "text-primary" : "text-muted-foreground"}`}>{label(p)}</span>
                      <span className="flex-1 group-hover:underline">{p.title}</span>
                      <span className="flex items-center gap-1 text-xs tabular-nums">
                        {score === p.questions.length && <Check className="size-3" />} {score}/{p.questions.length}
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function Worksheet({ problem }: { problem: Problem }) {
  const { state } = useProgress()
  const { id, moduleId, questions } = problem
  const next = workbook[workbook.indexOf(problem) + 1]
  const [all, setAll] = useState(false)
  const score = questions.filter((q) => state.results[q.id] === "correct").length
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="space-y-3">
        <div className="flex flex-wrap gap-2 text-sm text-primary print:hidden">
          <Link to="/workbook">Workbook</Link> / <Link to={`/workbook?chapter=${moduleId}`}>{moduleById(moduleId)?.chapterLabel}</Link>
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          {problem.challenge ? "Original challenge" : `OSC 10th ed. · Exercise ${id} with follow-ups`} · {moduleById(moduleId)?.title}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl">{problem.title}</h1>
        <p className="rounded-xl border-l-4 border-primary bg-muted/70 p-4 text-lg leading-8">{problem.setup}</p>
        <details className="text-sm leading-6 print:hidden">
          <summary className="cursor-pointer font-semibold text-primary">Hint for this set</summary>
          <p className="mt-1">{problem.hint}</p>
        </details>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Button size="sm" variant="outline" onClick={() => setAll(!all)}>{all ? "Close solution key" : "Show all solutions"}</Button>
          <Button size="sm" variant="outline" onClick={() => window.print()}><Printer />{all ? "Print with solutions" : "Print blank worksheet"}</Button>
          <span className="text-sm text-muted-foreground sm:ml-auto">{score} / {questions.length} parts correct</span>
        </div>
        <p className="text-sm text-muted-foreground print:hidden">Try each part before checking. Grades save on this browser. Drafts clear when you leave the set.</p>
      </header>
      {questions.map((q, i) => <Part key={q.id} problem={problem} i={i} all={all} />)}
      <div className="flex flex-wrap justify-between gap-3 print:hidden">
        <Button variant="outline" asChild><Link to={`/study/${moduleId}/${problem.section}`}>Review the notes</Link></Button>
        <Button asChild><Link to={next ? `/workbook/${next.id}` : "/workbook"}>{next ? "Next · " + label(next) : "Back to workbook"} <ArrowRight /></Link></Button>
      </div>
    </div>
  )
}

function Part({ problem, i, all }: { problem: Problem; i: number; all: boolean }) {
  const q = problem.questions[i]
  const { recordAnswer, state } = useProgress()
  const [raw, setRaw] = useState("")
  const [choice, setChoice] = useState<number | null>(null)
  const [result, setResult] = useState<Outcome | null>(null)
  const [revealed, setRevealed] = useState(false)
  const self = isSelfGraded(q.kind)
  const letter = String.fromCharCode(65 + i)
  const show = all || revealed
  const previous = state.results[q.id]
  function grade(outcome: Outcome) {
    setResult(outcome)
    setRevealed(true)
    recordAnswer(q.id, outcome)
  }
  return (
    <section className="break-inside-avoid space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <span className="text-primary">Part {letter}</span>
        {formats[q.kind as keyof typeof formats]}
        <span className="ml-auto print:hidden" role="status">{result ? marks[result] : previous ? "Last mark · " + marks[previous] : ""}</span>
      </div>
      <h2 className="font-sans text-base font-semibold leading-7">{problem.parts[i].prompt}</h2>
      {!all && <div className="hidden h-24 print:block" />}
      <div className="space-y-3 print:hidden">
        {self ? (
          <textarea className="min-h-24 w-full rounded-lg border bg-background p-3 font-mono text-sm" aria-label={`Part ${letter} response`}
            placeholder="Write here or work on paper." value={raw} disabled={show} onChange={(e) => setRaw(e.target.value)} />
        ) : q.choices ? (
          <div className="flex gap-2">
            {q.choices.map((option, index) => <Button key={option} aria-pressed={choice === index}
              disabled={show} variant={choice === index ? "default" : "outline"} onClick={() => setChoice(index)}>{option}</Button>)}
          </div>
        ) : (
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <Input aria-label={`Part ${letter} answer`} className="max-w-60" placeholder={q.numeric ? "Number only" : "Your answer"}
              inputMode={q.numeric ? "decimal" : "text"} value={raw} disabled={show} onChange={(e) => setRaw(e.target.value)} />
            {q.numeric?.unit}
          </label>
        )}
        {!show && <div className="flex flex-wrap gap-2">
          {!self && <Button size="sm" disabled={q.choices ? choice === null : !raw.trim()} onClick={() => grade(judge(q, choice, raw, false))}>Check answer</Button>}
          <Button size="sm" variant={self ? "default" : "outline"} onClick={() => setRevealed(true)}>Show solution</Button>
        </div>}
      </div>
      {show && <div className={`space-y-3 rounded-xl bg-muted/70 p-4 text-sm leading-6 ${all ? "" : "print:hidden"}`}>
        <p className="font-semibold text-primary">Worked solution</p>
        {q.model ? <p className={`whitespace-pre-wrap ${["diagram", "code"].includes(q.kind) ? "font-mono" : ""}`}>{q.model}</p>
          : <p className="font-semibold">{q.numeric ? q.numeric.value + " " + q.numeric.unit : q.accepted?.[0] ?? q.choices?.[q.answer]}</p>}
        <p className="whitespace-pre-wrap">{q.explanation}</p>
        {q.rubric && <p><strong>Check your work. </strong>{q.rubric}</p>}
        <div className="flex flex-wrap gap-2 print:hidden">
          {self && !result && (["correct", "partial", "wrong"] as const).map((mark) =>
            <Button key={mark} size="sm" variant={mark === "correct" ? "default" : "outline"} onClick={() => grade(mark)}>{marks[mark]}</Button>)}
          {!all && <Button variant="outline" size="sm" onClick={() => {
            setResult(null)
            setRaw("")
            setChoice(null)
            setRevealed(false)
          }}>Try again</Button>}
        </div>
      </div>}
    </section>
  )
}
