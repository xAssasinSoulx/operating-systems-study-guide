export const MODULE_IDS = [
  "ch1",
  "ch2",
  "ch3",
  "ch4",
  "ch5",
  "ch6",
  "ch7",
  "ch8",
  "ch9",
  "ch10",
  "fs",
] as const

export type ModuleId = (typeof MODULE_IDS)[number]

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "intuition"; text: string }
  | { type: "def"; term: string; text: string }
  | { type: "formula"; name: string; expr: string; note?: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { type: "code"; lang?: string; caption?: string; code: string }
  | { type: "trap"; title: string; text: string }
  | { type: "list"; items: string[] }

export type Section = {
  id: string
  title: string
  blocks: Block[]
}

export type QuestionKind =
  | "tf"
  | "mc"
  | "calc"
  | "bug"
  | "blank"
  | "short"
  | "long"
  | "diagram"
  | "code"

export type Question = {
  id: string
  moduleId: ModuleId
  kind: QuestionKind
  problemId?: string
  prompt: string
  code?: string
  choices?: string[]
  /** Index into choices for tf / mc / bug. Unused for typed and self-graded kinds. */
  answer: number
  numeric?: { value: number; tolerance?: number; unit?: string }
  /** Fill-in answers. Matching is case-insensitive and ignores extra spaces and punctuation. */
  accepted?: string[]
  /** Self-graded kinds reveal this model answer instead of an index. */
  model?: string
  rubric?: string
  /** ASCII art, or an SVG document string starting with "<svg". */
  diagram?: string
  explanation: string
  concept: string
}

export function isSelfGraded(kind: QuestionKind) {
  return kind === "short" || kind === "long" || kind === "diagram" || kind === "code"
}

export type Flashcard = {
  id: string
  moduleId: ModuleId
  front: string
  back: string
}

export type ModuleInfo = {
  id: ModuleId
  chapterLabel: string
  courseModule: string
  title: string
  subtitle: string
  badge?: string
  badgeTone?: "bonus" | "preview"
  summary: string
  color: string
  /** Included in the 17 December 2026 final (OSC chapters 1–7 and 9–10). */
  onExam: boolean
}

export type ScoringMode = "standard" | "penalty"
