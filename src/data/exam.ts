export const examStart = "2026-12-17T14:00:00-05:00"
export const examLocation = "DB 0001"

const eastern = { timeZone: "America/Toronto" }
const start = new Date(examStart)
const day = start.toLocaleDateString("en-US", { ...eastern, dateStyle: "full" })
const time = start.toLocaleTimeString("en-US", { ...eastern, timeStyle: "short" })
export const examSchedule = `${day} · ${time} ET · ${examLocation}`
