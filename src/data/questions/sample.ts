import type { ModuleId, Question, QuestionKind } from "../../types"

function q(
  id: string,
  moduleId: ModuleId,
  kind: QuestionKind,
  prompt: string,
  explanation: string,
  concept: string,
  extra: Partial<Question> = {},
): Question {
  return { id, moduleId, kind, prompt, answer: 0, explanation, concept, ...extra }
}

const STATE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 320" role="img">
  <rect width="760" height="320" fill="#ffffff"/>
  <ellipse cx="90" cy="70" rx="62" ry="28" fill="#dbeafe" stroke="#1d4ed8"/>
  <text x="90" y="75" text-anchor="middle" font-size="16" font-family="sans-serif">new</text>
  <ellipse cx="280" cy="150" rx="70" ry="32" fill="#dbeafe" stroke="#1d4ed8"/>
  <text x="280" y="155" text-anchor="middle" font-size="16" font-family="sans-serif">ready</text>
  <ellipse cx="520" cy="150" rx="74" ry="32" fill="#dbeafe" stroke="#1d4ed8"/>
  <text x="520" y="155" text-anchor="middle" font-size="16" font-family="sans-serif">running</text>
  <ellipse cx="680" cy="70" rx="70" ry="28" fill="#dbeafe" stroke="#1d4ed8"/>
  <text x="680" y="75" text-anchor="middle" font-size="16" font-family="sans-serif">terminated</text>
  <ellipse cx="400" cy="260" rx="70" ry="30" fill="#dbeafe" stroke="#1d4ed8"/>
  <text x="400" y="265" text-anchor="middle" font-size="16" font-family="sans-serif">waiting</text>
  <path d="M150 78 C190 90 210 120 230 140" fill="none" stroke="#111" marker-end="url(#m)"/>
  <text x="175" y="100" font-size="13" font-family="sans-serif">admitted</text>
  <path d="M350 140 H446" fill="none" stroke="#111" marker-end="url(#m)"/>
  <text x="360" y="132" font-size="13" font-family="sans-serif">scheduler dispatch</text>
  <path d="M490 125 C430 70 360 70 320 125" fill="none" stroke="#111" marker-end="url(#m)"/>
  <text x="390" y="68" font-size="13" font-family="sans-serif">interrupt</text>
  <path d="M590 130 C640 100 650 85 660 90" fill="none" stroke="#111" marker-end="url(#m)"/>
  <text x="600" y="108" font-size="13" font-family="sans-serif">exit</text>
  <path d="M500 178 C470 220 450 240 440 250" fill="none" stroke="#111" marker-end="url(#m)"/>
  <text x="470" y="230" font-size="13" font-family="sans-serif">I/O or event wait</text>
  <path d="M340 245 C300 220 290 190 285 180" fill="none" stroke="#111" marker-end="url(#m)"/>
  <text x="230" y="230" font-size="13" font-family="sans-serif">I/O or event completion</text>
  <defs><marker id="m" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill="#111"/></marker></defs>
</svg>`

const OFFICIAL_JOBS = `P1 arrives at 0 with burst 8. P2 arrives at 2 with burst 4. P3 arrives at 5 with burst 2. P4 arrives at 7 with burst 4. Context-switch time is 0.`

const trace = `Shared-memory buffer, no semaphores. Empty means in == out. Full means (in + 1) % BUFFER_SIZE == out, so one slot is never filled. Start at in = 0, out = 0.
(a) Six produces: in moves 1, 2, 3, 4, 5, 6. State: in = 6, out = 0, six items.
(b) Two consumes: out moves 1, then 2. State: in = 6, out = 2, four items.
(c) The producer stops when (in + 1) % 9 == 2, that is when in = 1. From 6 it can still write and advance to 7, 8, 0, and 1. That is four more executions. Then in = 1 and out = 2. Eight of the nine slots are occupied, which is BUFFER_SIZE − 1.`

export const officialSample: Question[] = [
  q("off-tf-a", "ch10", "tf", "Official sample 1(a). When used for the allocation of frames among processes, local replacement generally results in greater throughput compared with global replacement.", "False, as circled on the answer key. Global replacement can borrow an idle frame from another process, so system throughput is generally higher. Local replacement keeps each process inside its own frames, which isolates fault rates and can leave memory unused.", "Local versus global replacement", { choices: ["True", "False"], answer: 1 }),
  q("off-tf-b", "ch1", "tf", "Official sample 1(b). In the storage-device hierarchy, the cost per bit of a storage device at a higher level should never be cheaper than the cost per bit of a storage device at a lower level.", "True, as circled on the answer key. Registers and cache sit above RAM, and RAM sits above disk. Each step up is faster and more expensive per bit. A higher level that was cheaper per bit would not need the level below it.", "Storage hierarchy", { choices: ["True", "False"], answer: 0 }),
  q("off-tf-c", "ch3", "tf", "Official sample 1(c). With indirect communication, a communication link is established automatically when processes send or receive messages.", "False, as circled on the answer key. Indirect communication uses a mailbox. The link exists only if the processes share that mailbox. Automatic establishment, for every pair that wants to communicate, is the rule for direct communication.", "Indirect communication", { choices: ["True", "False"], answer: 1 }),
  q("off-tf-d", "ch1", "tf", "Official sample 1(d). With DMA, the device controller can transfer any amount of data from buffer storage directly to main memory without using any interrupts.", "False, as circled on the answer key. DMA avoids an interrupt per byte. It does not avoid interrupts entirely. The controller interrupts the CPU once when the block transfer finishes.", "DMA", { choices: ["True", "False"], answer: 1 }),
  q("off-tf-e", "ch1", "tf", "Official sample 1(e). In modern general-purpose operating systems, an interrupt always causes the system to execute in kernel mode.", "True, as circled on the answer key. The hardware saves state, sets the mode bit to kernel, and runs the interrupt handler. Returning to the interrupted program restores user mode. A user program cannot service the interrupt itself.", "Interrupt and kernel mode", { choices: ["True", "False"], answer: 0 }),
  q("off-tf-f", "ch1", "tf", "Official sample 1(f). Application programs can modify the content of the timer in user mode.", "False, as circled on the answer key. Setting the timer is a privileged instruction. If a user program could change it, it could disable preemption. The attempt traps into the kernel.", "Privileged timer", { choices: ["True", "False"], answer: 1 }),
  q("off-tf-g", "ch1", "tf", "Official sample 1(g). With symmetric multiprocessing, no master-slave relationship exists between processors.", "True, as circled on the answer key. In SMP every processor runs the kernel and can schedule work. Asymmetric multiprocessing is the design with a master and slaves.", "SMP versus AMP", { choices: ["True", "False"], answer: 0 }),
  q("off-tf-h", "ch2", "tf", "Official sample 1(h). The operating system kernel is normally pre-loaded into memory and ready to be executed immediately after the power is turned on.", "False, as circled on the answer key. Power-on runs firmware in ROM. That firmware loads a boot loader, and the boot loader loads the kernel from disk. The kernel is not already resident and runnable at the instant power arrives.", "Bootstrap", { choices: ["True", "False"], answer: 1 }),
  q("off-tf-i", "ch4", "tf", "Official sample 1(i). The many-to-one multithreading model provides more concurrency than the one-to-one multithreading model.", "False, as circled on the answer key. Many-to-one maps every user thread onto one kernel thread, so the process cannot run on two cores at once and one blocking call blocks every thread. One-to-one, which Linux pthreads use, can run threads in parallel.", "Many-to-one versus one-to-one", { choices: ["True", "False"], answer: 1 }),

  q("off-buf-c-count", "ch3", "blank", `Official sample 2.1, BUFFER_SIZE = 9, no semaphores. (a) The producer runs the body of its loop 6 times. (b) The consumer then runs the body of its loop 2 times. (c) The producer then runs as many times as it can, and the consumer does not run. How many times does the producer execute the loop body in step (c)?\n\n${trace}`, "Four more produces fill the buffer. The trace above ends with in = 1 and out = 2, and (1 + 1) % 9 == 2, so the producer’s while test now spins.", "Bounded buffer in/out", { accepted: ["4", "four"] }),
  q("off-buf-c-in", "ch3", "blank", "Official sample 2.1, same trace, BUFFER_SIZE = 9. After step (c), what is in?", "Six produces leave in = 6. Two consumes do not change in. Four more produces advance in from 6 to 7, 8, 0, and 1. The next produce would see a full buffer, so in stays 1.", "Bounded buffer in/out", { accepted: ["1", "one"] }),
  q("off-buf-c-out", "ch3", "blank", "Official sample 2.1, same trace, BUFFER_SIZE = 9. After step (c), what is out?", "The consumer runs only in step (b), twice, so out moves from 0 to 1 and then to 2. Step (c) is producer-only, so out stays 2.", "Bounded buffer in/out", { accepted: ["2", "two"] }),
  q("off-buf-d-count", "ch3", "blank", "Official sample 2.2 continues 2.1. After (c), the consumer runs as many times as it can and the producer does not run. How many times does the consumer execute its loop body in step (d)?", "After (c) the buffer holds 8 items, the maximum. The consumer can take all of them. out walks 2, 3, 4, 5, 6, 7, 8, 0, 1 and then equals in, so it stops. That is 8 executions. Only BUFFER_SIZE − 1 items ever fit, because one slot separates empty (in == out) from full.", "Bounded buffer in/out", { accepted: ["8", "eight"] }),
  q("off-buf-d-in", "ch3", "blank", "Official sample 2.2, BUFFER_SIZE = 9. After step (d), what is in?", "Step (d) is consumer-only. in was 1 after step (c) and does not change.", "Bounded buffer in/out", { accepted: ["1", "one"] }),
  q("off-buf-d-out", "ch3", "blank", "Official sample 2.2, BUFFER_SIZE = 9. After step (d), what is out?", "The consumer advances out eight times from 2 and stops when out meets in. 2→3→4→5→6→7→8→0→1. out = 1 and in = 1, so the buffer is empty.", "Bounded buffer in/out", { accepted: ["1", "one"] }),

  q("off-rr-w", "ch5", "calc", `Official sample 3(1)(a). ${OFFICIAL_JOBS} Round robin, quantum 2. New arrivals at time t join the queue before a process that just used up its quantum. What is the average waiting time?`, "Gantt: P1 0–2, P2 2–4, P1 4–6, P2 6–8, P3 8–10, P1 10–12, P4 12–14, P1 14–16, P4 16–18. Completions: P1 16, P2 8, P3 10, P4 18. Waiting = completion − arrival − burst = 8, 2, 3, 7. Average (8+2+3+7)/4 = 5. The key’s list is in process order P1 through P4.", "Round robin", { numeric: { value: 5, tolerance: 0.01, unit: "time units" } }),
  q("off-rr-t", "ch5", "calc", `Official sample 3(1)(b). Same processes, round robin quantum 2, same queue convention. What is the average turnaround time?`, "Turnaround = completion − arrival = 16, 6, 5, 11. Average (16+6+5+11)/4 = 9.5. Waiting is each of those minus the burst, which is how 16−8, 6−4, 5−2, and 11−4 become 8, 2, 3, and 7.", "Round robin", { numeric: { value: 9.5, tolerance: 0.01, unit: "time units" } }),
  q("off-sjf-w", "ch5", "calc", `Official sample 3(2)(a). ${OFFICIAL_JOBS} Non-preemptive SJF. When the CPU is free, pick the shortest arrived burst; break ties by earlier arrival. What is the average waiting time?`, "P1 runs 0–8 because it is alone at time 0 and SJF does not preempt. At time 8 the bursts left are P3 = 2, P2 = 4, P4 = 4, so P3 runs 8–10, then P2 (earlier arrival) 10–14, then P4 14–18. Waiting: P1 0, P2 14−2−4 = 8, P3 10−5−2 = 3, P4 18−7−4 = 7. Average (0+8+3+7)/4 = 4.5.", "Non-preemptive SJF", { numeric: { value: 4.5, tolerance: 0.01, unit: "time units" } }),
  q("off-sjf-t", "ch5", "calc", `Official sample 3(2)(b). Same non-preemptive SJF schedule. What is the average turnaround time?`, "Completions are 8, 14, 10, and 18. Turnaround = completion − arrival = 8, 12, 5, 11. Average (8+12+5+11)/4 = 9.", "Non-preemptive SJF", { numeric: { value: 9, tolerance: 0.01, unit: "time units" } }),
  q("off-srtf-w", "ch5", "calc", `Official sample 3(3)(a). ${OFFICIAL_JOBS} Preemptive SJF (shortest remaining time). What is the average waiting time?`, "Gantt: P1 0–2, P2 2–6, P3 6–8, P4 8–12, P1 12–18. Waiting = completion − arrival − burst. P1 finishes at 18, so 18−0−8 = 10. P2 finishes at 6, so 6−2−4 = 0. P3 finishes at 8, so 8−5−2 = 1. P4 finishes at 12, so 12−7−4 = 1. Average (10+0+1+1)/4 = 3. The printed key writes the waiting list as (0+10+1+1). That swaps P1 and P2. The turnaround list (18+4+3+5) matches P1 waiting 10 and P2 waiting 0, and the average 3 is right either way.", "Preemptive SJF", { numeric: { value: 3, tolerance: 0.01, unit: "time units" } }),
  q("off-srtf-t", "ch5", "calc", `Official sample 3(3)(b). Same preemptive SJF schedule. What is the average turnaround time?`, "Turnaround is 18, 4, 3, and 5 for P1 through P4. Average (18+4+3+5)/4 = 7.5. Those turnarounds are completion minus arrival: 18−0, 6−2, 8−5, 12−7. Subtracting the bursts gives waiting times 10, 0, 1, and 1, not the swapped list printed in the key.", "Preemptive SJF", { numeric: { value: 7.5, tolerance: 0.01, unit: "time units" } }),

  q(
    "off-diagram",
    "ch3",
    "diagram",
    "Official sample 4. On paper, draw the process-state diagram. Include every state and the event that causes each transition. Then compare your sketch with the answer key.",
    "The key’s diagram has five states. new goes to ready on admitted. ready goes to running on scheduler dispatch. running goes back to ready on interrupt. running goes to terminated on exit. running goes to waiting on I/O or event wait. waiting goes to ready, not to running, on I/O or event completion.",
    "Process state diagram",
    {
      diagram: STATE_SVG,
      model: "new —admitted→ ready —scheduler dispatch→ running —exit→ terminated.\nrunning —interrupt→ ready.\nrunning —I/O or event wait→ waiting —I/O or event completion→ ready.",
      rubric: "Full mark has new, ready, running, waiting, and terminated, and waiting returns to ready rather than to running. Half mark has the three main states and the I/O edges but omits new or terminated. No mark if a waiting process is dispatched directly.",
    },
  ),
  q(
    "off-code",
    "ch3",
    "code",
    "Official sample 5. Write the pseudo C for the bounded buffer shared-memory solution that does not use semaphores. The answer key uses BUFFER_SIZE 10. Question 2 of the same handout uses BUFFER_SIZE 9 for the numerical trace. The code shape is the same.",
    "The producer spins while (in + 1) % BUFFER_SIZE == out, stores at in, then advances in. The consumer spins while in == out, reads at out, then advances out. There is no counter and no semaphore. Because one slot distinguishes empty from full, at most BUFFER_SIZE − 1 items fit. The key writes BUFFER_SIZE as 10; the trace in question 2 sets it to 9.",
    "Bounded buffer without semaphores",
    {
      model: `#define BUFFER_SIZE 10
item buffer[BUFFER_SIZE];
int in = 0;
int out = 0;

/* producer */
item next_produced;
while (true) {
    /* produce an item in next_produced */
    while (((in + 1) % BUFFER_SIZE) == out)
        ; /* do nothing */
    buffer[in] = next_produced;
    in = (in + 1) % BUFFER_SIZE;
}

/* consumer */
item next_consumed;
while (true) {
    while (in == out)
        ; /* do nothing */
    next_consumed = buffer[out];
    out = (out + 1) % BUFFER_SIZE;
    /* consume the item in next_consumed */
}`,
      rubric: "Full mark has both loops, the full test (in + 1) % BUFFER_SIZE == out, the empty test in == out, and both index updates. Half mark has the indices but uses a counter, or treats the buffer as full only when in == out. No mark for the semaphore solution (wait empty, wait mutex, signal full).",
    },
  ),
]

const STYLE_JOBS = `P1 arrives at 0 with burst 6 and priority 2. P2 arrives at 1 with burst 4 and priority 1. P3 arrives at 3 with burst 2 and priority 3. P4 arrives at 5 with burst 3 and priority 2. A smaller priority number is more urgent. Context-switch time is 0. Round robin enqueues a new arrival before a process that just exhausted its quantum.`

export const sampleStyle: Question[] = [
  q("sty-tf-direct", "ch3", "tf", "In the style of the sample. With direct communication, a link is established automatically between every pair of processes that want to communicate.", "True. That automatic link is the direct-communication rule. Indirect communication establishes a link only when the processes share a mailbox. The sample’s statement 1(c) is the indirect version of this sentence, and that version is false.", "Direct communication", { choices: ["True", "False"], answer: 0 }),
  q("sty-tf-dma", "ch1", "tf", "In the style of the sample. DMA generates one interrupt per byte transferred.", "False. Programmed and interrupt-driven I/O bother the CPU per word or per byte. DMA moves the block and interrupts once at the end. The sample’s claim that DMA uses no interrupts at all is also false.", "DMA", { choices: ["True", "False"], answer: 1 }),
  q("sty-tf-amp", "ch1", "tf", "In the style of the sample. Asymmetric multiprocessing has a master processor that assigns work to slave processors.", "True. AMP is the master-slave design. SMP, which the sample marks true for “no master-slave relationship,” is the other one.", "AMP", { choices: ["True", "False"], answer: 0 }),
  q("sty-tf-timer", "ch1", "tf", "In the style of the sample. The kernel sets the timer with a privileged instruction so a user program cannot run forever.", "True. The sample marks “application programs can modify the timer in user mode” false. The timer interrupt is how the kernel gets the CPU back.", "Privileged timer", { choices: ["True", "False"], answer: 0 }),
  q("sty-tf-m2o", "ch4", "tf", "In the style of the sample. In the many-to-one model, a blocking system call in one user thread blocks the other user threads of that process.", "True. There is only one kernel thread. The sample’s claim that many-to-one gives more concurrency than one-to-one is the false companion of this statement.", "Many-to-one", { choices: ["True", "False"], answer: 0 }),
  q("sty-tf-boot", "ch2", "tf", "In the style of the sample. The first code executed at power-on is the kernel.", "False. Firmware in ROM runs first. It loads the boot loader, which loads the kernel. The sample marks the “kernel is ready immediately at power-on” statement false for this reason.", "Bootstrap", { choices: ["True", "False"], answer: 1 }),
  q("sty-tf-local", "ch10", "tf", "In the style of the sample. Global replacement can increase throughput by letting a process use a frame that another process is not using.", "True. That is why “local replacement generally gives greater throughput” is false on the sample key. The cost of global replacement is that one process can steal frames and cause another’s faults.", "Global replacement", { choices: ["True", "False"], answer: 0 }),
  q("sty-tf-hierarchy", "ch1", "tf", "In the style of the sample. A cache may cost less per bit than main memory and still sit above it in the hierarchy.", "False. A higher level is faster and must not be cheaper per bit. If the cache were cheaper per bit than RAM, the hierarchy the sample describes would be upside down.", "Storage hierarchy", { choices: ["True", "False"], answer: 1 }),
  q("sty-tf-mailbox", "ch3", "tf", "In the style of the sample. Two processes that do not share a mailbox still have an indirect communication link as soon as one of them executes send.", "False. Indirect links are not automatic. Sharing the mailbox is what creates the link. Direct naming is the scheme that connects a pair automatically.", "Mailboxes", { choices: ["True", "False"], answer: 1 }),
  q("sty-tf-waiting", "ch3", "tf", "In the style of the sample. When an I/O operation completes, the process moves from waiting directly to running.", "False. The official state diagram sends “I/O or event completion” from waiting to ready. Scheduler dispatch is the only edge into running.", "Process state", { choices: ["True", "False"], answer: 1 }),

  q("sty-b5-n", "ch3", "blank", "Style variation. BUFFER_SIZE = 5, no semaphores, in = out = 0. The producer runs 3 times, the consumer runs 1 time, then the producer runs as many times as it can. How many times does the producer run in that last stretch?", "After 3 produces, in = 3 and out = 0. One consume leaves out = 1. Full when (in + 1) % 5 == 1, so in = 0. From 3 the producer can advance to 4 and then to 0, two times, and then stops. in = 0, out = 1. At most 4 items fit.", "Bounded buffer in/out", { accepted: ["2", "two"] }),
  q("sty-b5-in", "ch3", "blank", "Same BUFFER_SIZE = 5 trace (3 produces, 1 consume, then the producer until full). What is in at the end?", "in goes 1, 2, 3, then after the consumer the producer advances 3→4→0 and stops because (0 + 1) % 5 == 1 == out.", "Bounded buffer in/out", { accepted: ["0", "zero"] }),
  q("sty-b5-out", "ch3", "blank", "Same BUFFER_SIZE = 5 trace. What is out at the end?", "The consumer runs once, so out moves from 0 to 1 and then stays there while the producer fills the buffer.", "Bounded buffer in/out", { accepted: ["1", "one"] }),
  q("sty-b6-n", "ch3", "blank", "Style variation. BUFFER_SIZE = 6, in = out = 0. The producer runs 4 times, the consumer runs 3 times, then the producer runs until it cannot. How many times is that last stretch?", "After 4 produces, in = 4, out = 0. Three consumes leave out = 3, in = 4. Full when (in + 1) % 6 == 3, so in = 2. From 4 the producer advances to 5, 0, 1, and 2: four times. At most 5 items fit.", "Bounded buffer in/out", { accepted: ["4", "four"] }),
  q("sty-b6-in", "ch3", "blank", "Same BUFFER_SIZE = 6 trace (4 produces, 3 consumes, producer until full). What is in?", "in ends at 2, which is the index that makes the next slot equal out. out is 3, and (2 + 1) % 6 = 3.", "Bounded buffer in/out", { accepted: ["2", "two"] }),
  q("sty-b6-out", "ch3", "blank", "Same BUFFER_SIZE = 6 trace. What is out?", "out advances once per consume and the last stretch is producer-only, so out stays at 3.", "Bounded buffer in/out", { accepted: ["3", "three"] }),

  q("sty-rr-w", "ch5", "calc", `${STYLE_JOBS} Round robin, quantum 3. Average waiting time?`, "Gantt: P1 0–3, P2 3–6, P3 6–8, P1 8–11, P4 11–14, P2 14–15. Waiting = completion − arrival − burst: P1 11−0−6 = 5, P2 15−1−4 = 10, P3 8−3−2 = 3, P4 14−5−3 = 6. Average (5+10+3+6)/4 = 6.", "Round robin", { numeric: { value: 6, tolerance: 0.01, unit: "time units" } }),
  q("sty-sjf-w", "ch5", "calc", `${STYLE_JOBS} Non-preemptive SJF, ties by earlier arrival. Average waiting time?`, "P1 runs 0–6. At time 6 the shortest arrived burst is P3 = 2, then P4 = 3, then P2 = 4. Gantt: P1 0–6, P3 6–8, P4 8–11, P2 11–15. Waiting: P1 0, P2 15−1−4 = 10, P3 8−3−2 = 3, P4 11−5−3 = 3. Average (0+10+3+3)/4 = 4.", "Non-preemptive SJF", { numeric: { value: 4, tolerance: 0.01, unit: "time units" } }),
  q("sty-srtf-w", "ch5", "calc", `${STYLE_JOBS} Preemptive SJF. Average waiting time?`, "Gantt: P1 0–1, P2 1–5, P3 5–7, P4 7–10, P1 10–15. Waiting: P1 15−0−6 = 9, P2 5−1−4 = 0, P3 7−3−2 = 2, P4 10−5−3 = 2. Average (9+0+2+2)/4 = 3.25. Do not list P1’s wait as 0 just because it started first.", "Preemptive SJF", { numeric: { value: 3.25, tolerance: 0.01, unit: "time units" } }),
  q("sty-pri-w", "ch5", "calc", `${STYLE_JOBS} Non-preemptive priority, smaller number is more urgent. Average waiting time?`, "P1 starts at 0 and is not preempted, so it runs 0–6 even though P2 has a better priority. At time 6, P2 (priority 1) beats P4 (priority 2) and P3 (priority 3). Gantt: P1 0–6, P2 6–10, P4 10–13, P3 13–15. Waiting: 0, 10−1−4 = 5, 15−3−2 = 10, 13−5−3 = 5. Average (0+5+10+5)/4 = 5.", "Priority scheduling", { numeric: { value: 5, tolerance: 0.01, unit: "time units" } }),
  q("sty-rr-t", "ch5", "calc", `${STYLE_JOBS} Round robin, quantum 3. Average turnaround time?`, "Completions from the quantum-3 Gantt are P1 11, P2 15, P3 8, P4 14. Turnaround = 11, 14, 5, 9. Average (11+14+5+9)/4 = 9.75. Waiting times 5, 10, 3, and 6 are those turnarounds minus the bursts.", "Round robin", { numeric: { value: 9.75, tolerance: 0.01, unit: "time units" } }),

  q("sty-diagram-fork", "ch3", "diagram", "In the style of sample question 4. Sketch the process tree for a parent that forks once. Label both return values, and show exec only in the child.", "Parent above or beside a child. The child edge is labeled 0 and then exec. The parent edge is labeled with the child pid and then wait.", "Process tree", { model: "parent gets the child pid and waits.\nchild gets 0, calls exec, then exits.", rubric: "Full mark shows both return values and puts exec in the child only. Half mark shows fork but gives both sides the same return value. No mark if exec is drawn as creating a new pid.", diagram: "parent\n  | fork returns child's pid --> wait\n  |\n  +-- child (returns 0) --> exec --> exit" }),
  q("sty-diagram-peterson", "ch6", "diagram", "In the style of the sample’s diagram question. Sketch Peterson’s solution for process i: the shared variables and the three lines before the critical section.", "Two flags and one turn. Process i gives the turn to the other process.", "Peterson", { model: "flag[i] = true; turn = j; while (flag[j] && turn == j);", rubric: "Full mark sets turn to j, not to i, and waits while the other flag is true and the turn still belongs to j. Half mark has the flags but sets turn to i. No mark for a test-and-set loop.", diagram: "shared: flag[0], flag[1], turn\nprocess i:\n  flag[i] = true\n  turn = j\n  while (flag[j] && turn == j) ;" }),
  q("sty-code-sem", "ch7", "code", "In the style of sample question 5, but for the semaphore solution. Write the producer and the consumer. empty starts at n, full at 0, mutex at 1.", "The producer waits for an empty slot before it waits for the mutex. The consumer waits for a full slot before the mutex. Signaling after the unlock is correct. This is not the in/out solution from sample question 5.", "Semaphore bounded buffer", { model: `/* empty = n, full = 0, mutex = 1 */\n/* producer */\nwait(empty);\nwait(mutex);\ninsert(item);\nsignal(mutex);\nsignal(full);\n\n/* consumer */\nwait(full);\nwait(mutex);\nremove(item);\nsignal(mutex);\nsignal(empty);`, rubric: "Full mark waits on empty or full before the mutex. Half mark has the three semaphores but locks the mutex first. No mark for the in/out spin solution presented as if it used semaphores." }),
  q("sty-code-peterson", "ch6", "code", "Write Peterson’s entry and exit for process i in textbook pseudo C.", "flag[i] is raised, turn is given to j, and the process spins only while j also wants in and still has the turn. The exit is flag[i] = false.", "Peterson", { model: `do {\n    flag[i] = true;\n    turn = j;\n    while (flag[j] && turn == j)\n        ;\n    /* critical section */\n    flag[i] = false;\n    /* remainder section */\n} while (true);`, rubric: "Full mark has turn = j and clears flag[i] after the critical section. Half mark has the spin but sets turn = i. No mark for a semaphore wait." }),
]
