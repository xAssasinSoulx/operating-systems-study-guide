import type { ModuleId, Question } from "../../types"

type Part = Pick<Question, "prompt" | "kind" | "explanation" | "model" | "rubric" | "accepted" | "numeric" | "choices" | "answer">

export function number(prompt: string, value: number, unit: string, explanation: string, tolerance = 0): Part {
  return { kind: "calc", prompt, numeric: { value, unit, tolerance }, explanation, answer: 0 }
}

export function blank(prompt: string, accepted: string[], explanation: string): Part {
  return { kind: "blank", prompt, accepted, explanation, answer: 0 }
}

export function claim(prompt: string, correct: boolean, explanation: string): Part {
  return { kind: "tf", prompt, choices: ["True", "False"], answer: correct ? 0 : 1, explanation }
}

export function write(kind: "short" | "long" | "code" | "diagram", prompt: string, model: string, explanation: string, rubric: string): Part {
  return { kind, prompt, model, explanation, rubric, answer: 0 }
}

// The workbook shows the shared setup once. Randomized quizzes need it on every part.
export function problem(id: string, title: string, section: string, setup: string, hint: string, parts: Part[]) {
  const moduleId = ("ch" + id.split(".")[0]) as ModuleId
  const challenge = id.endsWith(".x")
  const questions = parts.map((part, i): Question => ({
    ...part,
    id: "work-" + id + "-" + String.fromCharCode(97 + i),
    moduleId,
    problemId: id,
    concept: title,
    prompt: setup + "\n\n" + part.prompt,
  }))
  return { id, title, section, setup, hint, moduleId, challenge, questions, parts }
}

export type Problem = ReturnType<typeof problem>
