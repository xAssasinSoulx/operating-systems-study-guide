import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { BELADY_REFERENCE, faultCount, replacePages } from "../../lib/algorithms"
import { useProgress } from "../../lib/progress"

export function PageLab() {
  const { markLab } = useProgress()
  const [text, setText] = useState("7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1")
  const [frames, setFrames] = useState(3)
  const [algo, setAlgo] = useState<"fifo" | "lru" | "opt">("fifo")
  const reference = useMemo(
    () => text.split(/[^0-9-]+/).filter(Boolean).map(Number).filter((n) => Number.isFinite(n)),
    [text],
  )
  const steps = useMemo(() => replacePages(reference, frames, algo), [reference, frames, algo])
  const faults = faultCount(steps)
  const belady3 = faultCount(replacePages(BELADY_REFERENCE, 3, "fifo"))
  const belady4 = faultCount(replacePages(BELADY_REFERENCE, 4, "fifo"))

  useEffect(() => {
    markLab("pages")
  }, [markLab])

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs text-muted-foreground"><Link to="/labs">Labs</Link> / Page replacement</p>
        <h1 className="font-heading text-4xl">Page replacement</h1>
        <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">
          {faults} faults out of {reference.length} references ({reference.length ? Math.round((faults / reference.length) * 100) : 0}% fault rate).
          OPT looks forward and breaks ties by the lowest frame index. LRU and FIFO break ties the same way.
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        {(["fifo", "lru", "opt"] as const).map((id) => (
          <Button key={id} size="sm" variant={algo === id ? "default" : "outline"} onClick={() => setAlgo(id)}>{id.toUpperCase()}</Button>
        ))}
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setText(BELADY_REFERENCE.join(" "))
            setFrames(3)
            setAlgo("fifo")
          }}
        >
          Belady preset
        </Button>
      </div>
      <label className="block text-sm">
        Reference string
        <Input value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <label className="block max-w-md text-sm">
        Frames: {frames}
        <Slider value={[frames]} min={1} max={8} step={1} onValueChange={(value) => setFrames(value[0] ?? 1)} />
      </label>
      <div className="overflow-x-auto rounded-xl border">
        <table className="text-center text-sm">
          <thead>
            <tr>
              {steps.map((step, index) => (
                <th key={index} className={`min-w-10 px-1 py-2 ${step.fault ? "text-red-700" : "text-emerald-700"}`}>{step.page}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: frames }, (_, row) => (
              <tr key={row}>
                {steps.map((step, index) => (
                  <td key={index} className={`border px-1 py-2 ${step.fault ? "bg-red-50 dark:bg-red-950/30" : "bg-emerald-50 dark:bg-emerald-950/20"}`}>
                    {step.frames[row] ?? "·"}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              {steps.map((step, index) => (
                <td key={index} className="px-1 py-1 text-[10px] text-muted-foreground">{step.fault ? (step.evicted ?? "F") : "hit"}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <aside className="rounded-xl border bg-card p-4 text-sm leading-6">
        <p className="font-semibold">Belady’s anomaly, same rules as the quiz</p>
        <p className="mt-1">
          String {BELADY_REFERENCE.join(", ")}. FIFO with 3 frames: {belady3} faults. FIFO with 4 frames: {belady4} faults.
          More frames made FIFO worse. LRU and OPT do not do this.
        </p>
      </aside>
    </div>
  )
}
