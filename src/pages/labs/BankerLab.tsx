import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { OSC_BANKER, resourceRequest, safety, type BankerInput } from "../../lib/algorithms"
import { useProgress } from "../../lib/progress"

function clone(input: BankerInput): BankerInput {
  return {
    available: [...input.available],
    allocation: input.allocation.map((row) => [...row]),
    max: input.max.map((row) => [...row]),
  }
}

export function BankerLab() {
  const { markLab } = useProgress()
  const [input, setInput] = useState<BankerInput>(() => clone(OSC_BANKER))
  const [who, setWho] = useState(1)
  const [requestText, setRequestText] = useState("1, 0, 2")
  const result = useMemo(() => safety(input), [input])
  const request = requestText.split(/[^0-9-]+/).filter(Boolean).map(Number)

  useEffect(() => {
    markLab("banker")
  }, [markLab])

  function setCell(kind: "allocation" | "max", row: number, col: number, value: number) {
    setInput((prev) => {
      const next = clone(prev)
      next[kind][row]![col] = value
      return next
    })
  }

  const verdict = request.length === input.available.length ? resourceRequest(input, who, request) : null

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs text-muted-foreground"><Link to="/labs">Labs</Link> / Banker</p>
        <h1 className="font-heading text-4xl">Banker's algorithm</h1>
        <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">
          Need is Max minus Allocation. When several processes fit in Work, this trace picks the lowest index. Other safe sequences can exist, and an exam may accept any of them if you show the Work vector.
        </p>
      </header>
      <Button variant="secondary" onClick={() => setInput(clone(OSC_BANKER))}>Load the OSC example</Button>
      <div className="overflow-x-auto">
        <table className="study-table min-w-[36rem]">
          <thead>
            <tr>
              <th>Process</th>
              <th>Allocation</th>
              <th>Max</th>
              <th>Need</th>
            </tr>
          </thead>
          <tbody>
            {input.allocation.map((row, i) => (
              <tr key={i}>
                <td>P{i}</td>
                <td className="flex gap-1">
                  {row.map((cell, j) => (
                    <Input key={j} className="w-16" type="number" value={cell} onChange={(event) => setCell("allocation", i, j, Number(event.target.value) || 0)} />
                  ))}
                </td>
                <td className="flex gap-1">
                  {input.max[i]!.map((cell, j) => (
                    <Input key={j} className="w-16" type="number" value={cell} onChange={(event) => setCell("max", i, j, Number(event.target.value) || 0)} />
                  ))}
                </td>
                <td className="font-mono text-sm">{result.need[i]?.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        {input.available.map((cell, j) => (
          <label key={j} className="text-sm">Available {j}
            <Input className="w-20" type="number" value={cell} onChange={(event) => setInput((prev) => {
              const next = clone(prev)
              next.available[j] = Number(event.target.value) || 0
              return next
            })} />
          </label>
        ))}
      </div>
      <p className={`text-lg font-semibold ${result.safe ? "text-emerald-700" : "text-destructive"}`}>
        {result.safe ? `Safe sequence ${result.sequence.map((p) => `P${p}`).join(" → ")}` : "Unsafe. No safe sequence."}
      </p>
      <ol className="space-y-2">
        {result.steps.map((step, index) => (
          <li key={index} className="rounded-xl border bg-card p-3 text-sm leading-6">
            Eligible: {step.eligible.map((p) => `P${p}`).join(", ") || "none"}. Chose P{step.process} because it is the lowest index.
            Need ({step.need.join(", ")}) ≤ Work ({step.workBefore.join(", ")}). After release, Work = ({step.workAfter.join(", ")}).
          </li>
        ))}
        {result.stuck ? (
          <li className="rounded-xl border border-destructive p-3 text-sm">
            Stuck with Work ({result.stuck.work.join(", ")}). Unfinished: {result.stuck.unfinished.map((p) => `P${p}`).join(", ")}.
          </li>
        ) : null}
      </ol>
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="font-heading text-2xl">Resource request</h2>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="text-sm">Process
            <Input className="w-20" type="number" value={who} onChange={(event) => setWho(Number(event.target.value) || 0)} />
          </label>
          <label className="text-sm">Request vector
            <Input value={requestText} onChange={(event) => setRequestText(event.target.value)} />
          </label>
        </div>
        {verdict ? <p className="mt-3 text-sm leading-6">{verdict.reason}</p> : <p className="mt-3 text-sm">The request needs one number per resource.</p>}
      </section>
    </div>
  )
}
