import { useEffect, useEffectEvent, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { moduleById } from "../data/modules"
import { formatPoints, judge, tally, type Outcome } from "../lib/grade"
import { useProgress } from "../lib/progress"
import { isSelfGraded, type Question } from "../types"
import { CodeBlock } from "./Rich"

function guessValue(choices: number) {
  return 1 / choices - 0.5 * (1 - 1 / choices)
}

export function QuizRunner({
  title,
  questions,
  mode,
  seconds,
  onExit,
}: {
  title: string
  questions: Question[]
  mode: "practice" | "exam" | "review"
  seconds?: number
  onExit?: () => void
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
  const [showModel, setShowModel] = useState(false)
  const selfRecorded = useRef<Set<string>>(new Set())
  const [practiceOutcomes, setPracticeOutcomes] = useState<(Outcome | null)[]>(() => questions.map(() => null))
  const [done, setDone] = useState(false)
  const [report, setReport] = useState<Outcome[] | null>(null)
  const [left, setLeft] = useState(seconds ?? 0)
  const submittedAt = useRef("")
  const [deadline] = useState(() => Date.now() + (seconds ?? 0) * 1000)
  const recorded = useRef(false)

  const question = questions[index]

  function finish() {
    if (recorded.current) return
    recorded.current = true
    window.scrollTo(0, 0)
    const picks = picked.map((value, i) => (i === index ? choice : value))
    const texts = typed.map((value, i) => (i === index ? raw : value))
    setPicked(picks)
    setTyped(texts)
    if (!exam) {
      setReport(practiceOutcomes.map((item) => item ?? "skip"))
      setDone(true)
      return
    }
    const outcomes = questions.map((item, i) => judge(item, picks[i] ?? null, texts[i] ?? "", skipped[i] ?? false))
    outcomes.forEach((result, i) => {
      if (isSelfGraded(questions[i]!.kind)) return
      recordAnswer(questions[i]!.id, result)
    })
    const scored = tally(outcomes, scoring)
    submittedAt.current = new Date().toISOString()
    recordExam({ at: submittedAt.current, label: title, scoring, ...scored })
    setReport(outcomes)
    setDone(true)
  }

  const submitOnTimeout = useEffectEvent(finish)
  useEffect(() => {
    if (!exam || done || !seconds) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining === 0) submitOnTimeout()
    }
    const id = window.setInterval(tick, 1000)
    document.addEventListener("visibilitychange", tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [deadline, exam, done, seconds])

  function markReport(i: number, mark: Outcome) {
    const id = questions[i]?.id
    if (!id || selfRecorded.current.has(id)) return
    selfRecorded.current.add(id)
    recordAnswer(id, mark)
    const revised = report!.map((value, n) => (n === i ? mark : value))
    setReport(revised)
    recordExam({ at: submittedAt.current, label: title, scoring, ...tally(revised, scoring) })
  }

  if (questions.length === 0) {
    return (
      <section className="rounded-2xl border bg-card p-6">
        <h1 className="font-heading text-3xl">{title}</h1>
        <p className="mt-2 leading-7 text-muted-foreground">
          No missed questions in this set. Wrong and partial answers stay here until you answer them correctly.
        </p>
      </section>
    )
  }

  if (done && report) {
    const scored = tally(report, scoring)
    const pending = (i: number) => exam && isSelfGraded(questions[i].kind) && typed[i].trim() && !skipped[i] && report[i] === "skip"
    const unmarked = report.filter((_, i) => pending(i)).length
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
            {scored.correct} full · {scored.partial} half · {scored.wrong} wrong · {scored.skipped - unmarked} skipped · {unmarked} awaiting self-grade
          </p>
        </div>
        {unmarked > 0 && <p className="text-sm font-medium">Provisional score. Compare your written answers below with the rubrics. Each mark updates your history.</p>}
        <div className="flex flex-wrap gap-3">
          {onExit && <Button onClick={onExit}>Back to exam history</Button>}
          <Button asChild variant="outline"><Link to="/quiz/missed">Review missed questions</Link></Button>
        </div>
        <ol className="space-y-3">
          {questions.map((item, i) => (
            <li key={item.id} className="rounded-xl border bg-card p-4">
              <div className="mb-2 flex flex-wrap gap-2">
                <Badge variant="outline">{moduleById(item.moduleId)?.title}</Badge>
                <Badge variant={report[i] === "correct" ? "secondary" : report[i] === "wrong" ? "destructive" : "outline"}>
                  {pending(i) ? "Self-grade" : report[i]}
                </Badge>
              </div>
              <p className="whitespace-pre-wrap leading-7">{item.prompt}</p>
              {item.code ? <CodeBlock code={item.code} lang="c" /> : null}
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6"><strong>Your answer · </strong>
                {skipped[i] ? "Skipped" : picked[i] != null ? item.choices?.[picked[i]] : typed[i].trim() || "Blank"}
              </p>
              {isSelfGraded(item.kind) ? (
                <ModelBlock question={item} />
              ) : (
                <p className="mt-3 text-sm leading-6">
                  <span className="font-semibold">Answer. </span>
                  {item.kind === "blank"
                    ? item.accepted?.[0]
                    : item.numeric
                      ? `${item.numeric.value}${item.numeric.unit ? ` ${item.numeric.unit}` : ""}`
                      : item.choices?.[item.answer]}
                </p>
              )}
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{item.explanation}</p>
              <Link className="text-sm text-primary hover:underline" to={item.problemId ? `/workbook/${item.problemId}` : `/study/${item.moduleId}`}>
                {item.problemId ? "Open the complete problem" : `Review ${item.concept} in ${moduleById(item.moduleId)?.chapterLabel}`}
              </Link>
              {pending(i) ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => markReport(i, "correct")}>Full mark</Button>
                  <Button size="sm" variant="outline" onClick={() => markReport(i, "partial")}>Half mark</Button>
                  <Button size="sm" variant="outline" onClick={() => markReport(i, "wrong")}>{scoring === "penalty" ? "Wrong (−0.5)" : "No mark"}</Button>
                </div>
              ) : null}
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
          {!exam && <button
            type="button"
            className="mt-1 text-xs underline-offset-4 hover:underline"
            onClick={() => setScoring(scoring === "penalty" ? "standard" : "penalty")}
          >
            {scoring === "penalty" ? "Negative marking on" : "Negative marking off"}
          </button>}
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
                if (i === index) return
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
          {checked && <Badge variant="outline">{question.concept}</Badge>}
        </div>
        <p className="whitespace-pre-wrap text-lg leading-8">{question.prompt}</p>
        {question.code ? <CodeBlock code={question.code} lang="c" /> : null}

        {question.kind === "calc" || question.kind === "blank" ? (
          <label className="mt-4 block text-sm">
            {question.kind === "blank" ? "Fill in the blank" : `Answer${question.numeric?.unit ? ` in ${question.numeric.unit}` : ""}`}
            <Input
              className="mt-1 max-w-md"
              inputMode={question.kind === "calc" ? "decimal" : "text"}
              value={raw}
              disabled={checked}
              onChange={(event) => {
                setRaw(event.target.value)
                setSkipped((prev) => prev.map((value, i) => (i === index ? false : value)))
              }}
            />
          </label>
        ) : isSelfGraded(question.kind) ? (
          <label className="mt-4 block text-sm">
            Your answer · compare with the model after {exam ? "submission" : "revealing it"}. For work on paper, type “on paper”.
            <textarea
              className="mt-1 min-h-28 w-full rounded-lg border bg-transparent px-3 py-2 text-sm"
              value={raw}
              disabled={checked || showModel}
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

        {(checked || showModel) && isSelfGraded(question.kind) && <ModelBlock question={question} />}
        {checked && (question.numeric || question.accepted) && (
          <p className="mt-3 font-medium">Answer · {question.numeric ? [question.numeric.value, question.numeric.unit].join(" ") : question.accepted?.[0]}</p>
        )}
        {checked && revealed ? (
          <div className="mt-4 rounded-xl bg-muted/70 p-4 text-sm leading-6">
            <p className="font-semibold">
              {revealed === "correct"
                ? "Full mark. +1."
                : revealed === "partial"
                  ? "Half mark. +0.5. Penalty mode does not subtract for a partial."
                  : revealed === "wrong"
                    ? scoring === "penalty"
                      ? "Wrong. −0.5."
                      : "No mark."
                    : "Skipped. No mark."}
            </p>
            <p className="mt-2 whitespace-pre-wrap">{question.explanation}</p>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {!exam && !checked && !showModel ? (
            <>
              <Button
                onClick={() => {
                  if (isSelfGraded(question.kind)) {
                    setShowModel(true)
                    return
                  }
                  const result = judge(question, choice, raw, false)
                  if (result === "skip" && question.kind !== "blank" && !question.numeric && choice === null) return
                  if (result === "skip" && (question.numeric || question.kind === "blank") && raw.trim() === "") return
                  setRevealed(result)
                  recordAnswer(question.id, result)
                  setPracticeOutcomes((prev) => prev.map((value, i) => (i === index ? result : value)))
                  setSkipped((prev) => prev.map((value, i) => (i === index ? false : value)))
                }}
              >
                {isSelfGraded(question.kind) ? "Show model answer" : "Check"}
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
          {!exam && showModel && !checked && isSelfGraded(question.kind) ? (
            <>
              {(["correct", "partial", "wrong", "skip"] as const).map((mark) => (
                <Button
                  key={mark}
                  variant={mark === "correct" ? "default" : "outline"}
                  onClick={() => {
                    setRevealed(mark)
                    recordAnswer(question.id, mark)
                    setPracticeOutcomes((prev) => prev.map((value, i) => (i === index ? mark : value)))
                  }}
                >
                  {mark === "correct" ? "Full mark" : mark === "partial" ? "Half mark" : mark === "skip" ? "Skip" : scoring === "penalty" ? "Wrong (−0.5)" : "No mark"}
                </Button>
              ))}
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
                setPicked((prev) => prev.map((value, n) => (n === index ? choice : value)))
                setTyped((prev) => prev.map((value, n) => (n === index ? raw : value)))
                setIndex(following)
                setChoice(null)
                setRaw("")
                setRevealed(null)
                setShowModel(false)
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
                disabled={index === 0}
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
                disabled={index + 1 === questions.length}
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

function ModelBlock({ question }: { question: Question }) {
  return (
    <div className="mt-4 space-y-3 rounded-xl border bg-muted/40 p-4 text-sm leading-6">
      {question.rubric ? (
        <p>
          <span className="font-semibold">Rubric. </span>
          {question.rubric}
        </p>
      ) : null}
      {question.diagram?.startsWith("<svg") ? (
        <div className="overflow-x-auto rounded-lg bg-white p-2" dangerouslySetInnerHTML={{ __html: question.diagram }} />
      ) : question.diagram ? (
        <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs leading-5 text-zinc-100">{question.diagram}</pre>
      ) : null}
      {question.model ? (
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-zinc-950 p-3 font-mono text-xs leading-5 text-zinc-100">{question.model}</pre>
      ) : null}
    </div>
  )
}
