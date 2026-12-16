import { isSelfGraded, type Question, type ScoringMode } from "../types"

export type Outcome = "correct" | "wrong" | "skip" | "partial"

export function normalizeAnswer(raw: string) {
  return raw
    .toLowerCase()
    .replace(/[`'".,;:!?()[\]{}]/g, "")
    .replace(/[_/-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function blankMatches(raw: string, accepted: string[]) {
  const value = normalizeAnswer(raw)
  if (!value) return false
  return accepted.some((option) => normalizeAnswer(option) === value)
}

export function parseNumber(raw: string) {
  const input = raw.trim()
  if (!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(input)) return null
  const value = Number(input.replace(/,/g, ""))
  return Number.isFinite(value) ? value : null
}

export function judge(question: Question, choice: number | null, raw: string, skipped: boolean): Outcome {
  if (skipped) return "skip"
  if (isSelfGraded(question.kind)) return "skip"
  if (question.kind === "blank") {
    return blankMatches(raw, question.accepted ?? []) ? "correct" : raw.trim() ? "wrong" : "skip"
  }
  if (question.numeric) {
    const value = parseNumber(raw)
    if (value === null) return raw.trim() ? "wrong" : "skip"
    const tolerance = question.numeric.tolerance ?? 0.011
    return Math.abs(value - question.numeric.value) <= tolerance + 1e-9 ? "correct" : "wrong"
  }
  if (choice === null) return "skip"
  return choice === question.answer ? "correct" : "wrong"
}

export function tally(outcomes: Outcome[], scoring: ScoringMode) {
  const correct = outcomes.filter((item) => item === "correct").length
  const wrong = outcomes.filter((item) => item === "wrong").length
  const skipped = outcomes.filter((item) => item === "skip").length
  const partial = outcomes.filter((item) => item === "partial").length
  const points = correct + partial * 0.5 + (scoring === "penalty" ? wrong * -0.5 : 0)
  return { correct, wrong, skipped, partial, points, total: outcomes.length }
}

export function formatPoints(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}
