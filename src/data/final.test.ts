import { describe, expect, it } from "vitest"
import { faultCount, replacePages, schedule } from "../lib/algorithms"
import { judge } from "../lib/grade"
import { examQuestions, formatPaper, mix } from "../lib/paper"
import { searchContent } from "../lib/search"
import { cardsFor } from "./cards"
import { EXAM_MODULE_IDS } from "./modules"
import { notes } from "./notes"
import { finalQuestions } from "./questions/final"
import { review } from "./review"

describe("Section B final", () => {
  it("connects each review task to a distinct section and covers every deck page", () => {
    expect(review.map((chapter) => chapter.id)).toEqual(EXAM_MODULE_IDS)
    const lengths = [56, 22, 44, 25, 52, 54, 24, 55, 60]
    review.forEach(({id,tasks}, index) => {
      const pages = new Set<number>()
      expect(new Set(tasks.map(([, key]) => key)).size).toBe(tasks.length)
      for (const [range, section] of tasks) {
        expect(notes[id].filter((s) => s.id === section)).toHaveLength(1)
        if (range === "OSC" || range === "Lab") continue
        const [first, last] = range.split("–").map(Number)
        for (let p = first; p <= last; p++) pages.add(p)
      }
      expect([...pages]).toEqual(Array.from({ length: lengths[index] }, (_, i) => i + 1))
      expect(finalQuestions.filter((q) => q.moduleId === id).length).toBeGreaterThanOrEqual(4)
    })
  })

  it("limits final cards, review questions and every mock to the nine covered chapters", () => {
    const ids = new Set(EXAM_MODULE_IDS)
    expect(ids.size).toBe(9)
    expect(new Set(cardsFor("final").map((card) => card.moduleId))).toEqual(ids)
    expect(new Set(finalQuestions.map((q) => q.moduleId))).toEqual(ids)
    for (let i = 0; i < 25; i++) {
      const mock = formatPaper()
      expect(mock.map((q) => q.kind).sort()).toEqual(
        ["tf", "blank", "short", "long", "code", "diagram", "calc", "calc"].flatMap((k) => [k, k]).sort(),
      )
      for (const paper of [mock, mix(15), mix(24), mix(27)]) {
        expect(new Set(paper.map((q) => q.id)).size).toEqual(paper.length)
        expect(new Set(paper.map((q) => q.moduleId))).toEqual(ids)
        if (paper.length === 27) {
          for (const id of ids) expect(paper.filter((q) => q.moduleId === id)).toHaveLength(3)
        }
      }
    }
  })

  it("makes shuffled items standalone and treats a blank calculation as a skip", () => {
    for (const q of examQuestions) {
      expect(q.prompt).not.toMatch(/same (?:trace|array|processes|buffer_size|[^.]*schedule\.)|continues 2\.1/i)
      if (q.numeric) {
        expect(judge(q, null, "  ", false)).toBe("skip")
        expect(judge(q, null, String(q.numeric.value), false)).toBe("correct")
        expect(judge(q, null, "12,3", false)).toBe("wrong")
      }
    }
  })

  it("finds the new material by topic", () => {
    for (const term of ["NUMA", "RPC", "EDF", "Little", "barrier", "urgent", "compression"]) {
      expect(searchContent(term).length).toBeGreaterThan(0)
    }
  })

  it("matches the second-chance worked trace, including a hit and wraparound", () => {
    const trace = replacePages([1, 2, 3, 4, 2, 5], 3, "clock")
    expect(faultCount(trace)).toBe(5)
    expect(trace.map((s) => s.clock?.bits.join(""))).toEqual(["100", "110", "111", "100", "110", "101"])
    expect(trace.map((s) => s.clock?.hand)).toEqual([1, 2, 0, 1, 1, 0])
    expect(trace.at(-1)?.evicted).toBe(3)
    expect(replacePages([1], 0, "clock")).toEqual([])
    expect(faultCount(replacePages([1, 1, 2, 1], 1, "clock"))).toBe(3)
  })

  it("rejects invalid discrete-time lab inputs", () => {
    const row = { id: "P1", arrival: 0, burst: 3, priority: 0 }
    expect(schedule([row, row], "rr").feasible).toBe(false)
    expect(schedule([row], "rr", 1.5).feasible).toBe(false)
    expect(schedule([{ ...row, arrival: 1.1 }], "sjf").feasible).toBe(false)
  })
})
