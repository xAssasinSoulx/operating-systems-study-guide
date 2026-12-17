import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { examSchedule, examStart } from "../data/exam"
import { EXAM_MODULE_IDS, modules } from "../data/modules"
import { examQuestions } from "../lib/paper"
import { useProgress } from "../lib/progress"

const EXAM = new Date(examStart)

function useCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const diff = Math.max(0, EXAM.getTime() - now)
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  }
}

function percent(value: number) {
  return `${Math.round(value * 100)}%`
}

export function Dashboard() {
  const countdown = useCountdown()
  const { state, level, overall, byModule, setScoring, reset } = useProgress()
  const covered = modules.filter((mod) => EXAM_MODULE_IDS.includes(mod.id))
  const missed = examQuestions.filter((q) => state.missed.includes(q.id)).length
  const weakest = [...covered].sort((a, b) => byModule[a.id] - byModule[b.id] || covered.indexOf(a) - covered.indexOf(b)).slice(0, 3)

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">York University · LE/EECS 3221 B</p>
          <h1 className="mt-2 font-heading text-4xl leading-tight sm:text-5xl">Operating Systems Study Guide</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
            Operating System Fundamentals · Fall 2026 · Prof. Jia Xu
          </p>
          <p className="mt-3 max-w-2xl rounded-xl border bg-card px-4 py-3 text-sm leading-6">
            The final covers OSC 10th edition chapters 1–7 and 9–10, all nine slide decks and lectures through December 7 inclusive. Start with the checklist, try the sample, then take a timed mock and revisit your misses.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/review">Final review checklist</Link>
            </Button>
            <Button variant="outline" asChild><Link to="/workbook">Problem workbook</Link></Button>
            <Button variant="outline" asChild>
              <Link to="/exam">Timed mock</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/sample">Official sample</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/quiz/final-missed">Missed deck ({missed})</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Countdown</p>
          <p className="mt-2 font-heading text-4xl tabular-nums">
            {countdown.days}d {countdown.hours}h {countdown.minutes}m {countdown.seconds}s
          </p>
          <time dateTime={examStart} className="mt-2 block text-base font-semibold">{examSchedule}</time>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-muted px-3 py-2 text-sm">
            <span>Negative marking (−0.5)</span>
            <button
              type="button"
              role="switch"
              aria-checked={state.scoring === "penalty"}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${state.scoring === "penalty" ? "bg-primary text-primary-foreground" : "bg-background"}`}
              onClick={() => setScoring(state.scoring === "penalty" ? "standard" : "penalty")}
            >
              {state.scoring === "penalty" ? "On" : "Off"}
            </button>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Optional practice scoring. The coverage notice gives no penalty rate. Penalty mode is +1 correct, −0.5 wrong, 0 if you skip.
          </p>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Exam coverage" value={percent(overall)} detail="Chapters 1–7, 9, and 10 only" />
        <Stat label="Level" value={`${level.level} · ${level.title}`} detail={`${state.xp} XP · ${level.into}/${level.span} to next`} />
        <Stat label="Study streak" value={state.streak ? `${state.streak} day${state.streak === 1 ? "" : "s"}` : "Start today"} detail={state.lastStudyDate ? `Last session ${state.lastStudyDate}` : "Any answer, card, or lab counts"} />
        <Stat label="Final questions" value={String(examQuestions.length)} detail={`${missed} waiting in the missed deck`} />
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-heading text-2xl">Weakest modules</h2>
          <Link to="/study" className="text-sm text-primary underline-offset-4 hover:underline">
            All chapters
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {weakest.map((mod) => (
            <Link key={mod.id} to={`/study/${mod.id}`} className="rounded-2xl border bg-card p-4 hover:border-primary">
              <p className="text-xs text-muted-foreground">{mod.courseModule}</p>
              <p className="mt-1 font-heading text-xl">{mod.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{percent(byModule[mod.id])} mastered</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-heading text-2xl">Final exam chapters</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {covered.map((mod) => (
            <article key={mod.id} className="rounded-2xl border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {mod.courseModule} · {mod.chapterLabel}
                  </p>
                  <h3 className="mt-1 font-heading text-2xl">{mod.title}</h3>
                </div>
                {mod.badge ? (
                  <Badge variant={mod.badgeTone === "bonus" ? "destructive" : "secondary"}>{mod.badge}</Badge>
                ) : null}
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{mod.summary}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full" style={{ width: percent(byModule[mod.id]), background: mod.color }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <Link className="underline-offset-4 hover:underline" to={`/study/${mod.id}`}>
                  Study
                </Link>
                <Link className="underline-offset-4 hover:underline" to={`/quiz/${mod.id}`}>
                  Quiz
                </Link>
                <Link className="underline-offset-4 hover:underline" to={`/cards/${mod.id}`}>
                  Cards
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-4">
        <h2 className="font-heading text-2xl">Mini-labs</h2>
        <p className="mt-1 text-sm text-muted-foreground">Practice scheduling, replacement, address translation and synchronization.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" asChild><Link to="/labs/scheduling">CPU scheduling</Link></Button>
          <Button variant="outline" asChild><Link to="/labs/pages">Page replacement</Link></Button>
          <Button variant="outline" asChild><Link to="/labs/memory">Memory and paging</Link></Button>

          <Button variant="outline" asChild><Link to="/labs/sync">Synchronization</Link></Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Outside the final · <Link to="/study/ch8" className="underline">Chapter 8</Link> · <Link to="/labs/banker" className="underline">Banker</Link> · <Link to="/study/fs" className="underline">File systems</Link></p>
        <Button variant="ghost" className="mt-4" onClick={() => { if (confirm("Erase mastery, XP, and the missed deck on this browser?")) reset() }}>
          Reset local progress
        </Button>
      </section>
    </div>
  )
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-heading text-2xl">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </div>
  )
}
