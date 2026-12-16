import {
  BELADY_REFERENCE,
  CLASSIC_REFERENCE,
  OSC_BANKER,
  faultCount,
  ganttLabel,
  pageFaultEffectiveAccess,
  pageTableSize,
  replacePages,
  safety,
  schedule,
  tlbEffectiveAccess,
  translateAddress,
  type Proc,
  type SchedAlgo,
} from "../../lib/algorithms"
import type { Question } from "../../types"
import { calc } from "../question-helpers"

const wave: Proc[] = [
  { id: "P1", arrival: 0, burst: 8, priority: 3 },
  { id: "P2", arrival: 1, burst: 4, priority: 1 },
  { id: "P3", arrival: 2, burst: 9, priority: 4 },
  { id: "P4", arrival: 3, burst: 5, priority: 2 },
]

const batch: Proc[] = [
  { id: "P1", arrival: 0, burst: 6, priority: 2 },
  { id: "P2", arrival: 0, burst: 8, priority: 1 },
  { id: "P3", arrival: 0, burst: 7, priority: 3 },
  { id: "P4", arrival: 0, burst: 3, priority: 4 },
]

function table(procs: Proc[], priority = false) {
  const head = priority ? "Process | Arrival | Burst | Priority" : "Process | Arrival | Burst"
  const rows = procs.map((p) =>
    priority ? `${p.id} | ${p.arrival} | ${p.burst} | ${p.priority}` : `${p.id} | ${p.arrival} | ${p.burst}`,
  )
  return [head, ...rows].join("\n")
}

function schedCalc(
  id: string,
  procs: Proc[],
  algo: SchedAlgo,
  quantum: number,
  ask: "avg-wait" | "avg-response" | "p3-wait",
  blurb: string,
): Question {
  const result = schedule(procs, algo, quantum)
  const work = result.stats
    .map(
      (s) =>
        `${s.id}: start ${s.first}, finish ${s.completion}, response ${s.first}−${s.arrival}=${s.response}, turnaround ${s.completion}−${s.arrival}=${s.turnaround}, waiting ${s.turnaround}−${s.burst}=${s.waiting}`,
    )
    .join("\n")
  const value =
    ask === "avg-wait" ? result.avgWaiting : ask === "avg-response" ? result.avgResponse : result.stats.find((s) => s.id === "P3")!.waiting
  const what =
    ask === "avg-wait"
      ? "the average waiting time"
      : ask === "avg-response"
        ? "the average response time"
        : "the waiting time of P3"
  return calc(
    id,
    "ch5",
    `${blurb}\n\n${table(procs, algo === "priority")}\n\nCompute ${what}.`,
    value,
    `Gantt: ${ganttLabel(result.slices)}.\n${work}\n${result.note}\nWaiting time is turnaround minus burst, not first-start minus arrival, once a process can be preempted. Requested result = ${value}.`,
    ask === "avg-response" ? "Response time" : "Waiting time",
    "time units",
  )
}

function faults(
  id: string,
  moduleId: "ch10",
  reference: number[],
  frames: number,
  algo: "fifo" | "lru" | "opt",
): Question {
  const steps = replacePages(reference, frames, algo)
  const value = faultCount(steps)
  const name = algo === "opt" ? "Optimal" : algo.toUpperCase()
  return calc(
    id,
    moduleId,
    `Reference string ${reference.join(", ")}. ${name} replacement, ${frames} frames. How many page faults?`,
    value,
    `${name} on this string with ${frames} frames faults ${value} times. A hit is not a fault. OPT evicts the page used farthest in the future (lowest frame index breaks a tie). LRU evicts the least recently referenced page. FIFO evicts the oldest resident. The lab uses the same rules.`,
    `${name} page replacement`,
    "faults",
    0,
  )
}

const translated = translateAddress(4200, 1024, [5, 8, 1, 6, 7, 2])
const pt = pageTableSize(2 ** 32, 4096, 4)
const eat = tlbEffectiveAccess(0.8, 20, 100, 1)
const faultEat = pageFaultEffectiveAccess(0.001, 200, 8_000_000)
const safe = safety(OSC_BANKER)

export const generatedQuestions: Question[] = [
  schedCalc("ch5-calc-fcfs", wave, "fcfs", 1, "avg-wait", "FCFS, non-preemptive. Lower process ids do not matter except as a tie break."),
  schedCalc("ch5-calc-sjf", wave, "sjf", 1, "avg-wait", "Non-preemptive SJF. When the CPU is free, pick the arrived process with the shortest burst."),
  schedCalc("ch5-calc-srtf", wave, "srtf", 1, "avg-wait", "SRTF (preemptive SJF). At every time unit, run the arrived process with the shortest remaining burst."),
  schedCalc("ch5-calc-rr", wave, "rr", 4, "avg-wait", "Round robin with quantum 4. A new arrival is enqueued before a process that just used up its quantum."),
  schedCalc("ch5-calc-rr-rt", wave, "rr", 4, "avg-response", "Round robin with quantum 4. Response time is the first time on the CPU minus arrival."),
  schedCalc("ch5-calc-p3", wave, "fcfs", 1, "p3-wait", "FCFS. Report a single process, not the average."),
  schedCalc("ch5-calc-batch-fcfs", batch, "fcfs", 1, "avg-wait", "All four processes arrive at time 0. FCFS breaks the tie by process id, so the order is P1, P2, P3, P4."),
  schedCalc("ch5-calc-batch-sjf", batch, "sjf", 1, "avg-wait", "All four processes arrive at time 0. Non-preemptive SJF. Equal bursts would break ties by id; these bursts are distinct."),
  schedCalc(
    "ch5-calc-pri",
    [
      { id: "P1", arrival: 0, burst: 10, priority: 3 },
      { id: "P2", arrival: 1, burst: 1, priority: 1 },
      { id: "P3", arrival: 2, burst: 2, priority: 4 },
      { id: "P4", arrival: 3, burst: 1, priority: 2 },
    ],
    "priority",
    1,
    "avg-wait",
    "Non-preemptive priority. A smaller priority number is more urgent. P1 starts at time 0 and is not preempted.",
  ),

  faults("ch10-calc-belady3", "ch10", BELADY_REFERENCE, 3, "fifo"),
  faults("ch10-calc-belady4", "ch10", BELADY_REFERENCE, 4, "fifo"),
  faults("ch10-calc-lru", "ch10", BELADY_REFERENCE, 3, "lru"),
  faults("ch10-calc-opt", "ch10", BELADY_REFERENCE, 3, "opt"),
  faults("ch10-calc-classic", "ch10", CLASSIC_REFERENCE, 3, "fifo"),

  calc(
    "ch9-calc-phys",
    "ch9",
    "Page size is 1024 bytes. The page table is [5, 8, 1, 6, 7, 2] for pages 0 through 5. Logical address 4200. What is the physical address?",
    translated.physical!,
    `Page = floor(4200 / 1024) = ${translated.page}. Offset = 4200 mod 1024 = ${translated.offset}. Frame = ${translated.frame}. Physical = ${translated.frame} × 1024 + ${translated.offset} = ${translated.physical}.`,
    "Address translation",
    "bytes",
    0,
  ),
  calc(
    "ch9-calc-pt",
    "ch9",
    "Virtual address space is 2^32 bytes, page size is 4096 bytes, each page-table entry is 4 bytes. How many bytes does one flat single-level page table occupy?",
    pt.bytes,
    `Pages = 2^32 / 4096 = ${pt.entries}. Bytes = ${pt.entries} × 4 = ${pt.bytes} (4 MiB). Offset bits = ${pt.offsetBits}, page-number bits = ${pt.vpnBits}.`,
    "Page-table size",
    "bytes",
    0,
  ),
  calc(
    "ch9-calc-eat",
    "ch9",
    "Single-level paging. TLB access is 20 ns, memory access is 100 ns, TLB hit ratio is 0.80. What is the effective memory-access time in nanoseconds?",
    eat,
    "Hit cost = 20 + 100 = 120. Miss cost = 20 + 100 + 100 = 220. EAT = 0.80×120 + 0.20×220 = 96 + 44 = 140 ns. This is the TLB formula, not the page-fault formula.",
    "TLB effective access time",
    "ns",
  ),
  calc(
    "ch10-calc-pf-eat",
    "ch10",
    "Demand paging. A memory access takes 200 ns. Serving a page fault takes 8,000,000 ns. The probability of a page fault is 0.001. What is the effective access time in nanoseconds?",
    faultEat,
    "EAT = (1 − 0.001)×200 + 0.001×8,000,000 = 199.8 + 8000 = 8199.8 ns. Do not treat 0.001 as a TLB hit ratio.",
    "Page-fault effective access time",
    "ns",
    0.05,
  ),
  calc(
    "ch8-calc-first",
    "ch8",
    "Banker's algorithm, OSC example: Allocation rows P0..P4 are (0,1,0), (2,0,0), (3,0,2), (2,1,1), (0,0,2). Max rows are (7,5,3), (3,2,2), (9,0,2), (2,2,2), (4,3,3). Available is (3,3,2). Using the lowest process index whenever several processes fit, what is the index of the first process in the safe sequence?",
    safe.sequence[0]!,
    `Need = Max − Allocation. Work starts at (3,3,2). P1's need (1,2,2) fits, and P1 is the lowest such index (P3 also fits). The full lowest-index sequence is ${safe.sequence.map((p) => `P${p}`).join(" → ")}. Other safe sequences exist.`,
    "Safety algorithm",
    "process index",
    0,
  ),
  calc(
    "ch8-calc-work",
    "ch8",
    "Available is (3,3,2). P1 holds (2,0,0) and finishes first. After the first process in the safe sequence finishes and releases its allocation, what is the first component of Work (the A resource)?",
    safe.steps[0]!.workAfter[0]!,
    `P1 holds (2,0,0). Work goes from (3,3,2) to (5,3,2). The first component is 5. Need of P0 is (7,4,3), which still does not fit, so P0 is not next.`,
    "Safety algorithm",
    "units",
    0,
  ),
  calc(
    "ch8-calc-need",
    "ch8",
    "P0 has Max (7,5,3) and Allocation (0,1,0). What is Need[P0][first resource], that is Max − Allocation for P0's first column?",
    safe.need[0]![0]!,
    "Need is not a separate input. 7 − 0 = 7. The full Need row for P0 is (7, 4, 3).",
    "Need matrix",
    "units",
    0,
  ),
]
