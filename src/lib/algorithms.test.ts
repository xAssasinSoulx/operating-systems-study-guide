import { describe, expect, it } from "vitest"
import {
  BELADY_REFERENCE,
  CLASSIC_REFERENCE,
  OSC_BANKER,
  faultCount,
  freeBlock,
  pageFaultEffectiveAccess,
  pageTableSize,
  place,
  replacePages,
  resourceRequest,
  safety,
  schedule,
  tlbEffectiveAccess,
  translateAddress,
} from "./algorithms"

const wave = [
  { id: "P1", arrival: 0, burst: 8, priority: 3 },
  { id: "P2", arrival: 1, burst: 4, priority: 1 },
  { id: "P3", arrival: 2, burst: 9, priority: 4 },
  { id: "P4", arrival: 3, burst: 5, priority: 2 },
]

describe("schedule", () => {
  it("computes FCFS waiting time for the staggered burst set", () => {
    const result = schedule(wave, "fcfs")
    expect(result.feasible).toBe(true)
    expect(result.stats.map((s) => s.waiting)).toEqual([0, 7, 10, 18])
    expect(result.avgWaiting).toBe(8.75)
    expect(result.stats.map((s) => s.response)).toEqual([0, 7, 10, 18])
  })

  it("computes non-preemptive SJF", () => {
    const result = schedule(wave, "sjf")
    expect(result.stats.map((s) => s.waiting)).toEqual([0, 7, 15, 9])
    expect(result.avgWaiting).toBe(7.75)
  })

  it("computes SRTF", () => {
    const result = schedule(wave, "srtf")
    expect(result.stats.map((s) => s.waiting)).toEqual([9, 0, 15, 2])
    expect(result.avgWaiting).toBe(6.5)
    expect(result.stats.find((s) => s.id === "P2")?.response).toBe(0)
  })

  it("computes round robin q=4", () => {
    const result = schedule(wave, "rr", 4)
    expect(result.stats.map((s) => s.waiting)).toEqual([12, 3, 15, 17])
    expect(result.avgWaiting).toBe(11.75)
    expect(result.stats.map((s) => s.response)).toEqual([0, 3, 6, 9])
  })

  it("keeps response time different from waiting time when a job is preempted", () => {
    const result = schedule(wave, "srtf")
    const p1 = result.stats[0]!
    expect(p1.response).toBe(0)
    expect(p1.waiting).toBe(9)
  })

  it("runs non-preemptive priority by the priority number, not the burst", () => {
    const jobs = [
      { id: "P1", arrival: 0, burst: 10, priority: 3 },
      { id: "P2", arrival: 1, burst: 1, priority: 1 },
      { id: "P3", arrival: 2, burst: 2, priority: 4 },
      { id: "P4", arrival: 3, burst: 1, priority: 2 },
    ]
    const result = schedule(jobs, "priority")
    expect(result.stats.map((s) => s.completion)).toEqual([10, 11, 14, 12])
    expect(result.avgWaiting).toBe(6.75)
  })
})

describe("page replacement", () => {
  it("shows Belady's anomaly for FIFO", () => {
    const three = faultCount(replacePages(BELADY_REFERENCE, 3, "fifo"))
    const four = faultCount(replacePages(BELADY_REFERENCE, 4, "fifo"))
    expect(three).toBe(9)
    expect(four).toBe(10)
  })

  it("counts LRU and OPT on the Belady string", () => {
    expect(faultCount(replacePages(BELADY_REFERENCE, 3, "lru"))).toBe(10)
    expect(faultCount(replacePages(BELADY_REFERENCE, 3, "opt"))).toBe(7)
  })

  it("counts the classic OSC reference string with 3 frames", () => {
    expect(faultCount(replacePages(CLASSIC_REFERENCE, 3, "fifo"))).toBe(15)
    expect(faultCount(replacePages(CLASSIC_REFERENCE, 3, "lru"))).toBe(12)
    expect(faultCount(replacePages(CLASSIC_REFERENCE, 3, "opt"))).toBe(9)
  })
})

describe("memory", () => {
  it("splits holes differently for first, best, and worst fit", () => {
    const holes = [
      { start: 0, size: 100, name: null },
      { start: 100, size: 50, name: null },
      { start: 150, size: 200, name: null },
      { start: 350, size: 80, name: null },
    ]
    const first = place(place(place(holes, "A", 40, "first").blocks, "B", 90, "first").blocks, "C", 60, "first")
    const best = place(place(place(holes, "A", 40, "best").blocks, "B", 90, "best").blocks, "C", 60, "best")
    const worst = place(place(place(holes, "A", 40, "worst").blocks, "B", 90, "worst").blocks, "C", 60, "worst")
    expect(first.blocks.find((b) => b.name === "A")?.start).toBe(0)
    expect(best.blocks.find((b) => b.name === "A")?.start).toBe(100)
    expect(worst.blocks.find((b) => b.name === "A")?.start).toBe(150)
    expect(first.ok && best.ok && worst.ok).toBe(true)
  })

  it("coalesces adjacent free blocks", () => {
    const placed = place(
      [
        { start: 0, size: 40, name: null },
        { start: 40, size: 20, name: "P" },
        { start: 60, size: 30, name: null },
      ],
      "Q",
      10,
      "first",
    )
    const freed = freeBlock(placed.blocks, "P")
    expect(freed).toEqual([
      { start: 0, size: 10, name: "Q" },
      { start: 10, size: 80, name: null },
    ])
  })

  it("translates a logical address", () => {
    const result = translateAddress(4200, 1024, [5, 8, 1, 6, 7, 2])
    expect(result.page).toBe(4)
    expect(result.offset).toBe(104)
    expect(result.frame).toBe(7)
    expect(result.physical).toBe(7272)
    expect(result.fault).toBe(false)
  })

  it("sizes a single-level page table", () => {
    const size = pageTableSize(2 ** 32, 4096, 4)
    expect(size.entries).toBe(2 ** 20)
    expect(size.bytes).toBe(4 * 2 ** 20)
    expect(size.offsetBits).toBe(12)
    expect(size.vpnBits).toBe(20)
  })

  it("computes TLB and page-fault effective access times", () => {
    expect(tlbEffectiveAccess(0.8, 20, 100, 1)).toBeCloseTo(140)
    expect(pageFaultEffectiveAccess(0.001, 200, 8_000_000)).toBeCloseTo(8199.8)
  })
})

describe("banker", () => {
  it("finds the lowest-index safe sequence for the OSC example", () => {
    const result = safety(OSC_BANKER)
    expect(result.safe).toBe(true)
    expect(result.sequence).toEqual([1, 3, 0, 2, 4])
    expect(result.need[0]).toEqual([7, 4, 3])
    expect(result.steps[0]?.workAfter).toEqual([5, 3, 2])
  })

  it("denies a request that would leave the system unsafe", () => {
    const result = resourceRequest(OSC_BANKER, 4, [3, 3, 1])
    expect(result.granted).toBe(false)
    expect(result.error).toBe("unsafe")
  })

  it("grants a request that stays inside a safe state", () => {
    const result = resourceRequest(OSC_BANKER, 1, [1, 0, 2])
    expect(result.granted).toBe(true)
  })
})
