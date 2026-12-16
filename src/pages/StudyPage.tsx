import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { BlockView } from "../components/Rich"
import { moduleById, modules } from "../data/modules"
import { notes } from "../data/notes"
import { useProgress } from "../lib/progress"
import type { ModuleId } from "../types"

export function StudyIndex() {
  return (
    <div>
      <h1 className="font-heading text-4xl">Study notes</h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
        Each chapter has an intuition, definitions, the formulas the final computes, and the traps that cost marks. Check a section when you can explain it out loud.
      </p>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {modules.map((mod) => (
          <Link key={mod.id} to={`/study/${mod.id}`} className="rounded-2xl border bg-card p-4 hover:border-primary">
            <p className="text-xs text-muted-foreground">{mod.chapterLabel} · {mod.onExam ? mod.courseModule : "Outside final"}</p>
            <p className="mt-1 font-heading text-2xl">{mod.title}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{mod.subtitle}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function StudyPage() {
  const params = useParams()
  const moduleId = params.moduleId as ModuleId
  const mod = moduleById(moduleId)
  const sections = mod ? notes[mod.id] : undefined
  const { state, toggleSection } = useProgress()

  useEffect(() => {
    if (!params.sectionId) return
    document.getElementById(`${moduleId}-${params.sectionId}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [moduleId, params.sectionId])

  if (!mod || !sections) {
    return (
      <p>
        That chapter is not in the guide. <Link to="/study">Back to the list.</Link>
      </p>
    )
  }

  const done = sections.filter((section) => state.mastered[`${mod.id}:${section.id}`]).length

  return (
    <div className="grid gap-8 grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-auto lg:self-start">
        <Link to="/review" className="mb-2 block text-sm text-primary hover:underline">Final review checklist</Link>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{mod.courseModule}</p>
        <h1 className="font-heading text-2xl">{mod.title}</h1>
        {mod.badge ? <Badge className="mt-2" variant={mod.badgeTone === "bonus" ? "destructive" : "secondary"}>{mod.badge}</Badge> : null}
        <p className="mt-2 text-sm text-muted-foreground">{done} / {sections.length} sections mastered</p>
        <nav className="mt-3 grid gap-1" aria-label="Sections">
          {sections.map((section) => (
            <a key={section.id} href={`#/study/${mod.id}/${section.id}`} className="rounded-md px-2 py-1 text-sm hover:bg-muted">
              {state.mastered[`${mod.id}:${section.id}`] ? "☑ " : "☐ "}
              {section.title}
            </a>
          ))}
        </nav>
        <div className="mt-4 flex flex-col gap-2 text-sm">
          {mod.onExam && <Link className="text-primary hover:underline" to={`/workbook?chapter=${mod.id}`}>Worked exercises and challenge</Link>}
          <Link className="underline-offset-4 hover:underline" to={`/quiz/${mod.id}`}>Quiz this chapter</Link>
          <Link className="underline-offset-4 hover:underline" to={`/cards/${mod.id}`}>Flashcards</Link>
        </div>
      </aside>
      <article>
        <p className="text-lg leading-8 text-muted-foreground">{mod.summary}</p>
        {sections.map((section) => {
          const key = `${mod.id}:${section.id}`
          return (
            <section key={section.id} id={`${mod.id}-${section.id}`} className="mt-8 scroll-mt-24 border-t pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-3xl">{section.title}</h2>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(state.mastered[key])}
                    onChange={() => toggleSection(mod.id, section.id)}
                  />
                  Mark as mastered
                </label>
              </div>
              <div>
                {section.blocks.map((block, index) => (
                  <BlockView key={index} block={block} />
                ))}
              </div>
            </section>
          )
        })}
      </article>
    </div>
  )
}
