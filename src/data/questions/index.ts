import type { ModuleId, Question } from "../../types"
import { workbookQuestions } from "../workbook"
import { finalQuestions } from "./final"
import { formatQuestions } from "./formats"
import { officialSample, sampleStyle } from "./sample"
import { generatedQuestions } from "./generated"
import { partA } from "./part-a"
import { partB } from "./part-b"
import { partC } from "./part-c"

export const questions: Question[] = [
  ...partA,
  ...partB,
  ...partC,
  ...generatedQuestions,
  ...formatQuestions,
  ...finalQuestions,
  ...officialSample,
  ...sampleStyle,
  ...workbookQuestions,
]

export function questionsFor(moduleId: ModuleId) {
  return questions.filter((q) => q.moduleId === moduleId)
}
