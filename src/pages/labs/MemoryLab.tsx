import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { freeBlock, pageFaultEffectiveAccess, pageTableSize, place, tlbEffectiveAccess, translateAddress, type MemBlock } from "../../lib/algorithms"
import { useProgress } from "../../lib/progress"

const START: MemBlock[] = [
  { start: 0, size: 100, name: null },
  { start: 100, size: 20, name: "A" },
  { start: 120, size: 50, name: null },
  { start: 170, size: 20, name: "B" },
  { start: 190, size: 200, name: null },
  { start: 390, size: 20, name: "C" },
  { start: 410, size: 80, name: null },
]

export function MemoryLab() {
  const { markLab } = useProgress()
  const [blocks, setBlocks] = useState<MemBlock[]>(START.map((b) => ({ ...b })))
  const [policy, setPolicy] = useState<"first" | "best" | "worst">("first")
  const [size, setSize] = useState(40)
  const [seq, setSeq] = useState(1)
  const [message, setMessage] = useState("Request 40, then 90, then 60. The three policies diverge.")
  const [logical, setLogical] = useState(4200)
  const [pageSize, setPageSize] = useState(1024)
  const [tableText, setTableText] = useState("5, 8, 1, 6, 7, 2")
  const [hit, setHit] = useState(0.8)
  const [tlb, setTlb] = useState(20)
  const [mem, setMem] = useState(100)
  const [levels, setLevels] = useState(1)
  const [faultRate, setFaultRate] = useState(0.001)
  const [faultNs, setFaultNs] = useState(8_000_000)
  const [faultMem, setFaultMem] = useState(200)
  const [virt, setVirt] = useState(32)
  const pte = 4

  useEffect(() => {
    markLab("memory")
  }, [markLab])

  const pageTable = useMemo(
    () => tableText.split(/[^0-9-]+/).filter(Boolean).map(Number),
    [tableText],
  )
  const translated = translateAddress(logical, pageSize, pageTable)
  const eat = tlbEffectiveAccess(hit, tlb, mem, levels)
  const faultEat = pageFaultEffectiveAccess(faultRate, faultMem, faultNs)
  const tableBytes = pageSize > 0 && Number.isInteger(Math.log2(pageSize)) ? pageTableSize(2 ** virt, pageSize, pte) : null
  const total = blocks.reduce((sum, block) => sum + block.size, 0)

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs text-muted-foreground"><Link to="/labs">Labs</Link> / Memory</p>
        <h1 className="font-heading text-4xl">Memory and paging</h1>
      </header>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl">Contiguous allocation</h2>
        <div className="flex flex-wrap gap-2">
          {(["first", "best", "worst"] as const).map((id) => (
            <Button key={id} size="sm" variant={policy === id ? "default" : "outline"} onClick={() => setPolicy(id)}>
              {id} fit
            </Button>
          ))}
          <Button size="sm" variant="secondary" onClick={() => { setBlocks(START.map((b) => ({ ...b }))); setSeq(1); setMessage("Reset.") }}>Reset holes</Button>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm">Request size
            <Input type="number" min={1} value={size} onChange={(event) => setSize(Math.max(1, Number(event.target.value) || 1))} />
          </label>
          <Button onClick={() => {
            const name = `J${seq}`
            const placed = place(blocks, name, size, policy)
            setBlocks(placed.blocks)
            setSeq(seq + 1)
            setMessage(placed.ok ? `${name} placed at ${placed.address} by ${policy} fit.` : `${name} does not fit in any hole.`)
          }}>Allocate</Button>
        </div>
        <p className="text-sm">{message}</p>
        <div className="flex h-16 overflow-hidden rounded-xl border" aria-label="Memory map">
          {blocks.map((block) => (
            <button
              key={`${block.start}-${block.name}`}
              type="button"
              className={`h-full border-r text-xs ${block.name ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              style={{ width: `${(block.size / total) * 100}%` }}
              onClick={() => block.name && setBlocks(freeBlock(blocks, block.name))}
              title={block.name ? `Free ${block.name}` : "Hole"}
            >
              {block.name ?? "free"} {block.size}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Click an allocated block to free it. Adjacent holes coalesce.</p>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl">Logical to physical</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Logical address
            <Input type="number" value={logical} onChange={(event) => setLogical(Number(event.target.value) || 0)} />
          </label>
          <label className="text-sm">Page size
            <Input type="number" value={pageSize} onChange={(event) => setPageSize(Number(event.target.value) || 1)} />
          </label>
          <label className="text-sm">Frames for pages 0, 1, 2… (−1 invalid)
            <Input value={tableText} onChange={(event) => setTableText(event.target.value)} />
          </label>
        </div>
        <div className="rounded-xl border bg-card p-4 font-mono text-sm leading-7">
          {translated.fault ? (
            <p>Page {translated.page} is outside the table or marked invalid. That is a fault, not a translation.</p>
          ) : (
            <p>
              page = floor({logical} / {pageSize}) = {translated.page}
              <br />
              offset = {logical} mod {pageSize} = {translated.offset} ({translated.offsetBits} offset bits)
              <br />
              frame = {translated.frame}
              <br />
              physical = {translated.frame} × {pageSize} + {translated.offset} = {translated.physical}
            </p>
          )}
        </div>
        {tableBytes ? (
          <p className="text-sm leading-6">
            A 2^{virt}-byte virtual space with this page size and {pte}-byte entries needs {tableBytes.entries} page-table entries, {tableBytes.bytes} bytes. VPN bits {tableBytes.vpnBits}, offset bits {tableBytes.offsetBits}.
          </p>
        ) : (
          <p className="text-sm text-destructive">Page size must be a power of two for the bit split.</p>
        )}
        <label className="block max-w-xs text-sm">Virtual address bits
          <Input type="number" min={12} max={48} value={virt} onChange={(event) => setVirt(Number(event.target.value) || 32)} />
        </label>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-4">
          <h2 className="font-heading text-2xl">TLB effective access</h2>
          <p className="mt-1 text-sm text-muted-foreground">Use this when the question gives a hit ratio and a TLB time. It is not the page-fault formula.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <label>Hit ratio <Input type="number" step="0.01" min={0} max={1} value={hit} onChange={(e) => setHit(Math.max(0, Math.min(1, Number(e.target.value))))} /></label>
            <label>TLB ns <Input type="number" value={tlb} onChange={(e) => setTlb(Number(e.target.value) || 0)} /></label>
            <label>Memory ns <Input type="number" value={mem} onChange={(e) => setMem(Number(e.target.value) || 0)} /></label>
            <label>Page-table levels <Input type="number" min={1} value={levels} onChange={(e) => setLevels(Math.max(1, Number(e.target.value) || 1))} /></label>
          </div>
          <p className="mt-3 font-mono text-sm leading-6">
            EAT = {hit}×({tlb}+{mem}) + {Number((1 - hit).toPrecision(10))}×({tlb}+{levels + 1}×{mem}) = {eat.toFixed(2)} ns
          </p>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <h2 className="font-heading text-2xl">Page-fault effective access</h2>
          <p className="mt-1 text-sm text-muted-foreground">Use this when the question gives a fault rate p. Do not plug a TLB hit ratio in here.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <label>Fault rate p <Input type="number" step="0.0001" min={0} max={1} value={faultRate} onChange={(e) => setFaultRate(Math.max(0, Math.min(1, Number(e.target.value))))} /></label>
            <label>Memory ns <Input type="number" value={faultMem} onChange={(e) => setFaultMem(Number(e.target.value) || 0)} /></label>
            <label className="col-span-2">Fault service ns <Input type="number" value={faultNs} onChange={(e) => setFaultNs(Number(e.target.value) || 0)} /></label>
          </div>
          <p className="mt-3 font-mono text-sm leading-6">
            EAT = (1−{faultRate})×{faultMem} + {faultRate}×{faultNs} = {faultEat.toFixed(2)} ns
          </p>
        </div>
      </section>
    </div>
  )
}
