import { EXAM_MODULE_IDS } from "../data/modules"
import { questions } from "../data/questions"
import type { Question, QuestionKind } from "../types"

export const formats = {
  tf: "True / false",
  blank: "Fill in the blank",
  short: "Short answers",
  long: "Long answers",
  calc: "Calculations",
  diagram: "Diagrams",
  code: "Pseudo C",
} as const

export const examQuestions = questions.filter((q) => EXAM_MODULE_IDS.includes(q.moduleId))

export function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}

export function mix(count: number) {
  const buckets = EXAM_MODULE_IDS.map((id) => shuffle(examQuestions.filter((q) => q.moduleId === id)))
  const picked: Question[] = []
  const used = new Set<string>()
  while (picked.length < count && buckets.some((bucket) => bucket.length)) {
    for (const bucket of shuffle(buckets)) {
      let item = bucket.pop()
      while (item?.problemId && used.has(item.problemId)) item = bucket.pop()
      if (item) {
        picked.push(item)
        if (item.problemId) used.add(item.problemId)
      }
      if (picked.length === count) break
    }
  }
  return shuffle(picked)
}

// One guaranteed slot per chapter, plus seven slots sampled from the full final bank.
const core: Record<string, QuestionKind> = {
  ch1: "tf", ch2: "blank", ch3: "diagram", ch4: "short", ch5: "calc",
  ch6: "code", ch7: "code", ch9: "calc", ch10: "long",
}
const extra: QuestionKind[] = ["tf", "blank", "short", "long", "diagram", "calc", "calc"]

export function formatPaper() {
  const pool = shuffle(examQuestions)
  const picked: Question[] = []
  const used = new Set<string>()
  function take(kind: QuestionKind, chapter?: string) {
    const index = pool.findIndex((q) => q.kind === kind && (!chapter || q.moduleId === chapter) && (!q.problemId || !used.has(q.problemId)))
    if (index < 0) throw new Error(`Missing ${kind} question for ${chapter ?? "final"}`)
    const question = pool.splice(index, 1)[0]!
    if (question.problemId) used.add(question.problemId)
    picked.push(question)
  }
  for (const id of EXAM_MODULE_IDS) take(core[id], id)
  for (const kind of extra) take(kind)
  return shuffle(picked)
}
