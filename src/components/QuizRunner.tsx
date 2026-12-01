import { useEffect, useRef, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { moduleById } from "../data/modules"
import { useProgress } from "../lib/progress"
import type { Question, ScoringMode } from "../types"
import { CodeBlock } from "./Rich"

type Outcome = "correct" | "wrong" | "skip"

function parseNumber(raw: string) {
  const value = Number(raw.trim().replace(/,/g, ""))
  return Number.isFinite(value) ? value : null
}

function judge(question: Question, choice: number | null, raw: string, skipped: boolean): Outcome {
  if (skipped) return "skip"
  if (question.numeric) {
    const value = parseNumber(raw)
    if (value === null) return "skip"
    const tolerance = question.numeric.tolerance ?? 0.011
    return Math.abs(value - question.numeric.value) <= tolerance + 1e-9 ? "correct" : "wrong"
  }
  if (choice === null) return "skip"
  return choice === question.answer ? "correct" : "wrong"
}

export function formatPoints(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}

export function tally(outcomes: Outcome[], scoring: ScoringMode) {
  const correct = outcomes.filter((item) => item === "correct").length
  const wrong = outcomes.filter((item) => item === "wrong").length
  const skipped = outcomes.filter((item) => item === "skip").length
  const points = scoring === "penalty" ? correct - wrong * 0.5 : correct
  return { correct, wrong, skipped, points, total: outcomes.length }
}

function guessValue(choices: number) {
  return 1 / choices - 0.5 * (1 - 1 / choices)
}

export function QuizRunner({
  title,
  questions,
  mode,
  seconds,
}: {
  title: string
  questions: Question[]
  mode: "practice" | "exam" | "review"
  seconds?: number
}) {
  const { state, recordAnswer, recordExam, setScoring } = useProgress()
  const scoring = state.scoring
  const exam = mode === "exam"
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [raw, setRaw] = useState("")
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))
  const [typed, setTyped] = useState<string[]>(() => questions.map(() => ""))
  const [skipped, setSkipped] = useState<boolean[]>(() => questions.map(() => false))
  const [revealed, setRevealed] = useState<Outcome | null>(null)
  const [practiceOutcomes, setPracticeOutcomes] = useState<(Outcome | null)[]>(() => questions.map(() => null))
  const [done, setDone] = useState(false)
  const [report, setReport] = useState<Outcome[] | null>(null)
  const [left, setLeft] = useState(seconds ?? 0)
  const recorded = useRef(false)

  const question = questions[index]

  function finish() {
    if (recorded.current) return
    recorded.current = true
    if (!exam) {
      setReport(practiceOutcomes.map((item) => item ?? "skip"))
      setDone(true)
      return
    }
    const picks = picked.map((value, i) => (i === index ? choice : value))
    const texts = typed.map((value, i) => (i === index ? raw : value))
    const outcomes = questions.map((item, i) => judge(item, picks[i] ?? null, texts[i] ?? "", skipped[i] ?? false))
    outcomes.forEach((result, i) => recordAnswer(questions[i]!.id, result))
    const scored = tally(outcomes, scoring)
    recordExam({ at: new Date().toISOString(), label: title, scoring, ...scored })
    setReport(outcomes)
    setDone(true)
  }

  useEffect(() => {
    if (!exam || done || !seconds) return
    if (left <= 0) {
      finish()
      return
    }
    const id = window.setTimeout(() => setLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(id)
  }, [left, exam, done, seconds])

  if (questions.length === 0) {
    return (
      <section className="rounded-2xl border bg-card p-6">
        <h1 className="font-heading text-3xl">{title}</h1>
        <p className="mt-2 leading-7 text-muted-foreground">
          The missed deck is empty. Questions you get wrong in the quiz or the boss fight collect here until you answer them correctly.
        </p>
      </section>
    )
  }

  if (done && report) {
    const scored = tally(report, scoring)
    return (
      <section className="space-y-4">
        <header>
          <h1 className="font-heading text-3xl">{exam ? "Sitting complete" : "Set complete"}</h1>
          <p className="mt-2 text-muted-foreground">
            {scoring === "penalty" ? "Penalty mode scores +1 / −0.5 / 0." : "Standard mode scores +1 / 0 / 0."} Blanks count as skips, not wrong answers.
          </p>
        </header>
        <div className="rounded-2xl border bg-card p-5">
          <p className="font-heading text-4xl">
            {formatPoints(scored.points)} <span className="text-2xl text-muted-foreground">/ {scored.total}</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {scored.correct} correct · {scored.wrong} wrong · {scored.skipped} skipped
          </p>
        </div>
        <ol className="space-y-3">
          {questions.map((item, i) => (
            <li key={item.id} className="rounded-xl border bg-card p-4">
              <div className="mb-2 flex flex-wrap gap-2">
                <Badge variant="outline">{moduleById(item.moduleId)?.title}</Badge>
                <Badge variant={report[i] === "correct" ? "secondary" : report[i] === "wrong" ? "destructive" : "outline"}>
                  {report[i]}
                </Badge>
              </div>
              <p className="whitespace-pre-wrap leading-7">{item.prompt}</p>
              {item.code ? <CodeBlock code={item.code} lang="c" /> : null}
              <p className="mt-3 text-sm leading-6">
                <span className="font-semibold">Answer. </span>
                {item.numeric ? `${item.numeric.value}${item.numeric.unit ? ` ${item.numeric.unit}` : ""}` : item.choices?.[item.answer]}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.explanation}</p>
            </li>
          ))}
        </ol>
      </section>
    )
  }

  if (!question) return null
  const checked = revealed !== null
  const live = tally(
    practiceOutcomes.filter((item): item is Outcome => item !== null),
    scoring,
  )

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            {mode === "review" ? "Missed deck" : exam ? "Timed sitting" : "Practice"} · {scoring === "penalty" ? "Negative marking" : "Standard marking"}
          </p>
          <h1 className="font-heading text-3xl">{title}</h1>
        </div>
        <div className="text-right text-sm">
          <p className="text-muted-foreground">
            {index + 1} / {questions.length}
            {exam && seconds ? ` · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : ""}
            {!exam && live.total > 0 ? ` · ${formatPoints(live.points)} / ${live.total}` : ""}
          </p>
          <button
            type="button"
            className="mt-1 text-xs underline-offset-4 hover:underline"
            onClick={() => setScoring(scoring === "penalty" ? "standard" : "penalty")}
          >
            {scoring === "penalty" ? "Negative marking on" : "Negative marking off"}
          </button>
        </div>
      </header>

      {exam ? (
        <div className="flex flex-wrap gap-1" aria-label="Question palette">
          {questions.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`size-8 rounded-md border text-xs ${i === index ? "bg-primary text-primary-foreground" : skipped[i] || picked[i] !== null || typed[i] ? "bg-muted" : ""}`}
              onClick={() => {
                setPicked((prev) => prev.map((value, n) => (n === index ? choice : value)))
                setTyped((prev) => prev.map((value, n) => (n === index ? raw : value)))
                setIndex(i)
                setChoice(picked[i] ?? null)
                setRaw(typed[i] ?? "")
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      ) : null}

      <article className="rounded-2xl border bg-card p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge variant="outline">{moduleById(question.moduleId)?.chapterLabel}</Badge>
          <Badge variant="secondary">{question.kind === "tf" ? "True / false" : question.kind}</Badge>
          <Badge variant="outline">{question.concept}</Badge>
        </div>
        <p className="whitespace-pre-wrap text-lg leading-8">{question.prompt}</p>
        {question.code ? <CodeBlock code={question.code} lang="c" /> : null}

        {question.numeric ? (
          <label className="mt-4 block text-sm">
            Answer{question.numeric.unit ? ` in ${question.numeric.unit}` : ""}
            <Input
              className="mt-1 max-w-xs"
              inputMode="decimal"
              value={raw}
              disabled={checked}
              onChange={(event) => {
                setRaw(event.target.value)
                setSkipped((prev) => prev.map((value, i) => (i === index ? false : value)))
              }}
            />
          </label>
        ) : (
          <div className="mt-4 grid gap-2">
            {question.choices?.map((option, optionIndex) => {
              const selected = choice === optionIndex
              const show = checked
              const right = optionIndex === question.answer
              return (
                <button
                  key={option}
                  type="button"
                  disabled={checked}
                  onClick={() => {
                    setChoice(optionIndex)
                    setSkipped((prev) => prev.map((value, i) => (i === index ? false : value)))
                  }}
                  className={`rounded-xl border px-4 py-3 text-left leading-6 ${
                    show && right
                      ? "border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40"
                      : show && selected
                        ? "border-red-700 bg-red-50 dark:bg-red-950/40"
                        : selected
                          ? "border-primary bg-primary/10"
                          : "hover:bg-muted"
                  }`}
                >
                  <span className="mr-2 font-mono text-xs text-muted-foreground">{String.fromCharCode(65 + optionIndex)}</span>
                  {option}
                </button>
              )
            })}
          </div>
        )}

        {scoring === "penalty" && !checked && question.choices ? (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            A blind guess among {question.choices.length} options is worth {guessValue(question.choices.length).toFixed(2)} marks in penalty mode. Skip unless you can eliminate enough choices to make the expected value positive.
          </p>
        ) : null}

        {checked && revealed ? (
          <div className="mt-4 rounded-xl bg-muted/70 p-4 text-sm leading-6">
            <p className="font-semibold">
              {revealed === "correct" ? "Correct. +1." : revealed === "wrong" ? (scoring === "penalty" ? "Wrong. −0.5." : "Wrong. No mark.") : "Skipped. No mark."}
            </p>
            <p className="mt-2">{question.explanation}</p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {!exam && !checked ? (
            <>
              <Button
                onClick={() => {
                  const result = judge(question, choice, raw, false)
                  if (result === "skip" && !question.numeric && choice === null) return
                  if (result === "skip" && question.numeric && parseNumber(raw) === null) return
                  setRevealed(result)
                  recordAnswer(question.id, result)
                  setPracticeOutcomes((prev) => prev.map((value, i) => (i === index ? result : value)))
                  setSkipped((prev) => prev.map((value, i) => (i === index ? false : value)))
                }}
              >
                Check
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setRevealed("skip")
                  setSkipped((prev) => prev.map((value, i) => (i === index ? true : value)))
                  setPracticeOutcomes((prev) => prev.map((value, i) => (i === index ? "skip" : value)))
                  recordAnswer(question.id, "skip")
                }}
              >
                Skip
              </Button>
            </>
          ) : null}
          {!exam && checked ? (
            <Button
              onClick={() => {
                if (index + 1 >= questions.length) {
                  finish()
                  return
                }
                const following = index + 1
                setIndex(following)
                setChoice(null)
                setRaw("")
                setRevealed(null)
              }}
            >
              {index + 1 >= questions.length ? "Finish" : "Next"}
            </Button>
          ) : null}
          {exam ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  const nextSkipped = skipped.map((value, i) => (i === index ? true : value))
                  setSkipped(nextSkipped)
                  setChoice(null)
                  setRaw("")
                  setPicked((prev) => prev.map((value, i) => (i === index ? null : value)))
                  setTyped((prev) => prev.map((value, i) => (i === index ? "" : value)))
                }}
              >
                Skip
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  if (index > 0) {
                    const previous = index - 1
                    setPicked((prev) => prev.map((value, i) => (i === index ? choice : value)))
                    setTyped((prev) => prev.map((value, i) => (i === index ? raw : value)))
                    setIndex(previous)
                    setChoice(picked[previous] ?? null)
                    setRaw(typed[previous] ?? "")
                  }
                }}
              >
                Back
              </Button>
              <Button
                onClick={() => {
                  if (index + 1 >= questions.length) return
                  const following = index + 1
                  setPicked((prev) => prev.map((value, i) => (i === index ? choice : value)))
                  setTyped((prev) => prev.map((value, i) => (i === index ? raw : value)))
                  setIndex(following)
                  setChoice(picked[following] ?? null)
                  setRaw(typed[following] ?? "")
                }}
              >
                Next
              </Button>
              <Button variant="default" onClick={() => finish()}>
                Submit sitting
              </Button>
            </>
          ) : null}
        </div>
        {exam && skipped[index] ? <p className="mt-3 text-sm text-muted-foreground">Marked as a skip. Choosing an answer clears it.</p> : null}
      </article>
    </section>
  )
}
