import type { ModuleId, Section } from "../../types"
import { ch1, ch2, ch3, ch4 } from "./early"
import { gapCh1, gapCh3, gapCh9, gapCh10 } from "./gaps"
import { fs, ch9, ch10 } from "./late"
import { ch5, ch6, ch7, ch8 } from "./mid"

export const notes: Record<ModuleId, Section[]> = {
  ch1: [...ch1, ...gapCh1],
  ch2,
  ch3: [...ch3, ...gapCh3],
  ch4,
  ch5,
  ch6,
  ch7,
  ch8,
  ch9: [...ch9, ...gapCh9],
  ch10: [...ch10, ...gapCh10],
  fs,
}

export function allSections() {
  return (Object.entries(notes) as [ModuleId, Section[]][]).flatMap(([moduleId, sections]) =>
    sections.map((section) => ({ moduleId, section })),
  )
}
