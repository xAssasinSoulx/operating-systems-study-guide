import type { Flashcard, ModuleId } from "../types"
import { EXAM_MODULE_IDS } from "./modules"
import { notes } from "./notes"

export const flashcards: Flashcard[] = (Object.entries(notes) as [ModuleId, (typeof notes)[ModuleId]][]).flatMap(
  ([moduleId, sections]) =>
    sections.flatMap((section) =>
      section.blocks.flatMap((block, index) => {
        if (block.type === "def") {
          return [
            {
              id: `${moduleId}-${section.id}-d${index}`,
              moduleId,
              front: block.term,
              back: block.text,
            },
          ]
        }
        if (block.type === "formula") {
          return [
            {
              id: `${moduleId}-${section.id}-f${index}`,
              moduleId,
              front: block.name,
              back: block.note ? `${block.expr}\n\n${block.note}` : block.expr,
            },
          ]
        }
        return []
      }),
    ),
)

export function cardsFor(moduleId: ModuleId | "all" | "final") {
  if (moduleId === "final") return flashcards.filter((card) => EXAM_MODULE_IDS.includes(card.moduleId))
  if (moduleId === "all") return flashcards
  return flashcards.filter((card) => card.moduleId === moduleId)
}
