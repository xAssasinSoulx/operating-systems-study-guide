import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { examSchedule, examStart } from "../data/exam"
import { moduleById } from "../data/modules"
import { notes } from "../data/notes"
import { finalQuestions } from "../data/questions/final"
import { review } from "../data/review"
import { useProgress } from "../lib/progress"
import { examQuestions } from "../lib/paper"

export function ReviewPage() {
  const { state, toggleSection } = useProgress()
  const keys = review.flatMap(({ id, tasks }) => tasks.map(([, section]) => id + ":" + section))
  const done = keys.filter((key) => state.mastered[key]).length
  const missed = examQuestions.filter((q) => state.missed.includes(q.id)).length
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase">EECS 3221 B · Fall 2026</p>
        <h1 className="font-heading text-4xl">Final review</h1>
        <time dateTime={examStart} className="block font-semibold">{examSchedule}</time>
        <p className="max-w-3xl leading-7">Cover the answers and try each task on paper. Use the page ranges to find the original slides, then check the linked notes. Ticks also mark the linked section as mastered.</p>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">The notice includes OSC 10th edition chapters 1–7 and 9–10, every slide in the nine decks and lectures through December 7 inclusive. Check your own lecture notes for oral examples. The seven named question formats are possibilities. Counts and time limits here are for practice.</p>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button asChild><Link to="/sample">Official sample</Link></Button>
          <Button variant="outline" asChild><Link to="/workbook">Problem workbook</Link></Button>
          <Button variant="outline" asChild><Link to="/quiz/checkup">{finalQuestions.length} review questions</Link></Button>
          <Button variant="outline" asChild><Link to="/quiz">Practice by format</Link></Button>
          <Button variant="outline" asChild><Link to="/exam">Timed mock</Link></Button>
          <Button variant="outline" asChild><Link to="/quiz/final-missed">Retry misses ({missed})</Link></Button>
          <Button variant="outline" asChild><Link to="/cards/final">Final cards</Link></Button>
          <Button variant="outline" onClick={() => window.print()}>Print checklist</Button>
        </div>
      </header>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <strong>{done} / {keys.length} tasks</strong>
        <progress className="h-2 min-w-28 flex-1 accent-primary" value={done} max={keys.length} aria-label="Review tasks mastered" />
        <span>{examQuestions.filter((q) => state.results[q.id] === "correct").length} / {examQuestions.length} questions correct</span>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2 print:block">
        {review.map(({ id, tasks, reading }) => {
          const mod = moduleById(id)!
          const deck = id === "ch6" ? "ch6.pdf" : "OS-" + id + ".pdf"
          return (
            <section key={id} className="break-inside-avoid rounded-2xl border bg-card p-5 print:mb-4">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground">{mod.chapterLabel} · {deck} · OSC §§{reading}</p>
              <h2 className="mt-1 font-heading text-2xl"><Link to={`/study/${id}`}>{mod.title}</Link></h2>
              <ul className="my-3 divide-y">
                {tasks.map(([pages, section, prompt]) => (
                  <li className="flex items-start gap-3 py-2 text-sm leading-6" key={section}>
                    <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={!!state.mastered[id + ":" + section]} aria-label={prompt} onChange={() => toggleSection(id, section)} />
                    <span className="w-11 shrink-0 text-xs leading-6 text-muted-foreground">{pages}</span>
                    <Link className="hover:text-primary hover:underline" to={`/study/${id}/${section}`}>{prompt}</Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4 text-sm font-semibold text-primary print:hidden">
                <Link to={`/study/${id}`}>All {notes[id].length} sections</Link>
                <Link to={`/workbook?chapter=${id}`}>Worked problems</Link>
                <Link to={`/quiz/${id}`}>Quiz</Link>
                <Link to={`/cards/${id}`}>Cards</Link>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
