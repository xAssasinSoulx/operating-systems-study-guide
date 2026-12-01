import { describe, expect, it } from "vitest"
import { MODULE_IDS } from "../types"
import { flashcards } from "./cards"
import { notes } from "./notes"
import { questions } from "./questions"

describe("study content", () => {
  it("has a full note set and at least 180 questions, 15 per module", () => {
    expect(questions.length).toBeGreaterThanOrEqual(180)
    const ids = new Set(questions.map((q) => q.id))
    expect(ids.size).toBe(questions.length)
    for (const id of MODULE_IDS) {
      expect(notes[id].length).toBeGreaterThan(0)
      expect(questions.filter((q) => q.moduleId === id).length).toBeGreaterThanOrEqual(15)
      expect(flashcards.filter((c) => c.moduleId === id).length).toBeGreaterThanOrEqual(4)
    }
  })

  it("gives every closed question a legal answer and every calculation a tolerance", () => {
    for (const q of questions) {
      expect(q.explanation.length).toBeGreaterThan(40)
      expect(q.concept.length).toBeGreaterThan(2)
      if (q.kind === "calc") {
        expect(q.numeric).toBeTruthy()
      } else {
        expect(q.choices && q.choices.length >= 2).toBe(true)
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThan(q.choices!.length)
      }
    }
  })
})
