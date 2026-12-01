import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useProgress } from "../../lib/progress"

type Alarm = { id: number; label: string; expire: number; firedAt: number | null }
type Lane = { mode: "mutex" | "cond"; alarms: Alarm[]; sleepUntil: number | null; log: string[] }
type World = { now: number; nextId: number; lanes: [Lane, Lane] }

function lane(mode: "mutex" | "cond"): Lane {
  return { mode, alarms: [], sleepUntil: null, log: [] }
}

function pending(item: Lane) {
  return item.alarms.filter((alarm) => alarm.firedAt === null).sort((a, b) => a.expire - b.expire || a.id - b.id)
}

function pushLog(item: Lane, message: string) {
  item.log = [message, ...item.log].slice(0, 8)
}

function arm(world: World, item: Lane) {
  const due = pending(item).filter((alarm) => alarm.expire <= world.now)
  if (due.length > 0) {
    for (const alarm of due) {
      alarm.firedAt = world.now
      pushLog(item, `t=${world.now} fire ${alarm.label}, due ${alarm.expire}, late ${world.now - alarm.expire}`)
    }
    arm(world, item)
    return
  }
  const head = pending(item)[0]
  if (!head) {
    item.sleepUntil = world.now + 1
    pushLog(item, `t=${world.now} list empty, sleep 1s`)
    return
  }
  item.sleepUntil = head.expire
  pushLog(item, `t=${world.now} wait until ${head.expire} for ${head.label}`)
}

function addBoth(world: World, label: string, inSeconds: number): World {
  const next: World = structuredClone(world)
  next.nextId += 1
  for (const item of next.lanes) {
    const alarm = { id: next.nextId, label, expire: next.now + inSeconds, firedAt: null }
    item.alarms.push(alarm)
    pushLog(item, `t=${next.now} insert ${label} due ${alarm.expire}`)
    if (item.mode === "cond") {
      const head = pending(item)[0]
      if (head?.id === alarm.id) {
        pushLog(item, `t=${next.now} new head is sooner → pthread_cond_signal`)
        arm(next, item)
      }
    } else if (item.sleepUntil !== null && alarm.expire < item.sleepUntil) {
      pushLog(item, `t=${next.now} earlier alarm, but sleep() does not wake`)
    } else if (item.sleepUntil === null) {
      arm(next, item)
    }
  }
  return next
}

function tick(world: World): World {
  const next: World = structuredClone(world)
  next.now += 1
  for (const item of next.lanes) {
    if (item.sleepUntil !== null && next.now >= item.sleepUntil) {
      pushLog(item, `t=${next.now} wake`)
      item.sleepUntil = null
      arm(next, item)
    } else {
      pushLog(item, `t=${next.now} still waiting until ${item.sleepUntil}`)
    }
  }
  return next
}

function fresh(): World {
  return { now: 0, nextId: 0, lanes: [lane("mutex"), lane("cond")] }
}

type Who = "producer" | "consumer"
type Sem = "empty" | "full" | "mutex"
type BB = {
  cap: number
  buf: (number | null)[]
  nextIn: number
  nextOut: number
  empty: number
  full: number
  mutex: number
  holder: Who | null
  pc: Record<Who, number>
  blocked: Partial<Record<Who, Sem>>
  buggy: boolean
  log: string[]
  seq: number
}

function program(who: Who, buggy: boolean) {
  if (who === "producer") {
    return buggy
      ? ["wait(mutex)", "wait(empty)", "insert", "signal(mutex)", "signal(full)"]
      : ["wait(empty)", "wait(mutex)", "insert", "signal(mutex)", "signal(full)"]
  }
  return ["wait(full)", "wait(mutex)", "remove", "signal(mutex)", "signal(empty)"]
}

function blankBuffer(buggy: boolean): BB {
  return {
    cap: 3,
    buf: [null, null, null],
    nextIn: 0,
    nextOut: 0,
    empty: 3,
    full: 0,
    mutex: 1,
    holder: null,
    pc: { producer: 0, consumer: 0 },
    blocked: {},
    buggy,
    log: [],
    seq: 0,
  }
}

function stepBuffer(state: BB, who: Who): BB {
  const s: BB = structuredClone(state)
  const code = program(who, s.buggy)
  const instr = code[s.pc[who]!]!
  const note = (message: string) => {
    s.log = [message, ...s.log].slice(0, 10)
  }
  if (instr.startsWith("wait")) {
    const sem = instr.slice(5, -1) as Sem
    const value = sem === "empty" ? s.empty : sem === "full" ? s.full : s.mutex
    if (value <= 0) {
      s.blocked[who] = sem
      note(`${who} blocks in ${instr}`)
      return s
    }
    if (sem === "empty") s.empty -= 1
    else if (sem === "full") s.full -= 1
    else {
      s.mutex -= 1
      s.holder = who
    }
    delete s.blocked[who]
    note(`${who} passes ${instr}`)
  } else if (instr === "insert") {
    s.seq += 1
    s.buf[s.nextIn] = s.seq
    s.nextIn = (s.nextIn + 1) % s.cap
    note(`producer inserts ${s.seq}`)
  } else if (instr === "remove") {
    const item = s.buf[s.nextOut]
    s.buf[s.nextOut] = null
    s.nextOut = (s.nextOut + 1) % s.cap
    note(`consumer removes ${item}`)
  } else {
    const sem = instr.slice(7, -1) as Sem
    if (sem === "empty") s.empty += 1
    else if (sem === "full") s.full += 1
    else {
      s.mutex += 1
      s.holder = null
    }
    note(`${who} ${instr}`)
  }
  s.pc[who] = (s.pc[who]! + 1) % code.length
  return s
}

function deadlocked(state: BB) {
  return (
    (state.holder === "producer" && state.blocked.producer === "empty" && state.blocked.consumer === "mutex") ||
    (state.holder === "consumer" && state.blocked.consumer === "full" && state.blocked.producer === "mutex")
  )
}

const CHECKS = [
  {
    prompt: "Two threads insert into one linked list. You need exclusion, and the thread that locked must be the one that unlocks.",
    answer: "Mutex",
    why: "A mutex has ownership. A semaphore can be signaled by someone else, which is the wrong tool for protecting the list.",
  },
  {
    prompt: "A buffer has n empty slots. The producer must block when none remain, and the count must stick even if the consumer has not arrived.",
    answer: "Counting semaphore",
    why: "empty starts at n. sem_wait decrements, sem_post is remembered. A condition signal would be lost if the producer had not started waiting yet, unless you also keep a count — which is the semaphore.",
  },
  {
    prompt: "The alarm thread must sleep until a time, and wake early when a sooner alarm is inserted.",
    answer: "Condition variable",
    why: "pthread_cond_timedwait sleeps until the head's expiration and returns early on pthread_cond_signal. sleep() cannot be signalled. That is the alarm_cond fix.",
  },
  {
    prompt: "You want to record 'one item was produced' before any consumer is waiting, and have the later wait succeed.",
    answer: "Semaphore",
    why: "sem_post stores the event. pthread_cond_signal with nobody waiting disappears. The alarm list works with a condition variable only because the list itself stores the state.",
  },
]

export function SyncLab() {
  const { markLab } = useProgress()
  const [world, setWorld] = useState<World>(fresh)
  const [delay, setDelay] = useState(5)
  const [label, setLabel] = useState("A")
  const [open, setOpen] = useState<number | null>(null)
  const [buffer, setBuffer] = useState<BB>(() => blankBuffer(false))

  useEffect(() => {
    markLab("sync")
  }, [markLab])

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs text-muted-foreground"><Link to="/labs">Labs</Link> / Synchronization</p>
        <h1 className="font-heading text-4xl">Synchronization and pthreads</h1>
      </header>

      <section className="grid gap-3 md:grid-cols-2">
        {CHECKS.map((check, index) => (
          <button key={check.prompt} type="button" className="rounded-2xl border bg-card p-4 text-left" onClick={() => setOpen(open === index ? null : index)}>
            <p className="leading-6">{check.prompt}</p>
            {open === index ? (
              <p className="mt-2 text-sm leading-6"><span className="font-semibold">{check.answer}. </span>{check.why}</p>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">Reveal the primitive</p>
            )}
          </button>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl">alarm_mutex versus alarm_cond</h2>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          Both lanes share the clock. The mutex lane sleeps until the head it already observed. The condition lane recomputes when a sooner alarm is inserted. Play the scenario: alarm A in 10 seconds, step once, then alarm B in 2 seconds.
        </p>
        <div className="flex flex-wrap gap-2">
          <label className="text-sm">Message
            <input className="ml-2 w-16 rounded-md border bg-transparent px-2 py-1" value={label} onChange={(event) => setLabel(event.target.value || "A")} />
          </label>
          <label className="text-sm">In seconds
            <input className="ml-2 w-16 rounded-md border bg-transparent px-2 py-1" type="number" min={1} value={delay} onChange={(event) => setDelay(Math.max(1, Number(event.target.value) || 1))} />
          </label>
          <Button onClick={() => setWorld(addBoth(world, label, delay))}>Insert</Button>
          <Button variant="outline" onClick={() => setWorld(tick(world))}>Step 1s</Button>
          <Button variant="secondary" onClick={() => {
            let next = fresh()
            next = addBoth(next, "A", 10)
            next = tick(next)
            next = addBoth(next, "B", 2)
            for (let i = 0; i < 10; i++) next = tick(next)
            setWorld(next)
          }}>Play the late-alarm scenario</Button>
          <Button variant="ghost" onClick={() => setWorld(fresh())}>Reset</Button>
        </div>
        <p className="text-sm">Shared clock t = {world.now}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {world.lanes.map((item) => (
            <div key={item.mode} className="rounded-2xl border bg-card p-4">
              <h3 className="font-heading text-xl">{item.mode === "mutex" ? "alarm_mutex" : "alarm_cond"}</h3>
              <p className="text-sm text-muted-foreground">Waiting until t = {item.sleepUntil ?? "—"}</p>
              <ul className="mt-2 text-sm">
                {item.alarms.map((alarm) => (
                  <li key={alarm.id}>
                    {alarm.label} due {alarm.expire} {alarm.firedAt === null ? "(pending)" : `fired at ${alarm.firedAt}, late ${alarm.firedAt - alarm.expire}`}
                  </li>
                ))}
              </ul>
              <ol className="mt-3 space-y-1 font-mono text-xs leading-5">
                {item.log.map((line, index) => <li key={index}>{line}</li>)}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-2xl">Bounded buffer</h2>
        <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
          Correct code waits for a slot before it waits for the mutex. The buggy producer takes the mutex first. Fill the buffer, then step the consumer: the buggy order deadlocks, the textbook order does not.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant={buffer.buggy ? "outline" : "default"} onClick={() => setBuffer(blankBuffer(false))}>Correct order</Button>
          <Button variant={buffer.buggy ? "default" : "outline"} onClick={() => setBuffer(blankBuffer(true))}>Buggy order</Button>
          <Button onClick={() => setBuffer(stepBuffer(buffer, "producer"))}>Step producer</Button>
          <Button variant="outline" onClick={() => setBuffer(stepBuffer(buffer, "consumer"))}>Step consumer</Button>
        </div>
        {deadlocked(buffer) ? (
          <p className="rounded-xl border border-destructive bg-red-50 px-3 py-2 text-sm dark:bg-red-950/40">
            Deadlock. The thread holding the mutex is waiting on a semaphore that only the other thread can signal, and the other thread needs the mutex.
          </p>
        ) : null}
        <div className="grid gap-3 md:grid-cols-2">
          {(["producer", "consumer"] as Who[]).map((who) => (
            <div key={who} className="rounded-xl border p-3 font-mono text-sm leading-6">
              {program(who, buffer.buggy).map((instr, index) => (
                <p key={instr} className={index === buffer.pc[who] ? "bg-primary/15 font-semibold" : ""}>
                  {index === buffer.pc[who] ? "→ " : "  "}{instr}
                  {buffer.blocked[who] && index === buffer.pc[who] ? "  (blocked)" : ""}
                </p>
              ))}
            </div>
          ))}
        </div>
        <p className="font-mono text-sm">
          buffer [{buffer.buf.map((item) => item ?? "_").join(" ")}] · empty {buffer.empty} · full {buffer.full} · mutex {buffer.mutex}
          {buffer.holder ? ` · held by ${buffer.holder}` : ""}
        </p>
        <ol className="font-mono text-xs leading-5">
          {buffer.log.map((line, index) => <li key={index}>{line}</li>)}
        </ol>
      </section>
    </div>
  )
}
