import { describe, expect, it } from "vitest"
import { faultCount, place, replacePages, schedule, type MemBlock } from "../lib/algorithms"
import { examQuestions, formatPaper, mix } from "../lib/paper"
import { searchContent } from "../lib/search"
import { EXAM_MODULE_IDS } from "./modules"
import { notes } from "./notes"
import { workbook, workbookQuestions } from "./workbook"

function answers(id: string) {
  return workbook.find((p) => p.id === id)!.questions.map((q) => q.numeric?.value)
}

describe("worked exercises", () => {
  it("has three referenced exercises and a four-part challenge per final chapter", () => {
    expect(workbookQuestions).toHaveLength(117)
    expect(new Set(workbook.map((p) => p.id)).size).toBe(36)
    for (const id of EXAM_MODULE_IDS) {
      const sets = workbook.filter((p) => p.moduleId === id)
      expect(sets.map((p) => p.challenge)).toEqual([false, false, false, true])
      for (const p of sets) {
        expect(notes[id].some((s) => s.id === p.section)).toBe(true)
        expect(p.parts).toHaveLength(p.challenge ? 4 : 3)
        expect(p.hint.length).toBeGreaterThan(25)
        for (const q of p.questions) {
          expect(examQuestions).toContain(q)
          expect(q.prompt.startsWith(p.setup)).toBe(true)
          expect(q.problemId).toBe(p.id)
        }
      }
    }
    expect(searchContent("OSC 10.9")[0]?.to).toBe("/workbook/10.9")
  })

  it("does not repeat workbook setups in timed papers", () => {
    for (let i = 0; i < 30; i++) {
      for (const paper of [mix(27), formatPaper()]) {
        const ids = paper.map((q) => q.problemId).filter(Boolean)
        expect(new Set(ids).size).toBe(ids.length)
      }
    }
  })

  it("matches the chapter 5 traces and mean times", () => {
    const batch = [2, 1, 8, 4, 5].map((burst, i) => ({
      id: "P" + (i + 1), arrival: 0, burst, priority: -[2, 1, 4, 2, 3][i],
    }))
    for (const [i, algo] of (["fcfs", "sjf", "priority", "rr"] as const).entries()) {
      expect(schedule(batch, algo, 2).avgWaiting).toBe([6.2, 4.6, 11, 7.2][i])
    }
    const jobs = batch.slice(0, 4).map((p, i) => ({ ...p, arrival: [0, 1, 3, 5][i], burst: [7, 4, 1, 3][i] }))
    expect(schedule(jobs, "srtf").avgWaiting).toBe(answers("5.x")[1])
    expect(schedule(jobs, "rr", 2).avgResponse).toBe(answers("5.x")[2])
  })

  it("verifies every placement and final rejection in 9.6", () => {
    for (const [i, policy] of (["first", "best", "worst"] as const).entries()) {
      let holes: MemBlock[] = [300, 600, 350, 200, 750, 125].map((size, j) => ({ start: (j + 1) * 1000, size, name: null }))
      const choices = [115, 500, 358, 200, 375].map((size) => {
        const allocation = place(holes, "job", size, policy)
        holes = allocation.blocks
        return allocation.ok ? Math.floor(allocation.address! / 1000) : null
      })
      expect(choices).toEqual([[1,2,5,3,5], [6,2,5,4,5], [5,5,2,3,null]][i])
      expect(holes.reduce((n, h) => h.name ? n : n + h.size, 0)).toBe(policy === "worst" ? 1152 : 777)
    }
  })

  it("checks 10.9 frame by frame and the conditional EAT calculation", () => {
    const ref = [7,2,3,1,2,5,3,4,6,7,7,1,0,5,4,6,2,3,0,1]
    const exercise = workbook.find((p) => p.id === "10.9")!
    for (const [i, algo] of (["lru", "fifo", "opt"] as const).entries()) {
      const steps = replacePages(ref, 3, algo)
      expect(faultCount(steps)).toBe(answers("10.9")[i])
      const frames = steps.map((s) => s.frames.map((page) => page ?? "-").join(""))
      expect(exercise.parts[i].explanation.split("Frames")[1].trim().split(/\s+/)).toEqual(frames)
    }
    const fault = 2 * 105 + 6e6 + 0.25 * 4e6
    expect(answers("10.x")[2]).toBeCloseTo(0.96 * 105 + 0.04 * (0.995 * 205 + 0.005 * fault), 5)
  })
})
