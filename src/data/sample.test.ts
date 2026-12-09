import { describe, expect, it } from "vitest"
import { schedule } from "../lib/algorithms"
import { judge } from "../lib/grade"
import { officialSample, sampleStyle } from "./questions/sample"

const jobs = [
  { id: "P1", arrival: 0, burst: 8, priority: 1 },
  { id: "P2", arrival: 2, burst: 4, priority: 1 },
  { id: "P3", arrival: 5, burst: 2, priority: 1 },
  { id: "P4", arrival: 7, burst: 4, priority: 1 },
]

describe("official sample", () => {
  it("matches the circled true/false key", () => {
    const expected = [1, 0, 1, 1, 0, 1, 0, 1, 1]
    const tf = officialSample.filter((item) => item.id.startsWith("off-tf-"))
    expect(tf.map((item) => item.answer)).toEqual(expected)
    expect(tf.every((item) => item.choices?.[item.answer] === (item.answer === 0 ? "True" : "False"))).toBe(true)
  })

  it("matches the scheduling averages, with the corrected preemptive waiting times", () => {
    const rr = schedule(jobs, "rr", 2)
    const sjf = schedule(jobs, "sjf")
    const srtf = schedule(jobs, "srtf")
    expect(rr.avgWaiting).toBe(5)
    expect(rr.avgTurnaround).toBe(9.5)
    expect(rr.stats.map((s) => s.waiting)).toEqual([8, 2, 3, 7])
    expect(sjf.avgWaiting).toBe(4.5)
    expect(sjf.avgTurnaround).toBe(9)
    expect(srtf.avgWaiting).toBe(3)
    expect(srtf.avgTurnaround).toBe(7.5)
    expect(srtf.stats.map((s) => s.waiting)).toEqual([10, 0, 1, 1])
    expect(srtf.stats.map((s) => s.turnaround)).toEqual([18, 4, 3, 5])
  })

  it("grades the official buffer blanks as 4, 1, 2 and 8, 1, 1", () => {
    const ids = ["off-buf-c-count", "off-buf-c-in", "off-buf-c-out", "off-buf-d-count", "off-buf-d-in", "off-buf-d-out"]
    const answers = ["4", "1", "2", "8", "1", "1"]
    ids.forEach((id, index) => {
      const question = officialSample.find((item) => item.id === id)!
      expect(judge(question, null, answers[index]!, false)).toBe("correct")
    })
  })

  it("adds a full sample set and at least 25 variations, with no chapter 8", () => {
    expect(officialSample.length).toBeGreaterThanOrEqual(20)
    expect(sampleStyle.length).toBeGreaterThanOrEqual(25)
    expect([...officialSample, ...sampleStyle].some((item) => item.moduleId === "ch8" || item.moduleId === "fs")).toBe(false)
  })
})
