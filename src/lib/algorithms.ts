export type Proc = {
  id: string
  arrival: number
  burst: number
  priority: number
}

export type SchedAlgo =
  | "fcfs"
  | "sjf"
  | "srtf"
  | "priority"
  | "priority-preemptive"
  | "rr"

export type Slice = { id: string; start: number; end: number }

export type ProcStat = {
  id: string
  arrival: number
  burst: number
  priority: number
  first: number
  completion: number
  response: number
  turnaround: number
  waiting: number
}

export type ScheduleResult = {
  slices: Slice[]
  stats: ProcStat[]
  avgWaiting: number
  avgTurnaround: number
  avgResponse: number
  feasible: boolean
  note: string
}

const MAX_STEPS = 8000

function cmpId(a: string, b: string) {
  return a.localeCompare(b, undefined, { numeric: true })
}

/**
 * Discrete-time CPU scheduler.
 * Lower priority number is higher priority.
 * RR: at time t, newly arrived processes join the tail first; a quantum expiry
 * joins after them. Adjacent runs of the same process collapse into one bar
 * when nobody else is waiting.
 * Ties: earlier arrival, then id.
 */
export function schedule(
  input: Proc[],
  algo: SchedAlgo,
  quantum = 2,
): ScheduleResult {
  const note =
    algo === "rr"
      ? `Round robin, q = ${quantum}. New arrivals at time t are enqueued before a process that just exhausted its quantum.`
      : algo === "priority" || algo === "priority-preemptive"
        ? "Lower priority number wins. Non-preemptive priority keeps the CPU until the burst ends. Preemptive priority switches only for a strictly better priority."
        : algo === "sjf"
          ? "Non-preemptive SJF. When the CPU is free, pick the arrived process with the shortest total burst."
          : algo === "srtf"
            ? "SRTF (preemptive SJF). At every time unit, run the arrived process with the shortest remaining burst."
            : "FCFS. Run in arrival order. A running process is not preempted."

  if (new Set(input.map((p) => p.id)).size !== input.length || input.some((p) => !p.id.trim() || p.id === "idle")) {
    return emptyResult(false, "Use unique process names. The label idle is reserved.")
  }
  if (input.length === 0 || input.some((p) => !Number.isSafeInteger(p.burst) || !Number.isSafeInteger(p.arrival) || p.burst <= 0 || p.arrival < 0)) {
    return emptyResult(false, "Every process needs a non-negative integer arrival and a positive integer burst.")
  }
  if (algo === "rr" && (!Number.isSafeInteger(quantum) || quantum < 1)) {
    return emptyResult(false, "Quantum must be a positive integer.")
  }

  type Row = Proc & { rem: number; first: number; completion: number }
  const rows: Row[] = input.map((p) => ({
    ...p,
    rem: p.burst,
    first: -1,
    completion: -1,
  }))

  const slices: Slice[] = []
  let sliceStart = 0
  let sliceId: string | null = null
  const closeSlice = (t: number) => {
    if (sliceId !== null && t > sliceStart) {
      const last = slices[slices.length - 1]
      if (last && last.id === sliceId && last.end === sliceStart) last.end = t
      else slices.push({ id: sliceId, start: sliceStart, end: t })
    }
    sliceStart = t
  }

  const rr: string[] = []
  let current: string | null = null
  let qUsed = 0
  let t = 0
  let steps = 0

  const byId = (id: string) => rows.find((r) => r.id === id)!

  const ready = () => rows.filter((r) => r.arrival <= t && r.rem > 0)

  const pickNonPreemptive = () => {
    const pool = ready()
    pool.sort((a, b) => {
      if (algo === "sjf") {
        return a.burst - b.burst || a.arrival - b.arrival || cmpId(a.id, b.id)
      }
      if (algo === "priority") {
        return a.priority - b.priority || a.arrival - b.arrival || cmpId(a.id, b.id)
      }
      return a.arrival - b.arrival || cmpId(a.id, b.id)
    })
    return pool[0]?.id ?? null
  }

  while (rows.some((r) => r.completion < 0)) {
    if (++steps > MAX_STEPS) {
      return emptyResult(false, "This schedule is too long for the lab. Keep bursts small.")
    }

    const pool = ready()
    if (pool.length === 0) {
      const future = rows.filter((r) => r.arrival > t && r.rem > 0)
      if (future.length === 0) break
      const nextT = Math.min(...future.map((r) => r.arrival))
      if (sliceId !== "idle") {
        closeSlice(t)
        sliceId = "idle"
        sliceStart = t
      }
      t = nextT
      closeSlice(t)
      sliceId = null
      sliceStart = t
      current = null
      qUsed = 0
      continue
    }

    if (algo === "rr") {
      const arrivals = rows
        .filter((r) => r.arrival === t)
        .sort((a, b) => cmpId(a.id, b.id))
      for (const a of arrivals) {
        if (!rr.includes(a.id) && a.id !== current) rr.push(a.id)
      }
      const running = current ? byId(current) : null
      const expired = Boolean(running && running.rem > 0 && qUsed >= quantum)
      if (!running || running.rem === 0 || expired) {
        if (expired && running && running.rem > 0) rr.push(running.id)
        current = rr.shift() ?? null
        qUsed = 0
      }
    } else if (algo === "srtf") {
      const poolS = [...pool].sort(
        (a, b) => a.rem - b.rem || a.arrival - b.arrival || cmpId(a.id, b.id),
      )
      current = poolS[0]!.id
    } else if (algo === "priority-preemptive") {
      const poolS = [...pool].sort(
        (a, b) => a.priority - b.priority || a.arrival - b.arrival || cmpId(a.id, b.id),
      )
      const best = poolS[0]!
      if (!current) current = best.id
      else {
        const cur = byId(current)
        if (cur.rem === 0 || best.priority < cur.priority) current = best.id
      }
    } else {
      const running = current ? byId(current) : null
      if (!running || running.rem <= 0) current = pickNonPreemptive()
    }

    if (!current) {
      return emptyResult(false, "Scheduler could not select a process.")
    }

    if (sliceId !== current) {
      closeSlice(t)
      sliceId = current
      sliceStart = t
    }

    const run = byId(current)
    if (run.first < 0) run.first = t
    run.rem -= 1
    qUsed += 1
    t += 1
    if (run.rem === 0) {
      run.completion = t
      closeSlice(t)
      sliceId = null
      current = null
      qUsed = 0
    }
  }

  const stats: ProcStat[] = rows.map((r) => {
    const turnaround = r.completion - r.arrival
    const waiting = turnaround - r.burst
    const response = r.first - r.arrival
    return {
      id: r.id,
      arrival: r.arrival,
      burst: r.burst,
      priority: r.priority,
      first: r.first,
      completion: r.completion,
      response,
      turnaround,
      waiting,
    }
  })

  const n = stats.length
  const avg = (key: "waiting" | "turnaround" | "response") =>
    stats.reduce((s, r) => s + r[key], 0) / n

  return {
    slices: slices.filter((s) => s.end > s.start),
    stats,
    avgWaiting: avg("waiting"),
    avgTurnaround: avg("turnaround"),
    avgResponse: avg("response"),
    feasible: true,
    note,
  }
}

function emptyResult(feasible: boolean, note: string): ScheduleResult {
  return {
    slices: [],
    stats: [],
    avgWaiting: 0,
    avgTurnaround: 0,
    avgResponse: 0,
    feasible,
    note,
  }
}

export function ganttLabel(slices: Slice[]) {
  return slices
    .map((s) => `${s.id === "idle" ? "idle" : s.id} [${s.start}–${s.end}]`)
    .join("  ")
}

export type FrameStep = {
  page: number
  frames: (number | null)[]
  fault: boolean
  evicted: number | null
  clock?: { bits: number[]; hand: number }
}

/** Tie break for OPT and LRU: evict the lowest frame index among equal victims. */
export function replacePages(
  reference: number[],
  frameCount: number,
  algo: "fifo" | "lru" | "opt" | "clock",
): FrameStep[] {
  const frames: (number | null)[] = Array.from({ length: frameCount }, () => null)
  const stamp: number[] = Array.from({ length: frameCount }, () => -1)
  const steps: FrameStep[] = []
  if (!Number.isInteger(frameCount) || frameCount < 1) return steps
  const bits = Array<number>(frameCount).fill(0)
  let hand = 0
  const snapshot = () => algo === "clock" ? { clock: { bits: [...bits], hand } } : {}

  const find = (page: number) => frames.findIndex((f) => f === page)

  reference.forEach((page, time) => {
    const hitAt = find(page)
    if (hitAt >= 0) {
      if (algo === "lru") stamp[hitAt] = time
      if (algo === "clock") bits[hitAt] = 1
      steps.push({ page, frames: [...frames], fault: false, evicted: null, ...snapshot() })
      return
    }
    let victim = frames.findIndex((f) => f === null)
    let evicted: number | null = null
    if (victim < 0) {
      if (algo === "clock") {
        while (bits[hand]) {
          bits[hand] = 0
          hand = (hand + 1) % frameCount
        }
        victim = hand
      } else if (algo === "fifo" || algo === "lru") {
        let best = 0
        for (let i = 1; i < frames.length; i++) {
          if (stamp[i]! < stamp[best]!) best = i
        }
        victim = best
      } else {
        let best = 0
        let bestNext = nextUse(reference, time + 1, frames[0]!)
        for (let i = 1; i < frames.length; i++) {
          const n = nextUse(reference, time + 1, frames[i]!)
          if (n > bestNext) {
            best = i
            bestNext = n
          }
        }
        victim = best
      }
      evicted = frames[victim]
    }
    frames[victim] = page
    stamp[victim] = time
    if (algo === "clock") {
      bits[victim] = 1
      hand = (victim + 1) % frameCount
    }
    steps.push({ page, frames: [...frames], fault: true, evicted, ...snapshot() })
  })
  return steps
}

function nextUse(reference: number[], from: number, page: number) {
  for (let i = from; i < reference.length; i++) {
    if (reference[i] === page) return i
  }
  return Number.POSITIVE_INFINITY
}

export function faultCount(steps: FrameStep[]) {
  return steps.filter((s) => s.fault).length
}

export type MemBlock = { start: number; size: number; name: string | null }

export function place(
  blocks: MemBlock[],
  name: string,
  size: number,
  policy: "first" | "best" | "worst",
): { blocks: MemBlock[]; ok: boolean; address: number | null } {
  const fits = blocks
    .map((b, index) => ({ b, index }))
    .filter((x) => x.b.name === null && x.b.size >= size)
  if (fits.length === 0) return { blocks, ok: false, address: null }
  let chosen = fits[0]!
  if (policy === "best") {
    for (const c of fits) {
      if (c.b.size < chosen.b.size || (c.b.size === chosen.b.size && c.b.start < chosen.b.start)) {
        chosen = c
      }
    }
  } else if (policy === "worst") {
    for (const c of fits) {
      if (c.b.size > chosen.b.size || (c.b.size === chosen.b.size && c.b.start < chosen.b.start)) {
        chosen = c
      }
    }
  }
  const next = blocks.map((b) => ({ ...b }))
  const hole = next[chosen.index]!
  if (hole.size === size) {
    hole.name = name
  } else {
    next.splice(chosen.index + 1, 0, {
      start: hole.start + size,
      size: hole.size - size,
      name: null,
    })
    hole.size = size
    hole.name = name
  }
  return { blocks: next, ok: true, address: hole.start }
}

export function freeBlock(blocks: MemBlock[], name: string): MemBlock[] {
  const next = blocks.map((b) => ({ ...b, name: b.name === name ? null : b.name }))
  const merged: MemBlock[] = []
  for (const b of next) {
    const prev = merged[merged.length - 1]
    if (prev && prev.name === null && b.name === null) prev.size += b.size
    else merged.push({ ...b })
  }
  return merged
}

export function translateAddress(
  logical: number,
  pageSize: number,
  pageTable: number[],
): {
  page: number
  offset: number
  frame: number | null
  physical: number | null
  fault: boolean
  offsetBits: number
  pageBits: number
} {
  const offsetBits = Math.round(Math.log2(pageSize))
  const page = Math.floor(logical / pageSize)
  const offset = logical % pageSize
  const frame = page >= 0 && page < pageTable.length ? pageTable[page]! : null
  const fault = frame === null || frame < 0
  return {
    page,
    offset,
    frame: fault ? null : frame,
    physical: fault || frame === null ? null : frame * pageSize + offset,
    fault,
    offsetBits,
    pageBits: pageSize > 0 ? Math.ceil(Math.log2(Math.max(page + 1, 1))) : 0,
  }
}

export function pageTableSize(virtualBytes: number, pageSize: number, pteBytes: number) {
  const entries = virtualBytes / pageSize
  return {
    entries,
    bytes: entries * pteBytes,
    offsetBits: Math.round(Math.log2(pageSize)),
    vpnBits: Math.round(Math.log2(entries)),
  }
}

/** Single or multi-level page table, no page faults. levels = page-table memory accesses on a miss. */
export function tlbEffectiveAccess(hitRatio: number, tlbNs: number, memoryNs: number, levels: number) {
  const hit = hitRatio * (tlbNs + memoryNs)
  const miss = (1 - hitRatio) * (tlbNs + (levels + 1) * memoryNs)
  return hit + miss
}

/** OSC demand-paging formula. memory and fault service must use the same unit. */
export function pageFaultEffectiveAccess(faultRate: number, memoryNs: number, faultServiceNs: number) {
  return (1 - faultRate) * memoryNs + faultRate * faultServiceNs
}

export type BankerInput = {
  allocation: number[][]
  max: number[][]
  available: number[]
}

export type SafetyStep = {
  process: number
  workBefore: number[]
  need: number[]
  workAfter: number[]
  eligible: number[]
}

export type SafetyResult = {
  need: number[][]
  safe: boolean
  sequence: number[]
  steps: SafetyStep[]
  stuck?: { work: number[]; unfinished: number[] }
}

function cloneVec(v: number[]) {
  return [...v]
}

export function computeNeed(allocation: number[][], max: number[][]) {
  return max.map((row, i) => row.map((cell, j) => cell - (allocation[i]?.[j] ?? 0)))
}

function leq(a: number[], b: number[]) {
  return a.every((v, i) => v <= (b[i] ?? 0))
}

function add(a: number[], b: number[]) {
  return a.map((v, i) => v + (b[i] ?? 0))
}

/**
 * Safety algorithm. When several processes fit, pick the lowest index.
 * That makes the trace deterministic for study problems.
 */
export function safety(input: BankerInput): SafetyResult {
  const need = computeNeed(input.allocation, input.max)
  const n = input.allocation.length
  const finish = Array.from({ length: n }, () => false)
  let work = cloneVec(input.available)
  const sequence: number[] = []
  const steps: SafetyStep[] = []

  for (let guard = 0; guard < n; guard++) {
    const eligible: number[] = []
    for (let i = 0; i < n; i++) {
      if (!finish[i] && leq(need[i]!, work)) eligible.push(i)
    }
    if (eligible.length === 0) break
    const i = eligible[0]!
    const before = cloneVec(work)
    work = add(work, input.allocation[i]!)
    finish[i] = true
    sequence.push(i)
    steps.push({
      process: i,
      workBefore: before,
      need: cloneVec(need[i]!),
      workAfter: cloneVec(work),
      eligible,
    })
  }

  const safe = finish.every(Boolean)
  return {
    need,
    safe,
    sequence,
    steps,
    stuck: safe
      ? undefined
      : { work: cloneVec(work), unfinished: finish.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0) },
  }
}

export type RequestResult = {
  error?: string
  granted: boolean
  reason: string
  after?: BankerInput
  safety?: SafetyResult
}

export function resourceRequest(input: BankerInput, process: number, request: number[]): RequestResult {
  const need = computeNeed(input.allocation, input.max)
  if (process < 0 || process >= input.allocation.length) {
    return { granted: false, reason: "That process index is not in the system.", error: "range" }
  }
  if (!leq(request, need[process]!)) {
    return {
      granted: false,
      reason: "Request exceeds this process's declared Need (Max − Allocation). The claim is illegal.",
      error: "need",
    }
  }
  if (!leq(request, input.available)) {
    return {
      granted: false,
      reason: "Request exceeds Available. The process must wait. The state is not changed.",
      error: "available",
    }
  }
  const after: BankerInput = {
    available: input.available.map((v, i) => v - (request[i] ?? 0)),
    allocation: input.allocation.map((row, i) =>
      i === process ? row.map((v, j) => v + (request[j] ?? 0)) : [...row],
    ),
    max: input.max.map((row) => [...row]),
  }
  const check = safety(after)
  if (!check.safe) {
    return {
      granted: false,
      reason: "Pretend allocation leaves an unsafe state, so the request is denied and the real state is unchanged.",
      error: "unsafe",
      after,
      safety: check,
    }
  }
  return {
    granted: true,
    reason: `Request is granted. A safe sequence exists: ${check.sequence.map((p) => `P${p}`).join(" → ")}.`,
    after,
    safety: check,
  }
}

export const OSC_BANKER: BankerInput = {
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
  available: [3, 3, 2],
}

export const BELADY_REFERENCE = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]

export const CLASSIC_REFERENCE = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]
