import type { ModuleId, Question } from "../../types"
import { generatedQuestions } from "./generated"
import { partA } from "./part-a"
import { partB } from "./part-b"
import { partC } from "./part-c"

export const questions: Question[] = [...partA, ...partB, ...partC, ...generatedQuestions]

export function questionsFor(moduleId: ModuleId) {
  return questions.filter((q) => q.moduleId === moduleId)
}
