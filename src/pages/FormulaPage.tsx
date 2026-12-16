import { useState } from "react"
import { Link } from "react-router-dom"
import { modules } from "../data/modules"
import { notes } from "../data/notes"

export function FormulaPage() {
  const [bonus, setBonus] = useState(false)
  const groups = modules
    .filter((mod) => mod.onExam || bonus)
    .map((mod) => ({
      mod,
      formulas: notes[mod.id].flatMap((section) =>
        section.blocks.flatMap((block) => (block.type === "formula" ? [{ section, block }] : [])),
      ),
    }))
    .filter((group) => group.formulas.length > 0)

  return (
    <div>
      <h1 className="font-heading text-4xl">Formula sheet</h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
        Use consistent units. Tap a formula to see it in context. The default sheet covers the nine final chapters.
      </p>
      <div className="mt-4 flex flex-wrap gap-4 text-sm print:hidden">
        <label><input type="checkbox" checked={bonus} onChange={(e) => setBonus(e.target.checked)} /> Include bonus material</label>
        <button className="text-primary underline" onClick={() => window.print()}>Print formula sheet</button>
      </div>
      <div className="mt-6 space-y-8">
        {groups.map(({ mod, formulas }) => (
          <section key={mod.id}>
            <h2 className="font-heading text-2xl">
              <Link to={`/study/${mod.id}`} className="hover:underline">{mod.chapterLabel}: {mod.title}</Link>
            </h2>
            <div className="mt-3 grid gap-3">
              {formulas.map(({ section, block }) => (
                <Link key={`${section.id}-${block.name}`} to={`/study/${mod.id}/${section.id}`} className="rounded-xl border bg-card p-4 hover:border-primary">
                  <p className="text-sm font-semibold">{block.name}</p>
                  <p className="mt-1 font-mono text-sm leading-6">{block.expr}</p>
                  {block.note ? <p className="mt-2 text-sm leading-6 text-muted-foreground">{block.note}</p> : null}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
