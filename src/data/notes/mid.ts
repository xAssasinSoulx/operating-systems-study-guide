import type { Section } from "../../types"

export const ch5: Section[] = [
  {
    id: "criteria",
    title: "Criteria, bursts, and the dispatcher",
    blocks: [
      {
        type: "intuition",
        text: "The CPU scheduler runs when the running process blocks, finishes, or is preempted. It picks someone from the ready queue. Everything else in this chapter is a rule for that pick, and a warning about what the rule does to waiting time, response time, and starvation.",
      },
      {
        type: "def",
        term: "CPU burst",
        text: "The stretch of CPU time a process wants between two waits. I/O-bound processes have short bursts. CPU-bound processes have long ones. Scheduling algorithms are defined on bursts, not on whole programs.",
      },
      {
        type: "def",
        term: "Dispatcher",
        text: "The mechanism that switches to the chosen process: save the old context, load the new one, switch to user mode, and jump to the right program counter. Dispatch latency is the time this takes.",
      },
      {
        type: "formula",
        name: "Turnaround time",
        expr: "TAT = completion time − arrival time",
        note: "Includes running, ready, and any waiting you were told to count. In the usual CPU-burst problems it is completion minus arrival.",
      },
      {
        type: "formula",
        name: "Waiting time",
        expr: "WT = TAT − total CPU time − blocked time",
        note: "Sum the intervals in the ready queue. For a single CPU burst with no I/O, subtract just the burst from turnaround. First start minus arrival gives response time.",
      },
      {
        type: "formula",
        name: "Response time",
        expr: "RT = time of first CPU allocation − arrival time",
        note: "This is about the first response, not the finish. Preemption makes response time and waiting time diverge.",
      },
      {
        type: "table",
        caption: "What the criteria want",
        headers: ["Criterion", "Optimize", "Who cares"],
        rows: [
          ["CPU utilization", "High", "The owner of the machine"],
          ["Throughput", "Many jobs finished per unit time", "Batch systems"],
          ["Turnaround time", "Low", "Batch jobs, from submit to done"],
          ["Waiting time", "Low", "The usual target of SJF proofs"],
          ["Response time", "Low", "Interactive users"],
        ],
      },
    ],
  },
  {
    id: "fcfs-sjf",
    title: "FCFS, SJF, and SRTF",
    blocks: [
      {
        type: "def",
        term: "First-come, first-served (FCFS)",
        text: "Non-preemptive. The ready queue is a FIFO. Simple, and a long burst at the front makes everyone else wait. That is the convoy effect.",
      },
      {
        type: "def",
        term: "Convoy effect",
        text: "Many short, I/O-bound processes stuck behind one long CPU-bound process in FCFS. Device utilization and response time both suffer. The short processes finish their tiny CPU bursts and queue again behind the same long process.",
      },
      {
        type: "def",
        term: "Shortest-job-first (SJF)",
        text: "Non-preemptive. When the CPU is free, run the arrived process with the smallest next CPU burst. For a set of processes that are all ready, SJF minimizes average waiting time. It needs the burst length, which the OS usually does not know.",
      },
      {
        type: "def",
        term: "Shortest-remaining-time-first (SRTF)",
        text: "Preemptive SJF. If a new arrival has a burst shorter than what the running process has left, the arrival takes the CPU. Also called preemptive SJF. Optimal for average waiting time when preemption is allowed and burst lengths are known.",
      },
      {
        type: "formula",
        name: "Exponential averaging",
        expr: "τₙ₊₁ = α · tₙ + (1 − α) · τₙ",
        note: "τ is the predicted length of the next CPU burst, t is the actual length of the last one, and 0 ≤ α ≤ 1. α = 0 ignores history and never changes the prediction. α = 1 predicts that the next burst equals the last one. α = 1/2 is the usual classroom value.",
      },
      {
        type: "p",
        text: "Tie breaking matters on exams only if they specify it. This guide's scheduler breaks ties by earlier arrival, then by process id. State your rule if a question leaves it open and two processes have the same burst.",
      },
    ],
  },
  {
    id: "priority-rr",
    title: "Priority and round robin",
    blocks: [
      {
        type: "def",
        term: "Priority scheduling",
        text: "Each process has a priority. The CPU runs the best priority that is ready. In OSC, low numbers often mean high priority, but the question must say so. It can be preemptive or not. A pure priority scheduler can starve a low-priority process forever.",
      },
      {
        type: "def",
        term: "Aging",
        text: "Gradually raise the priority of a process that has been waiting, so a low-priority process eventually runs. Aging is the standard cure for starvation in priority scheduling.",
      },
      {
        type: "def",
        term: "Round robin (RR)",
        text: "Preemptive FCFS with a time quantum q. The running process is preempted when the quantum expires and goes to the tail of the ready queue. New arrivals also join the tail.",
      },
      {
        type: "formula",
        name: "Round-robin bound",
        expr: "Each of n ready processes gets 1/n of the CPU, in slices of at most q. Nobody waits more than (n − 1) · q for the next turn.",
        note: "The bound assumes they all stay ready and ignores context-switch time. If q is huge, RR becomes FCFS. If q is tiny, context-switch overhead eats the CPU.",
      },
      {
        type: "p",
        text: "When a quantum expires at the same instant a new process arrives, this guide enqueues the new arrival first and the preempted process after it. Other notes do the opposite. If a question does not specify, say which convention you used. Waiting-time numbers move by one quantum when the convention flips.",
      },
      {
        type: "h",
        text: "How to compute a schedule by hand",
      },
      {
        type: "list",
        items: [
          "Draw a time line. Mark every arrival.",
          "Whenever the CPU becomes free, or a preemptive algorithm must reconsider, write down who is ready and apply the rule.",
          "Record a Gantt chart of [start, end) intervals.",
          "Completion is the end of a process's last interval.",
          "Turnaround = completion − arrival. Waiting = turnaround − burst. Response = first start − arrival.",
          "Average is the sum divided by the number of processes, not by the makespan.",
        ],
      },
    ],
  },
  {
    id: "multilevel",
    title: "Multilevel queues and multiprocessors",
    blocks: [
      {
        type: "def",
        term: "Multilevel queue",
        text: "Several ready queues, and a process is permanently assigned to one (foreground interactive, background batch). Each queue has its own algorithm. Between queues, the OS uses fixed priority or a time slice. A foreground RR queue can starve a background FCFS queue if the foreground never goes empty.",
      },
      {
        type: "def",
        term: "Multilevel feedback queue",
        text: "A process can move between queues. A new process starts in a high-priority queue with a short quantum. If it uses the whole quantum, it is demoted. If it blocks quickly, it stays high. This approximates SJF without knowing the burst. Aging can promote a process so CPU-bound work does not starve.",
      },
      {
        type: "def",
        term: "Processor affinity",
        text: "Try to run a thread on the same core it ran on last time, so its cache contents are still warm. Soft affinity is a preference. Hard affinity is a requirement (a cpu set).",
      },
      {
        type: "def",
        term: "Load balancing",
        text: "Push or pull threads so cores do not sit idle while another core has a long ready queue. It fights affinity: moving a thread makes the cache cold.",
      },
      {
        type: "p",
        text: "Algorithm evaluation in the text is deterministic modeling (take one arrival trace and compute the averages, which is what the scheduling lab does), queueing models (Little's law: n = λW), and simulation. A classroom problem is deterministic modeling. Do not invent a Poisson arrival process unless the question does.",
      },
    ],
  },
  {
    id: "traps",
    title: "Exam traps and misconceptions",
    blocks: [
      {
        type: "trap",
        title: "SJF and SRTF are not the same algorithm",
        text: "SJF does not preempt. SRTF does. If a short job arrives while a long job is running, SJF lets the long job finish. SRTF switches. 'SJF is optimal' is about average waiting time when the lengths are known. It is not about response time, and it is not a claim that the OS knows the future.",
      },
      {
        type: "trap",
        title: "Waiting time under preemption",
        text: "WT = first start − arrival is true only when the process runs straight through once it starts. With SRTF or RR, use completion − arrival − burst.",
      },
      {
        type: "trap",
        title: "Response time is not turnaround time",
        text: "Response time stops at the first time on the CPU. A scheduler can have excellent response time and terrible turnaround (tiny quantum, huge overhead, or constant preemption).",
      },
      {
        type: "trap",
        title: "α in exponential averaging",
        text: "α weights the recent burst, not the old prediction. Swapping them inverts every answer. If α = 0 the prediction never changes. If α = 1 the prediction equals the last actual burst.",
      },
      {
        type: "trap",
        title: "Starvation versus deadlock",
        text: "A low-priority process waiting forever while high-priority work keeps arriving is starvation. Nothing is circular and no locks need to be involved. Aging fixes starvation. It does not fix deadlock.",
      },
    ],
  },
]

export const ch6: Section[] = [
  {
    id: "cs",
    title: "The critical-section problem",
    blocks: [
      {
        type: "intuition",
        text: "A race condition is two or more actors touching shared state, and the result depends on the exact interleaving. The critical section is the stretch of code that touches that state. We want to let one actor in at a time, we want to let someone in when the section is free, and we want a bound on how long a requester can be skipped.",
      },
      {
        type: "def",
        term: "Race condition",
        text: "The outcome of a concurrent execution depends on the order of access to shared data. The program is wrong even if most schedules look fine.",
      },
      {
        type: "def",
        term: "Critical section",
        text: "The section of code that changes or inspects shared state and must not run concurrently with another critical section on the same state.",
      },
      {
        type: "def",
        term: "Mutual exclusion",
        text: "If a process is executing in its critical section, no other process is executing in its critical section for the same resource.",
      },
      {
        type: "def",
        term: "Progress",
        text: "If nobody is in the critical section and somebody wants in, the decision of who enters cannot be postponed forever. Processes in their remainder section do not participate in that decision.",
      },
      {
        type: "def",
        term: "Bounded waiting",
        text: "After a process has requested entry, there is a limit on how many times other processes may enter before it does. This rules out starvation of an individual requester. Progress alone does not.",
      },
      {
        type: "p",
        text: "Disabling interrupts is a critical-section solution only on a uniprocessor, and only inside the kernel. On a multiprocessor the other cores keep running. In user mode, disabling interrupts is a privileged instruction and is not available as a lock.",
      },
    ],
  },
  {
    id: "peterson",
    title: "Peterson and hardware locks",
    blocks: [
      {
        type: "intuition",
        text: "Peterson's algorithm is a two-process software lock. Each process says 'I want in' and then says 'you go first'. It waits only if the other wants in and the turn really is the other's. It satisfies all three requirements on hardware that does not reorder memory operations. Modern CPUs and compilers do reorder them, so the algorithm is a reasoning tool, not the lock inside Linux.",
      },
      {
        type: "code",
        lang: "c",
        caption: "Peterson, process i. The other process is j.",
        code: `do {
    flag[i] = true;
    turn = j;                         /* give the other side priority */
    while (flag[j] && turn == j)
        ;                             /* busy wait */
    /* critical section */
    flag[i] = false;
    /* remainder section */
} while (true);`,
      },
      {
        type: "def",
        term: "Atomic instruction",
        text: "An instruction the hardware executes as one indivisible step. Test-and-set and compare-and-swap are the two the course uses to build locks.",
      },
      {
        type: "code",
        lang: "c",
        caption: "test_and_set returns the old value and writes true",
        code: `bool test_and_set(bool *target) {
    bool rv = *target;
    *target = true;
    return rv;
}
/* acquire */ while (test_and_set(&lock)) ;
/* release */ lock = false;`,
      },
      {
        type: "code",
        lang: "c",
        caption: "compare_and_swap writes new only if the cell still holds expected",
        code: `int compare_and_swap(int *value, int expected, int new_value) {
    int temp = *value;
    if (*value == expected)
        *value = new_value;
    return temp;
}`,
      },
      {
        type: "def",
        term: "Spinlock",
        text: "A lock that busy-waits. Good when the critical section is tiny and the locker is likely to release soon, especially on a multiprocessor where sleeping would cost a context switch. Bad when the wait is long: the spinning core does no useful work and fights the holder for the cache line.",
      },
      {
        type: "p",
        text: "A plain test-and-set lock gives mutual exclusion. It does not give bounded waiting. A process can lose the race forever. Bounded waiting needs a ticket, a waiting array, or a queue.",
      },
    ],
  },
  {
    id: "semaphores",
    title: "Semaphores",
    blocks: [
      {
        type: "intuition",
        text: "A semaphore is an integer with two atomic operations. wait (P, down) decrements, and if the result would go negative the caller sleeps. signal (V, up) increments, and wakes a sleeper if there is one. You may use it as a lock, as a counter of free slots, or as a stored event. That flexibility is also how people deadlock.",
      },
      {
        type: "def",
        term: "Semaphore",
        text: "An integer accessed only through wait and signal. A counting semaphore ranges over a wider set of values. A binary semaphore is restricted to 0 and 1.",
      },
      {
        type: "code",
        lang: "c",
        caption: "Blocking implementation. The real code runs with interrupts off or behind a spinlock so the update is atomic.",
        code: `wait(S) {
    S.value--;
    if (S.value < 0) {
        add this process to S.queue;
        block();
    }
}
signal(S) {
    S.value++;
    if (S.value <= 0) {
        remove a process P from S.queue;
        wakeup(P);
    }
}`,
      },
      {
        type: "p",
        text: "With this implementation, a negative value's magnitude is the number of waiters. A busy-wait implementation instead spins while the value is 0 and never goes negative. Both are in the text. Know which one a question is using before you interpret a negative number.",
      },
      {
        type: "def",
        term: "Mutex lock versus binary semaphore",
        text: "A mutex has ownership: the thread that locked it is the thread that must unlock it, and it may support priority inheritance. A binary semaphore does not. Any thread may signal it, which is exactly what you want for an event ('a buffer slot was filled') and exactly what you do not want for protecting a data structure.",
      },
      {
        type: "code",
        lang: "c",
        caption: "Two semaphores, two processes, one deadlock",
        code: `/* Process A */          /* Process B */
wait(S);                 wait(Q);
wait(Q);                 wait(S);
/* critical */           /* critical */
signal(Q); signal(S);    signal(S); signal(Q);`,
      },
    ],
  },
  {
    id: "monitors",
    title: "Monitors and condition variables",
    blocks: [
      {
        type: "intuition",
        text: "A monitor is a class whose methods automatically take a lock, plus condition variables for waiting inside that lock. You cannot forget the mutex on the way in. You can still deadlock by waiting for a condition that nobody will signal, and you can still get the Mesa/Hoare distinction wrong.",
      },
      {
        type: "def",
        term: "Monitor",
        text: "A programming-language construct that encapsulates shared data and the procedures that touch it. The compiler or runtime guarantees mutual exclusion among those procedures. Initialization runs once.",
      },
      {
        type: "def",
        term: "Condition variable",
        text: "A queue of processes waiting inside a monitor, with wait and signal. A condition variable has no integer value. The boolean state lives in ordinary variables of the monitor.",
      },
      {
        type: "def",
        term: "Hoare semantics",
        text: "signal immediately transfers the monitor lock to the woken waiter, who runs at once. The signaler's predicate is still true when the waiter runs. The signaler continues later.",
      },
      {
        type: "def",
        term: "Mesa semantics",
        text: "signal is a hint. The signaler keeps running, and the waiter reacquires the lock later and must recheck the predicate in a while loop. POSIX condition variables and Java's wait/notify are Mesa style.",
      },
      {
        type: "p",
        text: "Because a Mesa signal can be lost if nobody is waiting, and because the predicate can be false again by the time the waiter runs, the shared variable is the source of truth. The condition variable is only the alarm clock.",
      },
    ],
  },
  {
    id: "liveness",
    title: "Liveness",
    blocks: [
      {
        type: "def",
        term: "Deadlock",
        text: "A set of processes is deadlocked when each is waiting for an event that only another member of the set can cause. None of them will ever run again. Chapter 8 is the full treatment. Two semaphores acquired in opposite orders are enough to build one.",
      },
      {
        type: "def",
        term: "Starvation (indefinite blocking)",
        text: "A process is ready to proceed but the scheduler or the lock queue never picks it. The system as a whole is making progress. A semaphore queue that always wakes the highest-priority waiter can starve a low-priority one.",
      },
      {
        type: "def",
        term: "Priority inversion",
        text: "A high-priority process waits for a lock held by a low-priority process, while a medium-priority process runs and keeps the low-priority holder off the CPU. The medium-priority work effectively runs ahead of the high-priority work.",
      },
      {
        type: "def",
        term: "Priority inheritance",
        text: "While a low-priority process holds a lock a high-priority process wants, the holder temporarily runs at the high priority so it can finish the critical section and release the lock. This bounds the inversion. It does not by itself prevent deadlock.",
      },
    ],
  },
  {
    id: "traps",
    title: "Exam traps and misconceptions",
    blocks: [
      {
        type: "trap",
        title: "Progress is not bounded waiting",
        text: "Progress says the system eventually picks somebody who wants in. Bounded waiting says it eventually picks you. A test-and-set spinlock has mutual exclusion and can have progress while one unlucky thread spins forever.",
      },
      {
        type: "trap",
        title: "Peterson sets turn to the other process",
        text: "turn = j, not turn = i. You give away priority. Students who write turn = i break the mutual exclusion argument.",
      },
      {
        type: "trap",
        title: "A binary semaphore is not automatically a mutex",
        text: "No ownership, no 'only the locker may unlock', and a signal is remembered. Use a mutex to protect data. Use a semaphore to count resources or to record an event that must not be lost.",
      },
      {
        type: "trap",
        title: "Negative semaphore values",
        text: "Only the blocking implementation drives the value negative, and then |value| is the number of waiters. If the question shows a busy-wait semaphore, the value stays non-negative.",
      },
      {
        type: "trap",
        title: "while, not if, around a Mesa wait",
        text: "POSIX and Java are Mesa. if (cond) wait() is a bug. The textbook monitor code that looks like a single wait is often assuming Hoare, or it has hidden the loop in the narrative. On the lab, write the loop.",
      },
    ],
  },
]

export const ch7: Section[] = [
  {
    id: "bounded",
    title: "Bounded buffer",
    blocks: [
      {
        type: "intuition",
        text: "The producer must stop when the buffer is full. The consumer must stop when it is empty. Both must exclude each other while they actually touch the array. That is three semaphores: empty slots, full slots, and a mutex for the array. The order of the waits is the whole question.",
      },
      {
        type: "code",
        lang: "c",
        caption: "Correct order. empty starts at n, full at 0, mutex at 1.",
        code: `/* producer */                 /* consumer */
wait(empty);                    wait(full);
wait(mutex);                    wait(mutex);
insert(item);                   remove(item);
signal(mutex);                  signal(mutex);
signal(full);                   signal(empty);`,
      },
      {
        type: "p",
        text: "Wait for the resource (empty or full) before waiting for the mutex. If the producer takes the mutex and then waits on empty while the buffer is full, the consumer cannot get the mutex to free a slot. Both sides sleep. That is a deadlock you can demo in the synchronization lab by flipping one switch.",
      },
      {
        type: "def",
        term: "Bounded buffer",
        text: "A fixed-size queue shared by producers and consumers. empty + full = n when there are no outstanding reservations between a counting wait and its matching post. The mutex is binary and protects in, out, and the array, not the count of slots. The counts are the semaphores.",
      },
    ],
  },
  {
    id: "readers",
    title: "Readers-writers",
    blocks: [
      {
        type: "intuition",
        text: "Many readers may share the data. A writer needs it exclusively. The first reader locks out writers. The last reader lets them back in. If readers keep arriving, a writer never starts. That version prefers readers and starves writers. The symmetric version prefers writers and can starve readers.",
      },
      {
        type: "code",
        lang: "c",
        caption: "First readers-writers solution. rw_mutex starts at 1, mutex at 1, read_count at 0.",
        code: `/* reader */                         /* writer */
wait(mutex);                         wait(rw_mutex);
read_count++;                        /* write */
if (read_count == 1)
    wait(rw_mutex);
signal(mutex);
/* read */
wait(mutex);
read_count--;
if (read_count == 0)
    signal(rw_mutex);
signal(mutex);`,
      },
      {
        type: "def",
        term: "Readers-writers problem",
        text: "A shared object with reader processes that may proceed together and writer processes that need exclusive access. A correct solution gives mutual exclusion between a writer and anyone else. A fair solution also prevents starvation of both sides. The first textbook solution does not.",
      },
      {
        type: "p",
        text: "The mutex around read_count is not the same lock as rw_mutex. mutex is only there so two readers do not update the counter at once. rw_mutex is the one a writer needs, and the one the first and last readers take and drop.",
      },
    ],
  },
  {
    id: "philosophers",
    title: "Dining philosophers",
    blocks: [
      {
        type: "intuition",
        text: "Five philosophers, five chopsticks, each philosopher needs the two chopsticks beside them. If each picks up the left chopstick and then waits for the right, you have a circular wait and a deadlock. The problem is famous because the obvious code is the deadlock.",
      },
      {
        type: "code",
        lang: "c",
        caption: "The version that deadlocks when everyone picks up together",
        code: `wait(chopstick[i]);
wait(chopstick[(i + 1) % 5]);
/* eat */
signal(chopstick[i]);
signal(chopstick[(i + 1) % 5]);`,
      },
      {
        type: "list",
        items: [
          "Asymmetry: odd philosophers pick left then right, even philosophers pick right then left. This breaks the cycle.",
          "At most four philosophers sit down, so at least one can get two chopsticks. A counting semaphore initialized to 4 does this.",
          "Pick up both chopsticks atomically, or pick up neither. A monitor with a state array (thinking, hungry, eating) and a condition per philosopher is the textbook's clean version.",
          "Holding one global mutex through pickup, eating and release works but lets only one philosopher eat at a time, even when two non-adjacent philosophers could eat together. Correct, and a poor use of the table.",
        ],
      },
      {
        type: "p",
        text: "Starvation is still possible in some deadlock-free variants if a philosopher's neighbors alternate forever. Deadlock-free does not mean starvation-free. Say which one a solution actually gives.",
      },
    ],
  },
  {
    id: "kernels",
    title: "POSIX, Linux, and Windows",
    blocks: [
      {
        type: "table",
        caption: "Where the textbook tools show up",
        headers: ["Tool", "POSIX", "What to remember"],
        rows: [
          ["Mutex", "pthread_mutex_lock", "Ownership, not a stored event"],
          ["Reader-writer lock", "pthread_rwlock", "Same starvation questions as the textbook problem"],
          ["Condition variable", "pthread_cond_wait", "Mesa, while loop, mutex required, signal is not stored"],
          ["Semaphore", "sem_wait / sem_post", "The count is stored. sem_post with no waiter still increments"],
        ],
      },
      {
        type: "def",
        term: "Futex",
        text: "Linux fast userspace mutex. The uncontended path is an atomic operation in user space and never enters the kernel. The kernel is involved only to sleep or wake someone. pthread mutexes on Linux are built on futexes.",
      },
      {
        type: "def",
        term: "RCU (read-copy-update)",
        text: "Readers take no lock. A writer changes a copy and then publishes a new pointer. Old readers finish the old copy. Reclaiming the old copy waits for a grace period. The point on an exam is that readers are wait-free and writers pay for the copy.",
      },
      {
        type: "p",
        text: "Windows uses dispatcher objects (mutexes, semaphores, events, timers) that a thread can wait on. The name 'dispatcher object' is the vocabulary the question wants, not a new algorithm. Linux kernel code uses spinlocks for very short sections that run with interrupts considered, mutexes for longer sleeps, and reader-writer locks where the textbook problem appears inside the kernel.",
      },
    ],
  },
  {
    id: "traps",
    title: "Exam traps and misconceptions",
    blocks: [
      {
        type: "trap",
        title: "Mutex before empty deadlocks the buffer",
        text: "The deadlock needs a full buffer: the producer holds the mutex and waits for empty, the consumer needs the mutex to signal empty. On an empty buffer the symmetric bug (consumer takes mutex, then waits for full) deadlocks the other way. 'It worked in the demo' means the buffer was never full.",
      },
      {
        type: "trap",
        title: "The first readers-writers solution starves writers",
        text: "Mutual exclusion is satisfied. Progress of the system is satisfied as long as readers keep reading. Bounded waiting for a writer is not. If the question asks 'what is wrong', the answer is writer starvation, not a race on the data.",
      },
      {
        type: "trap",
        title: "Dining philosophers is a circular wait",
        text: "All four Coffman conditions hold in the deadlocking version: chopsticks are not shareable, each philosopher holds one and waits for another, chopsticks are not preempted, and the wait graph is a cycle. Breaking any one of them is a fix. Asymmetry breaks circular wait.",
      },
      {
        type: "trap",
        title: "signal(full) outside the mutex is usually fine",
        text: "In the semaphore bounded buffer, signaling full after releasing the mutex is the textbook order and is correct. Do not 'fix' it. The deadlock is about the order of the waits, not about signaling after the unlock.",
      },
    ],
  },
]

export const ch8: Section[] = [
  {
    id: "model",
    title: "The deadlock model",
    blocks: [
      {
        type: "intuition",
        text: "This chapter is textbook bonus: it is in OSC and not a separate eClass slide deck, and it is still the cleanest way to reason about the bugs in Chapters 6 and 7. A deadlock is not 'the program is slow'. It is a set of processes who will never run again because each is holding something another one in the set needs.",
      },
      {
        type: "def",
        term: "Deadlock",
        text: "A set of processes is deadlocked when every process in the set is waiting for an event that only another process in the set can cause.",
      },
      {
        type: "def",
        term: "Resource",
        text: "Anything a process must request, use, and release: a device, a file, a mutex, a semaphore count. A resource type can have several identical instances (three tape drives, n empty buffer slots).",
      },
      {
        type: "p",
        text: "The four Coffman conditions are necessary. Deadlock can exist only if all four hold at once. They are not quite sufficient when a type has multiple instances: you also need an actual circular wait that cannot be satisfied from the remaining instances. Breaking any one condition makes deadlock impossible.",
      },
      {
        type: "table",
        caption: "The four necessary conditions",
        headers: ["Condition", "Meaning", "A way to break it"],
        rows: [
          ["Mutual exclusion", "At least one resource is non-sharable", "Rarely possible. A read-only file does not need it"],
          ["Hold and wait", "A process holds one resource while requesting another", "Request everything at once, or release all before requesting more"],
          ["No preemption", "Resources are released only voluntarily", "Take resources away. Works for CPU state, badly for a printer mid-page"],
          ["Circular wait", "P0 waits for P1 waits for … waits for P0", "Number the resource types and only request them in increasing order"],
        ],
      },
    ],
  },
  {
    id: "rag",
    title: "Resource-allocation graphs",
    blocks: [
      {
        type: "def",
        term: "Resource-allocation graph",
        text: "Processes are circles, resource types are squares, instances are dots inside the squares. A request edge runs from a process to a resource type. An assignment edge runs from an instance to a process.",
      },
      {
        type: "p",
        text: "If each resource type has only one instance, a cycle is necessary and sufficient for deadlock. If some type has several instances, a cycle is necessary but not sufficient. You can have a cycle and still not be deadlocked, because some process outside the tight spot can release an instance and break the wait.",
      },
      {
        type: "def",
        term: "Wait-for graph",
        text: "Used when each resource has one instance. Collapse the resource nodes: an edge Pi → Pj means Pi is waiting for a resource Pj holds. A cycle in the wait-for graph means deadlock. This is a detection tool, not an avoidance tool.",
      },
    ],
  },
  {
    id: "handling",
    title: "Prevention, avoidance, detection",
    blocks: [
      {
        type: "table",
        caption: "Four policies, easily confused",
        headers: ["Policy", "Idea", "Needs future claims?", "Deadlock can occur?"],
        rows: [
          ["Prevention", "Break one Coffman condition structurally", "No", "No"],
          ["Avoidance", "Grant a request only if the resulting state is safe", "Yes, each process declares a Max", "No, if Max was honest"],
          ["Detection and recovery", "Let it happen, notice, then abort or preempt", "No", "Yes, briefly"],
          ["Ignore (the ostrich)", "Deadlock is rare enough that we reboot", "No", "Yes"],
        ],
      },
      {
        type: "def",
        term: "Safe state",
        text: "There exists a sequence of the remaining processes such that each one can obtain its maximum remaining need from the currently available resources plus the resources released by the processes earlier in the sequence. A safe state is not deadlocked. An unsafe state is not necessarily deadlocked. It means there is some future pattern of requests that deadlocks, and the OS cannot promise to avoid it.",
      },
      {
        type: "def",
        term: "Safe sequence",
        text: "An ordering ⟨Pₐ, P_b, …⟩ where each process's remaining need fits in what is available at that step, assuming each process then releases everything it holds. If several processes fit, more than one safe sequence may exist.",
      },
      {
        type: "p",
        text: "Avoidance for single-instance resources can use the resource-allocation graph and claim edges. Avoidance for multiple instances is the banker's algorithm. Prevention does not need the banker's data. If a question says 'processes declare their maximum needs', it is avoidance, not prevention.",
      },
    ],
  },
  {
    id: "banker",
    title: "The banker's algorithm",
    blocks: [
      {
        type: "intuition",
        text: "The banker never hands out the last of the cash unless some customer can finish, pay back everything, and leave enough for the next customer to finish. Need is not a new input. It is Max minus Allocation. Available is what is on the table right now.",
      },
      {
        type: "formula",
        name: "Need",
        expr: "Need[i][j] = Max[i][j] − Allocation[i][j]",
        note: "A request larger than this row is illegal: the process would exceed the claim it declared.",
      },
      {
        type: "code",
        lang: "text",
        caption: "Safety algorithm. This guide picks the lowest index when several processes fit, so the trace is unique. Other safe sequences can exist.",
        code: `Work = Available
Finish[i] = false for all i
while there is an i with Finish[i] == false and Need[i] <= Work:
    Work = Work + Allocation[i]     /* i finishes and returns everything */
    Finish[i] = true
    record i in the safe sequence
safe iff every Finish[i] is true`,
      },
      {
        type: "list",
        items: [
          "If Requestᵢ > Needᵢ, reject it as illegal.",
          "If Requestᵢ > Available, the process waits. Do not change the state.",
          "Otherwise pretend to allocate: Available decreases, Allocation increases, Need decreases.",
          "Run the safety algorithm. If the pretend state is safe, keep the allocation. If it is unsafe, roll back and make the process wait.",
        ],
      },
      {
        type: "p",
        text: "The OSC multiple-instance example (5 processes, 3 resource types, Available = (3, 3, 2)) is loaded in the deadlock lab. With the lowest-index rule the safe sequence is P1 → P3 → P0 → P2 → P4. P1 → P3 → P4 → P0 → P2 is also safe. An exam that asks 'which of the following is a safe sequence' may list either. An exam that asks for the sequence and does not give a tie rule is offering you a gift: show one sequence and the Work vector at each step.",
      },
    ],
  },
  {
    id: "detect",
    title: "Detection and recovery",
    blocks: [
      {
        type: "p",
        text: "Detection looks like the safety algorithm with one change of vocabulary. There is no Max. There is a Request matrix of what processes are waiting for right now. Work starts at Available. A process that is not waiting, or whose request fits in Work, can finish and release its Allocation. Anyone left unfinished is deadlocked.",
      },
      {
        type: "p",
        text: "Single-instance detection is cheaper: build the wait-for graph and search for a cycle. Run detection when resource utilization drops, when a request waits too long, or on a timer. Running it on every request is correct and can be expensive.",
      },
      {
        type: "list",
        items: [
          "Abort every deadlocked process. Fast, and you throw away the most work.",
          "Abort one at a time until the cycle breaks. Re-run detection after each abort. Choose the victim by priority, how much work it has done, and how many resources it holds.",
          "Preempt a resource: take it from a victim, roll that victim back to a checkpoint, and give the resource to the waiter. Track how often a process is the victim or it will starve under repeated preemption.",
        ],
      },
    ],
  },
  {
    id: "traps",
    title: "Exam traps and misconceptions",
    blocks: [
      {
        type: "trap",
        title: "Unsafe does not mean deadlocked",
        text: "A safe state cannot deadlock if processes stay within their Max. An unsafe state might still finish, if the processes happen not to request their full Max at the same time. Avoidance refuses unsafe states because it refuses to bet on that.",
      },
      {
        type: "trap",
        title: "A cycle is not always a deadlock",
        text: "Multiple instances: cycle ⇒ maybe. Single instance: cycle ⇒ deadlock. Draw the dots inside the resource squares before you answer.",
      },
      {
        type: "trap",
        title: "Prevention and avoidance are different chapters of the answer",
        text: "Total ordering of resource types is prevention (breaks circular wait) and does not need Max. The banker's algorithm is avoidance and does need Max. 'Deadlock prevention using the banker's algorithm' is a contradiction.",
      },
      {
        type: "trap",
        title: "Need is computed",
        text: "If a question gives Allocation and Max and asks for Need, subtract. If it gives Need, do not subtract again. Requests are compared with Need and with Available, in that order.",
      },
      {
        type: "trap",
        title: "All four conditions are required",
        text: "Three of the four can hold and the system is not deadlocked. Mutual exclusion plus hold-and-wait plus no preemption, without a cycle, is not a deadlock. The cycle is what closes the set.",
      },
    ],
  },
]
