import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { QuizRunner } from "../components/QuizRunner"
import { officialSample, sampleStyle } from "../data/questions/sample"

export function OfficialSamplePage() {
  const [which, setWhich] = useState<"official" | "style" | null>(null)
  const paper = which === "official" ? officialSample : which === "style" ? sampleStyle : null

  if (paper && which) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => setWhich(null)}>
          Back to the sample
        </Button>
        <QuizRunner
          title={which === "official" ? "Official sample questions" : "More in the sample’s style"}
          questions={paper}
          mode="practice"
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">3221B F26 Sample Questions</p>
        <h1 className="font-heading text-4xl">Official sample</h1>
        <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
          Prof. Jia Xu’s posted sample, in the order of the handout. True/false answers are the letters circled on the answer pages. The preemptive-SJF key lists waiting times as (0+10+1+1); the schedule’s turnarounds say P1 waits 10 and P2 waits 0, and the average 3 is unchanged. Question 5’s code uses BUFFER_SIZE 10. Question 2’s trace uses 9.
        </p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">
        <button type="button" className="rounded-2xl border bg-card p-5 text-left hover:border-primary" onClick={() => setWhich("official")}>
          <p className="font-heading text-2xl">Official sample</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{officialSample.length} questions: the nine true/false items, both buffer traces, the three schedules, the state diagram, and the pseudo C.</p>
        </button>
        <button type="button" className="rounded-2xl border bg-card p-5 text-left hover:border-primary" onClick={() => setWhich("style")}>
          <p className="font-heading text-2xl">More in this style</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{sampleStyle.length} variations: more true/false, other buffer sizes, RR with quantum 3, both SJFs, priority, a fork tree, Peterson, and the semaphore buffer.</p>
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        <Link to="/" className="underline-offset-4 hover:underline">Back to the dashboard</Link>
      </p>
    </div>
  )
}
