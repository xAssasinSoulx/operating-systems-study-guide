import { useEffect, useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { cardsFor, flashcards } from "../data/cards"
import { moduleById, modules } from "../data/modules"
import { useProgress } from "../lib/progress"

export function CardsHome() {
  return (
    <div>
      <h1 className="font-heading text-4xl">Flashcards</h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
        {flashcards.length} cards drawn from the definitions and formulas. Space flips a card. The right arrow means you got it. The left arrow sends it back.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/cards/final" className="rounded-2xl border border-primary bg-card p-4">
          <p className="font-heading text-2xl">Final exam only</p>
          <p className="text-sm text-muted-foreground">{cardsFor("final").length} cards · Chapters 1–7, 9 and 10</p>
        </Link>
        <Link to="/cards/all" className="rounded-2xl border bg-card p-4 hover:border-primary">
          <p className="font-heading text-2xl">All modules</p>
          <p className="text-sm text-muted-foreground">{flashcards.length} cards</p>
        </Link>
        {modules.map((mod) => (
          <Link key={mod.id} to={`/cards/${mod.id}`} className="rounded-2xl border bg-card p-4 hover:border-primary">
            <p className="text-xs text-muted-foreground">{mod.chapterLabel}{mod.onExam ? "" : " · Outside final"}</p>
            <p className="font-heading text-xl">{mod.title}</p>
            <p className="text-sm text-muted-foreground">{cardsFor(mod.id).length} cards</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function CardDeck() {
  const { moduleId = "all" } = useParams()
  return <Deck key={moduleId} moduleId={moduleId} />
}

function Deck({ moduleId }: { moduleId: string }) {
  const deck = useMemo(() => {
    const mod = moduleById(moduleId)
    return cardsFor(mod ? mod.id : moduleId === "final" ? "final" : "all")
  }, [moduleId])
  const { state, gradeCard } = useProgress()
  const [order, setOrder] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [again, setAgain] = useState<typeof deck>([])
  const sequence = [...deck, ...again]
  const card = sequence[order]

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (document.querySelector('[role="dialog"]') || target?.matches("input, textarea, [contenteditable]")) return
      if (event.key === " ") {
        event.preventDefault()
        setFlipped((value) => !value)
      } else if (event.key === "ArrowRight") {
        grade(true)
      } else if (event.key === "ArrowLeft") {
        grade(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  function grade(gotIt: boolean) {
    if (!card) return
    gradeCard(card.id, gotIt)
    setFlipped(false)
    if (!gotIt) setAgain((items) => [...items, card])
    setOrder((value) => value + 1)
  }

  if (!card) return <div className="space-y-4"><h1 className="font-heading text-3xl">Deck complete</h1>
    <Button onClick={() => { setOrder(0); setAgain([]); setFlipped(false) }}>Start again</Button>
    <Link to="/cards" className="ml-4">Choose another deck</Link></div>
  const box = state.cards[card.id] ?? 0
  const title = moduleId === "final" ? "Final exam" : moduleId === "all" ? "All modules" : moduleById(moduleId)?.title

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-sm text-muted-foreground">{title} · card {order + 1} of {sequence.length} · box {box}/3</p>
      <button
        type="button"
        className="mt-3 min-h-64 w-full rounded-2xl border bg-card p-6 text-left"
        onClick={() => setFlipped((value) => !value)}
        aria-label={flipped ? "Card back" : "Card front"}
      >
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">{flipped ? "Back" : "Front"}</p>
        <p className="mt-3 whitespace-pre-wrap font-heading text-2xl leading-snug">{flipped ? card.back : card.front}</p>
      </button>
      <div className="mt-4 flex gap-2">
        <Button variant="outline" className="flex-1" onClick={() => grade(false)}>
          Review again
        </Button>
        <Button className="flex-1" onClick={() => grade(true)}>
          Got it
        </Button>
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">Space flips · ← again · → got it</p>
    </div>
  )
}
