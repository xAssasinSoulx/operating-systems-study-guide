import { workbook } from "../data/workbook"
import { notes } from "../data/notes"
import { modules } from "../data/modules"
import type { ModuleId } from "../types"

export type SearchHit = {
  id: string
  moduleId: ModuleId
  kind: string
  title: string
  detail: string
  to: string
}

export function searchContent(query: string): SearchHit[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return []
  const hits: (SearchHit & { score: number })[] = []

  const consider = (hit: SearchHit, haystack: string) => {
    const text = haystack.toLowerCase()
    let score = 0
    for (const term of terms) {
      if (!text.includes(term)) return
      score += text.startsWith(term) ? 3 : 1
    }
    if (hit.title.toLowerCase() === query.toLowerCase().trim()) score += 5
    hits.push({ ...hit, score })
  }

  for (const mod of modules) {
    consider(
      {
        id: `mod-${mod.id}`,
        moduleId: mod.id,
        kind: "Chapter",
        title: `${mod.chapterLabel}: ${mod.title}`,
        detail: mod.summary,
        to: `/study/${mod.id}`,
      },
      `${mod.title} ${mod.chapterLabel} ${mod.courseModule} ${mod.summary}`,
    )
    for (const section of notes[mod.id]) {
      consider(
        {
          id: `sec-${mod.id}-${section.id}`,
          moduleId: mod.id,
          kind: "Section",
          title: section.title,
          detail: `${mod.chapterLabel} · ${mod.title}`,
          to: `/study/${mod.id}/${section.id}`,
        },
        `${section.title} ${mod.title}`,
      )
      section.blocks.forEach((block, index) => {
        if (block.type === "def") {
          consider(
            {
              id: `def-${mod.id}-${section.id}-${index}`,
              moduleId: mod.id,
              kind: "Definition",
              title: block.term,
              detail: block.text,
              to: `/study/${mod.id}/${section.id}`,
            },
            `${block.term} ${block.text}`,
          )
        } else if (block.type === "formula") {
          consider(
            {
              id: `f-${mod.id}-${section.id}-${index}`,
              moduleId: mod.id,
              kind: "Formula",
              title: block.name,
              detail: block.note ? `${block.expr} — ${block.note}` : block.expr,
              to: `/study/${mod.id}/${section.id}`,
            },
            `${block.name} ${block.expr} ${block.note ?? ""}`,
          )
        } else if (block.type === "trap") {
          consider(
            {
              id: `t-${mod.id}-${section.id}-${index}`,
              moduleId: mod.id,
              kind: "Exam trap",
              title: block.title,
              detail: block.text,
              to: `/study/${mod.id}/${section.id}`,
            },
            `${block.title} ${block.text}`,
          )
        } else {
          const detail = block.type === "code" ? [block.caption, block.code].join(" ")
            : block.type === "table" ? [block.caption, ...block.headers, ...block.rows.flat()].join(" ")
            : block.type === "list" ? block.items.join(" ") : block.text
          consider({
            id: `body-${mod.id}-${section.id}-${index}`,
            moduleId: mod.id,
            kind: block.type === "code" ? "Example" : "Notes",
            title: section.title,
            detail,
            to: `/study/${mod.id}/${section.id}`,
          }, detail)
        }
      })
    }
  }

  for (const problem of workbook) {
    const label = problem.challenge ? "Challenge" : "OSC " + problem.id
    consider({
      id: "work-" + problem.id,
      moduleId: problem.moduleId,
      kind: "Workbook",
      title: label + " · " + problem.title,
      detail: problem.setup,
      to: "/workbook/" + problem.id,
    }, [label, problem.title, problem.setup, ...problem.parts.map((p) => p.prompt)].join(" "))
  }

  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
  return hits.slice(0, 24).map((hit) => ({
    id: hit.id,
    moduleId: hit.moduleId,
    kind: hit.kind,
    title: hit.title,
    detail: hit.detail,
    to: hit.to,
  }))
}
