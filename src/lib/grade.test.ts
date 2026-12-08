import { describe, expect, it } from "vitest"
import { blankMatches, judge, tally } from "./grade"
import type { Question } from "../types"

const blank: Question = {
  id: "t",
  moduleId: "ch1",
  kind: "blank",
  prompt: "The one program running at all times is the ____.",
  answer: 0,
  accepted: ["kernel", "the kernel"],
  explanation: "OSC defines the kernel as the one program running at all times. Everything else is a system or application program.",
  concept: "Kernel",
}

describe("fill in the blank", () => {
  it("matches case and punctuation variants", () => {
    expect(blankMatches(" Kernel ", ["kernel"])).toBe(true)
    expect(blankMatches("the kernel.", ["the kernel"])).toBe(true)
    expect(blankMatches("shell", ["kernel"])).toBe(false)
    expect(judge(blank, null, "KERNEL", false)).toBe("correct")
    expect(judge(blank, null, "", false)).toBe("skip")
    expect(judge(blank, null, "shell", false)).toBe("wrong")
  })
})

describe("tally", () => {
  it("gives half credit for a partial self-grade and does not penalize it", () => {
    const standard = tally(["correct", "partial", "wrong", "skip"], "standard")
    expect(standard.points).toBe(1.5)
    const penalty = tally(["correct", "partial", "wrong", "skip"], "penalty")
    expect(penalty.points).toBe(1)
  })
})
