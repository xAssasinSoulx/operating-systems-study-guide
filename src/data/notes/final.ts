import type { Block, ModuleId, Section } from "../../types"

function def(term: string, text: string): Block {
  return { type: "def", term, text }
}

function formula(name: string, expr: string, note: string): Block {
  return { type: "formula", name, expr, note }
}

function trace(caption: string, code: string): Block {
  return { type: "code", caption, code }
}

export const finalNotes: Partial<Record<ModuleId, Section[]>> = {
  ch1: [
    {
      id: "read-path",
      title: "Draw a blocking read from trap to return",
      blocks: [
        def("Interrupt number vs. call number", "In the lecture model, hardware uses interrupt number X to enter a handler. The handler uses the system-call number i to select read. The PC records where execution resumes. None of these numbers identifies the waiting process."),
        trace("OS-ch1 p. 30 · Reconstruct the two lookups and both queue changes", `P1 in user mode, R1 = 7, read() at 3223
  → save return PC 3224, enter kernel mode
  → vector[X] → trap handler → call table[i] → read driver
  → data unavailable → save P1 state in PCB → I/O wait queue
  → scheduler picks a ready process → dispatcher restores it
device completes → interrupt handler → P1 moves to ready
later dispatch P1 → finish read → return to user PC 3224`),
        { type: "trap", title: "Use the legend on the drawing", text: "Page 30 labels user 0 and kernel 1. OSC §1.4 uses the reverse encoding. The privilege transition is what matters. A system call can complete without blocking, and a mode change alone need not change the running process." },
        def("Kernel data structures", "A FIFO queue serves ready jobs in arrival order. A stack unwinds nested calls. A balanced search tree supports ordered lookup in O(log n). A hash table maps a PID to its record in expected constant time. A bitmap tracks one yes/no fact per resource, so 8,192 frames need 1,024 bytes."),
        def("Protection and security", "Protection controls which operations a subject can perform on an object. Security also addresses threats such as impersonation. Authentication establishes identity, then authorization checks access. The kernel manages CPU time, memory mappings, files and devices for competing users."),
      ],
    },
    {
      id: "environments",
      title: "Architecture and computing environments",
      blocks: [
        def("NUMA", "Processors share an address space but access local memory faster than remote memory. Keeping a thread near its pages can matter as much as balancing CPU queues."),
        def("Cluster", "Separate computers coordinate over a network, often sharing storage. An asymmetric cluster leaves a standby ready to take over. Symmetric nodes run work and monitor one another. High availability targets failures, while high-performance computing divides a parallel job."),
        def("Client-server and peer-to-peer", "A client requests service from a designated server. In a peer network a node can request and provide service. Discovery may still use a central directory."),
        def("Virtual machine monitor (VMM)", "A hypervisor multiplexes hardware among isolated guests. A hosted VMM runs above a host OS. A bare-metal VMM runs directly on hardware. Emulation can translate a different instruction set. Containers share a host kernel."),
        def("Cloud service models", "Rent virtual machines and storage with IaaS, deploy code to a managed runtime with PaaS, or use a finished application with SaaS. Public, private and hybrid describe who operates or shares the infrastructure."),
        def("Real-time embedded system", "A controller can have little user interface. When correctness requires a result before a deadline, an accurate result that arrives late can still be a failure."),
        def("Open source", "A license permits inspection, modification and redistribution under its terms. Price alone tells you little about those rights. Linux is a kernel, and a distribution packages it with tools and applications."),
      ],
    },
  ],
  ch2: [{
    id: "copy",
    title: "Trace a file copy and diagnose failures",
    blocks: [
      trace("OS-ch2 pp. 3–11 · A copy may involve many kernel entries", `shell → launch copy program
open source → create destination → read a block
  → write all bytes returned → repeat until read returns 0
  → close both handles → report status → exit`),
      def("API and ABI in a trace", "The API gives the source-level signature. The ABI fixes binary details such as register usage. A library may buffer several printf calls before a write. A wrapper places a service number and arguments according to the platform convention and invokes the kernel."),
      { type: "table", headers: ["Task", "UNIX interface", "Windows API"], rows: [
        ["Create a process", "fork, then exec", "CreateProcess"],
        ["Wait for completion", "waitpid", "WaitForSingleObject"],
        ["Open or create", "open", "CreateFile"],
        ["Transfer data", "read / write", "ReadFile / WriteFile"],
        ["Close", "close", "CloseHandle"],
      ] },
      def("Short write", "If read returned 70 bytes into a 100-byte buffer, write only 70. If write accepted 40, retry the remaining 30 from offset 40. A negative return indicates an error. Close already-open descriptors on failure."),
      def("System services", "File utilities, status tools, compilers, loaders and communication programs support users above the kernel. A daemon runs in the background. A shell can implement a command internally or launch an executable."),
      def("Build, boot and debug", "Configure features and drivers, compile and install the kernel and modules, then select a boot entry. Firmware starts a loader, which places the kernel and any initial RAM image in memory. A core dump captures process state, a crash dump captures kernel state, tracing records events and profiling estimates where time is spent."),
      { type: "trap", title: "Place the driver before judging isolation", text: "A dynamically loaded Linux driver runs with kernel privilege. A user-space driver in a microkernel design communicates by IPC and can often restart independently. Both designs can expose the same API to an application." },
    ],
  }],
  ch3: [{
    id: "rpc",
    title: "Mailboxes, sockets and remote calls",
    blocks: [
      def("Mailbox arbitration", "If A sends one message to a mailbox shared by B and C, a single receive consumes it. A design can restrict the link to two users, allow only one receiver at a time, or select one receiver and report the choice. A shared mailbox alone gives no broadcast guarantee."),
      def("Rendezvous", "A zero-capacity channel cannot store a pending message. A blocking sender must meet a receiver. A bounded queue lets the sender proceed while room remains. A nonblocking receive can return immediately with no message."),
      def("IPC examples", "POSIX shm_open creates or opens an object, ftruncate sets its size and mmap maps it. Separate mappings still require synchronization. Mach sends messages through ports. Windows local procedure calls use a connection port to establish communication. An ordinary pipe carries a byte stream, and a named FIFO lets independent processes find it by path."),
      def("Socket", "An endpoint has an IP address and a port. A TCP connection is distinguished by both endpoint pairs, so many clients can connect to the same server port. TCP supplies an ordered byte stream. UDP sends datagrams without guaranteed delivery or ordering. Loopback 127.0.0.1 stays on the host."),
      trace("OSC §3.8 · RPC makes the call look local", `caller → client stub → marshal arguments → network
       → server stub → unmarshal → procedure
       ← decoded reply ← network ← encode result`),
      def("RPC failure", "A binding service locates the server. An agreed representation such as XDR handles byte order. A timeout can mean a lost request or a lost reply. Retrying can execute an operation twice. Request IDs and saved replies let a server recognize duplicates. At-most-once execution still permits zero executions."),
      formula("Ring buffer occupancy", "used = (in − out + N) mod N     free = N − 1 − used", "For the one-empty-slot version only. With N = 9, in = 1 and out = 6, four cells hold data and four more can be filled. The Chapter 7 counting-semaphore version can use all N cells."),
    ],
  }],
  ch4: [{
    id: "parallel",
    title: "Partition work and trace thread creation",
    blocks: [
      def("Data vs. task parallelism", "Apply the same filter to different image rows for data parallelism. Run decoding and display as different pipeline stages for task parallelism. Identify independent activities, balance cost, partition input, resolve dependencies, then test different interleavings."),
      def("Linux clone", "The kernel represents a schedulable entity as a task. Sharing flags determine whether tasks share an address space, descriptor table and other state. Pthreads specifies an interface. Linux NPTL maps each user thread to a kernel task."),
      def("Implicit threading", "A pool reuses workers. Fork-join splits work recursively, then combines results after children finish. OpenMP directives mark parallel regions. Dispatch queues schedule submitted blocks. A serial queue orders its own work, while a concurrent queue may overlap jobs."),
      def("Scheduler activations", "In a many-to-many design a lightweight process acts as a virtual processor for user threads. An upcall informs the library about events such as a blocked kernel thread so the library can choose other runnable work."),
      def("Thread library examples", "A Windows thread has a thread ID, context, user and kernel stacks and private storage. In Java, start schedules a new thread, while calling run directly executes in the caller. A Future lets a caller obtain a submitted task’s result later."),
      trace("Predict the two outputs under successful calls and an initially single-threaded parent", `int x = 2;                 // global
void *work(void *p) { x += 3; return NULL; }
if (fork() == 0) {
    pthread_t t;
    pthread_create(&t, NULL, work, NULL);
    pthread_join(t, NULL);
    print(x);
    exit(0);
}
wait(NULL);
print(x);`),
      { type: "p", text: "The child prints 5 after the join. Its worker and main thread share x. The parent prints 2 after wait because fork gave the child a private logical copy. Removing join permits the child to read x concurrently with the write, which is a data race in C." },
    ],
  }],
  ch5: [
    {
      id: "deadlines",
      title: "Real-time scheduling · RM and EDF",
      blocks: [
        def("Hard vs. soft real time", "A hard deadline must be guaranteed for each admitted job. Soft real time gives urgent work preference and tolerates occasional misses. Admission control checks whether new work fits alongside existing obligations."),
        def("Event latency", "Interrupt latency lasts from the interrupt to the first handler instruction. Dispatch latency covers switching to the chosen task. A nonpreemptible kernel section or a needed resource held by a lower-priority task can delay dispatch."),
        formula("Periodic CPU utilization", "U = Σ(Cᵢ / Tᵢ)      release r → absolute deadline r + Dᵢ", "C is execution time, D the relative deadline and T the period. The slides use t, d, p. Rate = 1/T. Assume independent preemptible jobs on one CPU, D = T and zero overhead for the tests below."),
        def("Rate-monotonic scheduling (RM)", "Fixed priority goes to the task with the shortest period. On every release, compare periods and preempt if the newcomer has higher priority."),
        formula("RM sufficient bound", "U ≤ n × (2^(1/n) − 1)", "Two tasks give 0.8284. The limit as n grows is ln 2 ≈ 0.693. Above the bound the test is inconclusive. For example, C/T of 1/2 and 2/4 fills a CPU but meets all deadlines under RM."),
        def("Earliest deadline first (EDF)", "Run the ready job with the earliest absolute deadline. Priorities can change between releases. In the implicit-deadline model above, U ≤ 1 is necessary and sufficient for EDF. Shorter relative deadlines, blocking or overhead require further analysis."),
        trace("OS-ch5 pp. 42–44 · A needs 25 every 50, B needs 35 every 80. Both release at zero.", `U = 25/50 + 35/80 = 0.9375
RM    0 A 25 B 50 A 75 B 80  → B still needs 5
EDF   0 A 25 B 50 B 60 A 85 B 100 A 125 B 145
At 50, B is due at 80 and the new A at 100.
At 100, A is due at 150 and B at 160.`),
        { type: "trap", title: "Check the period on slide 41", text: "The table gives both tasks period 50, which demands 55 units every 50. The chart and OSC §5.6 use periods 50 and 100. With those periods, U = 20/50 + 35/100 = 0.75. State which inputs you used." },
      ],
    },
    {
      id: "evaluate",
      title: "Queues, cores and scheduler evaluation",
      blocks: [
        def("Scheduling decisions", "Blocking and exit force the CPU to choose again. A timer expiry or a move from waiting to ready can also trigger preemption. Scheduling chooses the next task, then dispatch transfers control."),
        def("Priority with round robin", "Choose the highest nonempty priority class first. Rotate equals after each quantum. With all ready, A and B high with bursts 3 and 4, C low with burst 1, and q = 2, the order is A 0–2, B 2–4, A 4–5, B 5–7, C 7–8."),
        def("Feedback queue trace", "In the 8/16/FCFS example, a 30 ms job alone consumes 8 ms in Q0, then 16 ms in Q1 and the last 6 ms in Q2. A new high-queue arrival can interrupt lower queues. State how jobs enter, move, age and receive service."),
        def("PCS and SCS", "Process-contention scope lets a library choose user threads within a process for available kernel execution contexts. System-contention scope lets the kernel schedule threads across the machine. On an SMT core the hardware also chooses among resident hardware threads when one stalls."),
        def("Multiprocessor trade-off", "Push migration periodically moves work away from an overloaded CPU. Pull migration lets an idle CPU take work. A migration may lose warm caches or leave the task far from its NUMA node. Heterogeneous cores add a speed versus energy choice."),
        formula("Utilization and throughput", "CPU busy fraction = busy time / elapsed time     throughput = completions / elapsed time", "Include idle gaps in elapsed time. Four completions over 20 ms with 3 ms idle give 85% busy and 200 jobs/s. If switch overhead is specified, distinguish useful work from time the CPU is busy."),
        formula("Little’s law", "L = λW     W = L / λ", "Use the same population throughout a stable system. At 7 arrivals/s with 14 waiting on average, mean queue wait is 2 s. Including running jobs in L gives time in the system instead."),
        def("How to evaluate a policy", "Deterministic modeling compares one fixed workload. Queueing analysis relates averages under a model. Simulation replays a trace or generates workloads and measures outcomes. A real implementation captures overhead and user behavior but costs more and can disrupt service."),
        def("OSC §5.7 examples", "In the book’s Linux CFS model, the smallest weighted virtual runtime runs next. Higher weight slows virtual runtime growth. Windows uses priority classes, round robin among equals and dynamic boosts. Solaris chooses the highest global priority across scheduling classes."),
      ],
    },
  ],
  ch6: [
    {
      id: "ordering",
      title: "Interleavings, barriers and bounded CAS",
      blocks: [
        trace("Lost update · begin at count = 5", `producer reads 5     consumer reads 5
producer computes 6  consumer computes 4
producer stores 6    consumer stores 4
Final value 4. Reverse the stores for 6. Serialize for 5.`),
        def("Preemptible kernel", "A process in kernel mode can lose the CPU, so another task may enter code that touches the same structure. Even a nonpreemptible kernel must consider interrupts and other cores. Disabling interrupts on one CPU leaves the other CPUs running."),
        def("Memory barrier", "A fence constrains which memory operations may cross it. Publishing a ready flag before the data becomes visible can expose stale data. Use a release store to the atomic flag after writing the payload and an acquire load that observes it before reading the payload. Plain shared C variables can data-race."),
        def("Peterson’s ordering assumption", "The two-process proof assumes atomic reads and writes in sequentially consistent order. Each declares interest before yielding the turn. If both are interested the final turn value admits only one. On exit that process clears its flag. Reordering can break the proof."),
        trace("CAS returns the old value · all shared lock operations here use sequentially consistent atomics", `// Atomic increment. Reload after a lost race.
do { old = load(x); } while (CAS(x, old, old + 1) != old);

// Bounded lock, initially lock = 0 and all waiting flags false
waiting[i] = true;
while (waiting[i] && CAS(lock, 0, 1) != 0) { }
waiting[i] = false;
critical_section();
j = (i + 1) % n;
while (j != i && !waiting[j]) j = (j + 1) % n;
if (j == i) lock = 0;
else waiting[j] = false;`),
        def("Bounded handoff", "The exiting thread scans cyclically and grants the first waiter direct entry while lock stays 1. A newcomer cannot steal that grant. With finite critical sections and progressing participants, at most n − 1 others enter ahead of a declared waiter. Plain CAS spinning lacks that bound."),
        { type: "trap", title: "Atomic counter, compound decision", text: "Two workers can both read one remaining ticket, pass a separate check and then decrement atomically. Protect check and decrement together or retry CAS only while the observed count is positive." },
      ],
    },
    {
      id: "handoff",
      title: "Implement a monitor using semaphores",
      blocks: [
        def("Signal and wait", "In the Hoare model the awakened waiter takes the monitor immediately. The signaler waits in an urgent queue called next. Before admitting a fresh entrant, the leaving or sleeping thread first resumes a suspended signaler."),
        trace("ch6 pp. 44–46 · Initialize entry = 1, urgent = xGate = 0 and both counts = 0", `enter() { wait(entry); }
pass() {
    if (urgentCount > 0) signal(urgent);
    else signal(entry);
}
waitX() {
    xCount++;
    pass();                  // let another thread enter
    wait(xGate);
    xCount--;
}
signalX() {
    if (xCount == 0) return;
    urgentCount++;
    signal(xGate);
    wait(urgent);
    urgentCount--;
}
// Each public method calls enter(), runs its body, then pass().`),
        { type: "p", text: "A calls waitX. B enters and signals x. A immediately resumes with exclusive access while B waits on urgent. When A leaves, it wakes B ahead of newcomer C. A signal with no waiter disappears. Under Mesa or POSIX semantics B continues, and A must reacquire the lock and recheck its predicate." },
        def("Conditional wait x.wait(c)", "This monitor variant orders waiters by a priority argument. Lowest c wins. If c is expected time of use, the shortest request wakes first when the resource is released. This is a priority choice, not a timeout. Long requests may starve."),
        def("Choosing a synchronization tool", "For short waits on multiple cores, spinning can cost less than sleeping and waking. Under long contention, block. A semaphore initialized to zero can enforce A before B if A posts after its work and B waits before its work."),
      ],
    },
  ],
  ch7: [{
    id: "implement",
    title: "Dining monitor and synchronization APIs",
    blocks: [
      trace("Five diners · initialize every state to THINKING, run each method inside the monitor", `test(i) {
    if (s[i] == HUNGRY && s[(i+4)%5] != EATING
                       && s[(i+1)%5] != EATING) {
        s[i] = EATING;
        ready[i].signal();
    }
}
pickup(i) {
    s[i] = HUNGRY;
    test(i);
    while (s[i] != EATING) ready[i].wait();
}
putdown(i) {
    s[i] = THINKING;
    test((i+4)%5);
    test((i+1)%5);
}
// pickup(i), eat outside the monitor, putdown(i)`),
      def("Dining invariant", "No adjacent pair is EATING. If 0 puts down while 1 and 4 are hungry and 2 and 3 are thinking, both 1 and 4 can eat. A philosopher waiting for both neighbors may still starve. The state assignment remembers a grant even if nobody was waiting for the signal."),
      def("Named POSIX semaphore", "Use sem_open with a common name, then sem_wait and sem_post. Each process closes its handle with sem_close. sem_unlink removes the name. Unrelated processes can locate it by name."),
      def("Unnamed POSIX semaphore", "sem_init(&s, 0, value) shares s among threads of one process. With nonzero pshared, place s in shared memory accessible to all participating processes. A private global copied by fork will not suffice. Destroy the object with sem_destroy only after all users finish."),
      trace("Condition variable · guard the predicate with the same mutex on both sides", `lock(m);                       // consumer
while (count == 0) cond_wait(nonempty, m);
take_item(); count--;
unlock(m);

lock(m);                       // producer, assume space
insert_item(); count++;
cond_signal(nonempty);
unlock(m);`),
      def("Linux kernel primitives", "atomic_t supports atomic integer operations such as atomic_inc. A spinlock protects short sections on multiple CPUs. In the single-CPU lecture model disabling kernel preemption replaces spinning against another task. Interrupt handlers may require additional exclusion."),
      def("Java synchronization", "A synchronized instance method locks its receiver. wait releases that monitor and reacquires it before returning. notify selects one waiter and notifyAll wakes all. Recheck in a loop. ReentrantLock supports explicit lock/unlock in try/finally and separate Condition queues."),
      def("Alternative approaches", "Transactional memory commits a group of operations atomically or aborts and retries. OpenMP critical serializes a region sharing the same name. Functional programming favors immutable values to reduce conflicts on shared updates."),
    ],
  }],
  ch9: [{
    id: "walk",
    title: "Work an address translation by hand",
    blocks: [
      formula("Base and limit", "0 ≤ logical < limit     physical = base + logical", "With base 14000 and length 1000, byte 999 maps to 14999. Offset 1000 traps. If given a physical address, check base ≤ address < base + limit."),
      def("50-percent rule", "Under the first-fit model, N allocated blocks are associated with about N/2 holes. That is a statistical estimate about fragmentation. It does not imply that half of every allocated block is empty."),
      { type: "trap", title: "Check the arithmetic on OS-ch9 p. 40", text: "A 32-bit byte address with 4 KiB pages has 32 − 12 = 20 page-number bits. The diagram correctly shows 10 + 10 + 12. The line saying 22 page bits would total 34." },
      trace("4-byte entries, one 4 KiB table per level, virtual address 0x0040302A", `1024 entries per table → 10 bits per index
directory index 1 | table index 3 | offset 0x02A = 42
PTBR → directory[1] → table[3] → frame 9
physical = 9 × 4096 + 42 = 36906 = 0x902A`),
      def("Protection along the walk", "Check presence and access rights. In Chapter 9 an invalid page may be outside the logical space. In Chapter 10 a legal page may simply be absent. A mapped read-only page can fault on a write even when its translation is cached."),
      formula("Ignoring TLB lookup time", "EAT = h × m + (1 − h) × 2m", "One table level, no page faults. For m = 10 ns, h = 0.80 costs 12 ns and h = 0.99 costs 10.1 ns. For two levels a miss costs 3m. Add any separately charged lookup to both paths."),
      def("Large address spaces", "A full 64-bit space with 4 KiB pages has 2⁵² potential pages. A 10-bit inner index still leaves 42 outer bits. Additional levels avoid allocating empty subtrees. A clustered hash entry instead maps several neighboring pages."),
      def("Intel and ARM examples", "In IA-32 a segment selector and offset produce a linear address, then paging produces a physical address. The 64-bit examples use only part of the nominal address space. In OSC §9.7 the ARMv8 4 KiB example uses four 9-bit indices and a 12-bit offset for 48 bits. A translation table base register identifies the root."),
    ],
  }],
  ch10: [
    {
      id: "trace",
      title: "Trace reference bits and frame demand",
      blocks: [
        trace("Clock with 3 frames · hand points to the next candidate, every access sets R", `ref    frames     R      next hand (zero-based)
 1     1 - -     100         1
 2     1 2 -     110         2
 3     1 2 3     111         0
 4     4 2 3     100         1    clear all three, evict 1
 2     4 2 3     110         1    hit
 5     4 2 5     101         0    clear 2, evict 3`),
        def("Approximating recency", "An LRU timestamp records the last access. An exact stack moves each referenced page to the top. Aging instead shifts each page’s history right on a timer, inserts R at the high end and clears R. A small unsigned history indicates a possible victim."),
        formula("Proportional allocation", "aᵢ = m × sᵢ / Σsⱼ", "With 64 frames for processes of sizes 10 and 127, the shares are 4.67 and 59.33. Assign 5 and 59. Check the sum and each architectural minimum. An instruction spanning two pages and touching two pages each of source and destination can require six resident pages."),
        formula("Working-set demand", "WSSᵢ = distinct pages in the last Δ references     D = Σ WSSᵢ", "A ends in 3, 1, 3, 2, 3 and B in 4, 4, 5, 5, 4. At Δ = 5 they need 3 + 2 = 5 frames assuming private pages. With only 4 frames, suspend a process or reduce demand. A large window can combine separate localities."),
        def("Working-set sampling", "For a ten-reference window with five-reference ticks, suppose a page was used in the first interval only. Just after successive ticks its newest-first history is 10, 01, 00. Include the current R between ticks. The estimate may retain a reference for almost one extra interval."),
        def("Locality and loop order", "With one initially empty data frame and one page per row, data[i][j] traversed with j innermost faults once per row. With i innermost it faults once per element. If every row fits and stays resident, both orders fault once per row."),
      ],
    },
    {
      id: "reclaim",
      title: "Reclaim memory and price a fault",
      blocks: [
        formula("Maximum page-fault probability", "p ≤ (target EAT − m) / (f − m)", "For f > m and f the total fault-path time, solve m + p(f − m) ≤ target. If given only extra penalty F, use m + pF. Convert ms to ns by multiplying by 1,000,000."),
        formula("Expected fault service", "f = fixed cost + page-in cost + P(dirty victim | fault) × write-back cost", "With a 6 ms read, 4 ms write and a dirty victim on one fault in four, mean I/O is 7 ms. Add trap, scheduling and restart costs if specified."),
        def("Page buffering", "A pool of free frames allows immediate page-in while victims are written back separately. A clean, unreused frame can be reclaimed cheaply if its old page is requested again. A frame pinned for I/O cannot be a victim."),
        def("Memory compression", "Compress cold pages into fewer RAM frames to delay disk I/O. Packing four pages into one frees three frames before metadata costs. Later access pays decompression CPU time. Poorly compressible pages limit the gain."),
        def("Buddy trace", "For a 21 KiB request, split a 256 KiB block down through 128, 64 and 32 KiB. The 32 KiB allocation wastes 11 KiB internally. Merge with its free 32 KiB buddy on release, then repeat at higher orders. Adjacent free blocks need to be buddies to merge."),
        def("OSC §10.10 examples", "Linux approximates recency with active and inactive lists. Windows clusters nearby reads and trims process working sets under pressure. Solaris uses a scanning clock with separate hands for clearing and inspecting reference bits."),
      ],
    },
  ],
}
