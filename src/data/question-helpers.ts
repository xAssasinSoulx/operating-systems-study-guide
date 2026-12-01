import type { ModuleId, Question, QuestionKind } from "../types"

export function tf(
  id: string,
  moduleId: ModuleId,
  prompt: string,
  isTrue: boolean,
  explanation: string,
  concept: string,
): Question {
  return {
    id,
    moduleId,
    kind: "tf",
    prompt,
    choices: ["True", "False"],
    answer: isTrue ? 0 : 1,
    explanation,
    concept,
  }
}

export function mc(
  id: string,
  moduleId: ModuleId,
  prompt: string,
  choices: string[],
  answer: number,
  explanation: string,
  concept: string,
  kind: QuestionKind = "mc",
  code?: string,
): Question {
  return { id, moduleId, kind, prompt, choices, answer, explanation, concept, code }
}

export function bug(
  id: string,
  moduleId: ModuleId,
  prompt: string,
  code: string,
  choices: string[],
  answer: number,
  explanation: string,
  concept: string,
): Question {
  return mc(id, moduleId, prompt, choices, answer, explanation, concept, "bug", code)
}

export function calc(
  id: string,
  moduleId: ModuleId,
  prompt: string,
  value: number,
  explanation: string,
  concept: string,
  unit?: string,
  tolerance = 0.011,
): Question {
  return {
    id,
    moduleId,
    kind: "calc",
    prompt,
    answer: 0,
    numeric: { value, tolerance, unit },
    explanation,
    concept,
  }
}
