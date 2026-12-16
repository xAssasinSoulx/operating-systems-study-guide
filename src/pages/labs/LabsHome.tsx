import { Link } from "react-router-dom"

const labs = [
  { to: "/labs/scheduling", title: "CPU scheduling", text: "FCFS, SJF, SRTF, priority, and round robin, with a Gantt chart and the waiting-time arithmetic." },
  { to: "/labs/pages", title: "Page replacement", text: "FIFO, Optimal, LRU and clock. Includes the one-click Belady anomaly." },
  { to: "/labs/memory", title: "Memory and paging", text: "First, best, and worst fit, a logical-to-physical translator, and both EAT formulas." },
  { to: "/labs/banker", title: "Banker's algorithm · Outside final", text: "Need, the safety algorithm, and a resource-request check on the OSC example." },
  { to: "/labs/sync", title: "Synchronization and pthreads", text: "Mutex versus semaphore versus condition variable, the alarm wakeup, and a bounded buffer you can deadlock." },
]

export function LabsHome() {
  return (
    <div>
      <h1 className="font-heading text-4xl">Mini-labs</h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
        These are the calculations and traces that are slow on paper and fast once you can see the state. The numbers match the quiz, because both call the same code.
      </p>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {labs.map((lab) => (
          <Link key={lab.to} to={lab.to} className="rounded-2xl border bg-card p-5 hover:border-primary">
            <h2 className="font-heading text-2xl">{lab.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{lab.text}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
