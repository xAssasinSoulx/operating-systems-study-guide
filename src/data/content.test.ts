import { describe, expect, it } from "vitest"
import { isSelfGraded, MODULE_IDS } from "../types"
import { flashcards } from "./cards"
import { EXAM_MODULE_IDS } from "./modules"
import { notes } from "./notes"
import { questions } from "./questions"
import { formatQuestions } from "./questions/formats"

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
      } else if (q.kind === "blank") {
        expect(q.accepted && q.accepted.length > 0).toBe(true)
      } else if (isSelfGraded(q.kind)) {
        expect(q.model && q.model.length > 10).toBe(true)
        expect(q.rubric && q.rubric.length > 10).toBe(true)
      } else {
        expect(q.choices && q.choices.length >= 2).toBe(true)
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThan(q.choices!.length)
      }
    }
  })

  it("adds the final-exam formats and keeps chapter 8 and file systems out of that set", () => {
    expect(formatQuestions.length).toBeGreaterThanOrEqual(80)
    for (const kind of ["blank", "short", "long", "diagram", "code"] as const) {
      expect(formatQuestions.filter((q) => q.kind === kind).length).toBeGreaterThanOrEqual(8)
    }
    expect(formatQuestions.some((q) => q.moduleId === "ch8" || q.moduleId === "fs")).toBe(false)
    expect(EXAM_MODULE_IDS).not.toContain("ch8")
    expect(EXAM_MODULE_IDS).not.toContain("fs")
    expect(EXAM_MODULE_IDS).toContain("ch10")
  })
})
