import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { searchContent } from "../lib/search"

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const hits = useMemo(() => searchContent(query), [query])

  useEffect(() => {
    if (open) {
      setQuery("")
      setActive(0)
      const id = window.setTimeout(() => inputRef.current?.focus(), 20)
      return () => window.clearTimeout(id)
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-h-[80vh] translate-y-0 gap-3 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Search the study guide</DialogTitle>
          <DialogDescription>Find chapters, definitions, formulas, and exam traps.</DialogDescription>
        </DialogHeader>
        <div className="border-b px-3 py-3">
          <Input
            ref={inputRef}
            value={query}
            placeholder="Search chapters, definitions, formulas, traps"
            aria-label="Search the study guide"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault()
                setActive((n) => Math.min(hits.length - 1, n + 1))
              } else if (event.key === "ArrowUp") {
                event.preventDefault()
                setActive((n) => Math.max(0, n - 1))
              } else if (event.key === "Enter" && hits[active]) {
                navigate(hits[active].to)
                onOpenChange(false)
              }
            }}
          />
        </div>
        <ul className="max-h-[60vh] overflow-y-auto px-2 pb-3" aria-label="Search results">
          {query.trim() && hits.length === 0 ? (
            <li className="px-3 py-6 text-sm text-muted-foreground">Nothing matched. Try “Belady”, “fork”, or “Need”.</li>
          ) : null}
          {hits.map((hit, index) => (
            <li key={hit.id}>
              <button
                type="button"
                className={`w-full rounded-lg px-3 py-2 text-left ${index === active ? "bg-muted" : "hover:bg-muted/70"}`}
                onMouseEnter={() => setActive(index)}
                onClick={() => {
                  navigate(hit.to)
                  onOpenChange(false)
                }}
              >
                <span className="text-[11px] font-semibold tracking-wide text-primary uppercase">{hit.kind}</span>
                <span className="mt-0.5 block font-medium">{hit.title}</span>
                <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{hit.detail}</span>
              </button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
