import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ganttLabel, schedule, type Proc, type SchedAlgo } from "../../lib/algorithms"
import { useProgress } from "../../lib/progress"

const COLORS = ["#9f1239", "#0f766e", "#1d4ed8", "#c2410c", "#6d28d9", "#a16207", "#0369a1", "#3f6212"]

const PRESETS: { name: string; procs: Proc[] }[] = [
  {
    name: "Slide 20 · sample",
    procs: [
      { id: "P1", arrival: 0, burst: 8, priority: 1 },
      { id: "P2", arrival: 2, burst: 4, priority: 1 },
      { id: "P3", arrival: 5, burst: 2, priority: 1 },
      { id: "P4", arrival: 7, burst: 4, priority: 1 },
    ],
  },
  {
    name: "Staggered bursts",
    procs: [
      { id: "P1", arrival: 0, burst: 8, priority: 3 },
      { id: "P2", arrival: 1, burst: 4, priority: 1 },
      { id: "P3", arrival: 2, burst: 9, priority: 4 },
      { id: "P4", arrival: 3, burst: 5, priority: 2 },
    ],
  },
  {
    name: "All arrive at 0",
    procs: [
      { id: "P1", arrival: 0, burst: 6, priority: 2 },
      { id: "P2", arrival: 0, burst: 8, priority: 1 },
      { id: "P3", arrival: 0, burst: 7, priority: 3 },
      { id: "P4", arrival: 0, burst: 3, priority: 4 },
    ],
  },
  {
    name: "Includes idle time",
    procs: [
      { id: "P1", arrival: 0, burst: 4, priority: 2 },
      { id: "P2", arrival: 1, burst: 3, priority: 1 },
      { id: "P3", arrival: 10, burst: 2, priority: 3 },
    ],
  },
]

export function SchedulingLab() {
  const { markLab } = useProgress()
  const [algo, setAlgo] = useState<SchedAlgo>("rr")
  const [quantum, setQuantum] = useState(2)
  const [procs, setProcs] = useState<Proc[]>(PRESETS[0]!.procs)
  const result = useMemo(() => schedule(procs, algo, quantum), [procs, algo, quantum])

  useEffect(() => {
    markLab("scheduling")
  }, [markLab])

  const horizon = result.slices.at(-1)?.end ?? 1
  const colorOf = (id: string) => {
    const index = procs.findIndex((p) => p.id === id)
    return index >= 0 ? COLORS[index % COLORS.length]! : "#a1a1aa"
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs text-muted-foreground"><Link to="/labs">Labs</Link> / Scheduling</p>
        <h1 className="font-heading text-4xl">CPU scheduling</h1>
        <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">{result.note}</p>
      </header>
      <div className="flex flex-wrap gap-2">
        {(["fcfs", "sjf", "srtf", "priority", "priority-preemptive", "rr"] as SchedAlgo[]).map((id) => (
          <Button key={id} size="sm" variant={algo === id ? "default" : "outline"} onClick={() => setAlgo(id)}>
            {id}
          </Button>
        ))}
        {PRESETS.map((preset) => (
          <Button key={preset.name} size="sm" variant="secondary" onClick={() => { setProcs(preset.procs.map((p) => ({ ...p }))); if (preset === PRESETS[0]) setQuantum(2) }}>
            {preset.name}
          </Button>
        ))}
      </div>
      {algo === "rr" ? (
        <label className="block max-w-xs text-sm">
          Quantum
          <Input type="number" min={1} value={quantum} onChange={(event) => setQuantum(Math.max(1, Number(event.target.value) || 1))} />
        </label>
      ) : null}
      <div className="overflow-x-auto">
        <table className="study-table min-w-[40rem]">
          <thead>
            <tr>
              <th>Process</th><th>Arrival</th><th>Burst</th><th>Priority</th><th></th>
            </tr>
          </thead>
          <tbody>
            {procs.map((proc, index) => (
              <tr key={index}>
                {(["id", "arrival", "burst", "priority"] as const).map((field) => (
                  <td key={field}>
                    <Input
                      value={String(proc[field])}
                      onChange={(event) => {
                        const next = procs.map((row) => ({ ...row }))
                        const row = next[index]!
                        if (field === "id") row.id = event.target.value || row.id
                        else row[field] = Math.max(0, Number(event.target.value) || 0)
                        setProcs(next)
                      }}
                    />
                  </td>
                ))}
                <td>
                  <Button variant="ghost" size="sm" onClick={() => setProcs(procs.filter((_, i) => i !== index))}>Remove</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button
        variant="outline"
        onClick={() => setProcs([...procs, { id: `P${procs.length + 1}`, arrival: 0, burst: 3, priority: procs.length + 1 }])}
      >
        Add process
      </Button>
      {!result.feasible ? <p className="text-destructive">{result.note}</p> : null}
      <div className="overflow-x-auto rounded-xl border p-3">
        <div className="flex h-14 min-w-[36rem]" aria-label={`Gantt chart ${ganttLabel(result.slices)}`}>
          {result.slices.map((slice, index) => (
            <div
              key={`${slice.id}-${index}`}
              className="flex items-center justify-center overflow-hidden border-r text-xs font-semibold text-white"
              style={{
                width: `${((slice.end - slice.start) / horizon) * 100}%`,
                background: slice.id === "idle" ? "#71717a" : colorOf(slice.id),
              }}
              title={`${slice.id} ${slice.start}–${slice.end}`}
            >
              {slice.id} {slice.start}–{slice.end}
            </div>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="study-table min-w-[48rem]">
          <thead>
            <tr>
              <th>Process</th><th>Start</th><th>Finish</th><th>Response</th><th>Turnaround</th><th>Waiting</th><th>Arithmetic</th>
            </tr>
          </thead>
          <tbody>
            {result.stats.map((stat) => (
              <tr key={stat.id}>
                <td>{stat.id}</td>
                <td>{stat.first}</td>
                <td>{stat.completion}</td>
                <td>{stat.response}</td>
                <td>{stat.turnaround}</td>
                <td>{stat.waiting}</td>
                <td className="font-mono text-xs">
                  RT {stat.first}−{stat.arrival}={stat.response}; TAT {stat.completion}−{stat.arrival}={stat.turnaround}; WT {stat.turnaround}−{stat.burst}={stat.waiting}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm leading-6">
        Average waiting {result.avgWaiting.toFixed(2)} · average turnaround {result.avgTurnaround.toFixed(2)} · average response {result.avgResponse.toFixed(2)}.
        Lower priority numbers are more urgent. Round robin enqueues a new arrival before a process that just exhausted its quantum.
      </p>
    </div>
  )
}
