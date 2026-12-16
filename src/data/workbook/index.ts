import { foundations } from "./foundations"
import { concurrency } from "./concurrency"
import { memory } from "./memory"

export const workbook = [...foundations, ...concurrency, ...memory]
export const workbookQuestions = workbook.flatMap((p) => p.questions)
