import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { flashcards } from "../data/cards"
import { notes } from "../data/notes"
import { questions } from "../data/questions"
import { EXAM_MODULE_IDS } from "../data/modules"
import { MODULE_IDS, type ModuleId, type ScoringMode } from "../types"

const KEY = "eecs3221-study-v1"

const TITLES = [
  "Novice",
  "Bootloader",
  "Process",
  "Scheduler",
  "Synchronizer",
  "Pager",
  "Deadlock doctor",
  "File system",
  "Kernel",
  "Finalist",
]

export type ExamRecord = {
  at: string
  label: string
  points: number
  total: number
  correct: number
  wrong: number
  skipped: number
  scoring: ScoringMode
}

type State = {
  mastered: Record<string, boolean>
  results: Record<string, "correct" | "wrong" | "skip" | "partial">
  missed: string[]
  cards: Record<string, number>
  xp: number
  streak: number
  lastStudyDate: string | null
  theme: "light" | "dark"
  scoring: ScoringMode
  labs: string[]
  exams: ExamRecord[]
}

const defaultState = (): State => ({
  mastered: {},
  results: {},
  missed: [],
  cards: {},
  xp: 0,
  streak: 0,
  lastStudyDate: null,
  theme: "light",
  scoring: "standard",
  labs: [],
  exams: [],
})

function todayISO() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${m}-${day}`
}

function yesterdayISO(today: string) {
  const [y, m, d] = today.split("-").map(Number)
  const dt = new Date(y!, m! - 1, d)
  dt.setDate(dt.getDate() - 1)
  const mm = String(dt.getMonth() + 1).padStart(2, "0")
  const dd = String(dt.getDate()).padStart(2, "0")
  return `${dt.getFullYear()}-${mm}-${dd}`
}

function withStudy(state: State): State {
  const today = todayISO()
  if (state.lastStudyDate === today) return state
  const streak = state.lastStudyDate === yesterdayISO(today) ? state.streak + 1 : 1
  return { ...state, streak, lastStudyDate: today }
}

function load(): State {
  const base = defaultState()
  if (typeof window === "undefined") return base
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      return {
        ...base,
        theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
      }
    }
    const parsed = JSON.parse(raw) as Partial<State>
    return { ...base, ...parsed, missed: parsed.missed ?? [], exams: parsed.exams ?? [], labs: parsed.labs ?? [] }
  } catch {
    return base
  }
}

export function levelProgress(xp: number) {
  let level = 1
  let span = 80
  let into = xp
  while (into >= span) {
    into -= span
    level += 1
    span += 40
  }
  const title = TITLES[Math.min(level, TITLES.length) - 1]!
  return { level, into, span, title: level > TITLES.length ? `${title} ${level}` : title }
}

export function moduleMastery(moduleId: ModuleId, state: State) {
  const sections = notes[moduleId]
  const qs = questions.filter((q) => q.moduleId === moduleId)
  const cards = flashcards.filter((c) => c.moduleId === moduleId)
  const sectionScore = sections.filter((s) => state.mastered[`${moduleId}:${s.id}`]).length / sections.length
  const quizScore = qs.length ? qs.filter((q) => state.results[q.id] === "correct").length / qs.length : 0
  const cardScore = cards.length ? cards.filter((c) => (state.cards[c.id] ?? 0) >= 2).length / cards.length : 0
  return sectionScore * 0.45 + quizScore * 0.4 + cardScore * 0.15
}

type Api = {
  state: State
  level: ReturnType<typeof levelProgress>
  overall: number
  byModule: Record<ModuleId, number>
  toggleSection: (moduleId: ModuleId, sectionId: string) => void
  recordAnswer: (id: string, result: "correct" | "wrong" | "skip" | "partial") => void
  gradeCard: (id: string, gotIt: boolean) => void
  setTheme: (theme: "light" | "dark") => void
  setScoring: (scoring: ScoringMode) => void
  markLab: (id: string) => void
  recordExam: (exam: ExamRecord) => void
  reset: () => void
}

const Ctx = createContext<Api | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
    document.documentElement.classList.toggle("dark", state.theme === "dark")
  }, [state])

  const api = useMemo<Api>(() => {
    const byModule = Object.fromEntries(MODULE_IDS.map((id) => [id, moduleMastery(id, state)])) as Record<
      ModuleId,
      number
    >
    const overall = EXAM_MODULE_IDS.reduce((sum, id) => sum + byModule[id], 0) / EXAM_MODULE_IDS.length
    return {
      state,
      level: levelProgress(state.xp),
      overall,
      byModule,
      toggleSection: (moduleId, sectionId) => {
        const key = `${moduleId}:${sectionId}`
        setState((prev) => {
          const nextOn = !prev.mastered[key]
          const studied = withStudy(prev)
          return {
            ...studied,
            mastered: { ...studied.mastered, [key]: nextOn },
            xp: Math.max(0, studied.xp + (nextOn ? 20 : -20)),
          }
        })
      },
      recordAnswer: (id, result) => {
        setState((prev) => {
          const studied = withStudy(prev)
          if (result === "skip") return studied
          const missed = studied.missed.filter((item) => item !== id)
          if (result !== "correct") missed.push(id)
          const xp = studied.xp + (result === "correct" ? 12 : result === "wrong" ? 2 : 0)
          return { ...studied, results: { ...studied.results, [id]: result }, missed, xp }
        })
      },
      gradeCard: (id, gotIt) => {
        setState((prev) => {
          const studied = withStudy(prev)
          const box = gotIt ? Math.min(3, (studied.cards[id] ?? 0) + 1) : 0
          return {
            ...studied,
            cards: { ...studied.cards, [id]: box },
            xp: studied.xp + (gotIt ? 6 : 1),
          }
        })
      },
      setTheme: (theme) => setState((prev) => ({ ...prev, theme })),
      setScoring: (scoring) => setState((prev) => ({ ...prev, scoring })),
      markLab: (id) => {
        setState((prev) => {
          if (prev.labs.includes(id)) return withStudy(prev)
          const studied = withStudy(prev)
          return { ...studied, labs: [...studied.labs, id], xp: studied.xp + 30 }
        })
      },
      recordExam: (exam) => {
        setState((prev) => {
          const studied = withStudy(prev)
          const existing = studied.exams.some((item) => item.at === exam.at)
          const exams = [exam, ...studied.exams.filter((item) => item.at !== exam.at)].slice(0, 8)
          return { ...studied, exams, xp: studied.xp + (existing ? 0 : 25) }
        })
      },
      reset: () => setState((prev) => ({ ...defaultState(), theme: prev.theme })),
    }
  }, [state])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useProgress() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useProgress outside provider")
  return ctx
}
