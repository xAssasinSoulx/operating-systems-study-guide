import type { Section } from "../../types"

export const gapCh1: Section[] = [
  {
    id: "smp",
    title: "SMP, AMP, and what is loaded at power-on",
    blocks: [
      {
        type: "def",
        term: "Symmetric multiprocessing (SMP)",
        text: "Each processor runs the same kernel and schedules itself. There is no master processor and no slave. A process or thread can run on any CPU. This is the usual multicore laptop and server.",
      },
      {
        type: "def",
        term: "Asymmetric multiprocessing (AMP)",
        text: "One master processor runs the kernel and assigns work to slave processors. The master-slave relationship is exactly what SMP does not have.",
      },
      {
        type: "trap",
        title: "The kernel is not sitting in RAM at power-on",
        text: "Firmware in ROM runs first and loads a boot loader. The boot loader loads the kernel. The sample statement that the kernel is normally pre-loaded and ready the instant power comes on is false.",
      },
    ],
  },
  {
    id: "components-amdahl",
    title: "Four components, and Amdahl’s law",
    blocks: [
      {
        type: "intuition",
        text: "The chapter 1 slides draw the machine as four layers, not two. Hardware sits at the bottom, the operating system coordinates it, application programs use it, and users (people, machines, or other computers) sit on top. A phone, a server, and a car’s controller are the same picture with a different policy.",
      },
      {
        type: "def",
        term: "Four components of a computer system",
        text: "Hardware (CPU, memory, I/O), the operating system (controls and coordinates that hardware), application programs (compilers, browsers, databases), and users. Embedded computers may have almost no user interface. Handheld systems are optimized for battery life, not for keeping every device busy.",
      },
      {
        type: "def",
        term: "Kernel, again, in the slide’s words",
        text: "There is no single accepted definition of an operating system. “Everything a vendor ships” is too broad. The course definition is the kernel: the one program running at all times. Everything else that ships with it is a system program. Applications are separate.",
      },
      {
        type: "formula",
        name: "Amdahl’s law",
        expr: "speedup = 1 / (S + (1 − S) / N)",
        note: "S is the fraction of the work that stays serial. N is the number of processors applied to the parallel fraction. This is the ideal multiprocessor speedup bound in OSC §4.2. If 40% is serial and 4 cores run the rest, speedup = 1 / (0.4 + 0.6/4) = 1 / 0.55 ≈ 1.82. Adding cores cannot beat 1/S.",
      },
      {
        type: "trap",
        title: "Cooperating for speedup is not Amdahl",
        text: "The process chapter lists “computation speedup” as a reason processes cooperate. That is a motive for IPC. Amdahl’s law is the quantitative ceiling once you already have N processors and a serial fraction S. Do not plug a CPU burst into Amdahl’s formula.",
      },
    ],
  },
]

export const gapCh3: Section[] = [
  {
    id: "inout-buffer",
    title: "Bounded buffer with in and out, and no semaphores",
    blocks: [
      {
        type: "intuition",
        text: "The textbook’s first producer-consumer buffer does not use a counter or a semaphore. It uses two indices. The producer writes at in and then advances in. The consumer reads at out and then advances out. Empty is in == out. Full is the next slot after in being out. That full test wastes one slot, so a buffer of size N holds at most N − 1 items.",
      },
      {
        type: "code",
        lang: "c",
        caption: "The shared-memory solution the sample asks you to write. The sample answer uses BUFFER_SIZE 10. The numerical trace in the same handout uses 9. The rule is the same either way.",
        code: `#define BUFFER_SIZE 10
item buffer[BUFFER_SIZE];
int in = 0, out = 0;

/* producer */
while (true) {
    while (((in + 1) % BUFFER_SIZE) == out)
        ; /* full: one slot stays empty */
    buffer[in] = next_produced;
    in = (in + 1) % BUFFER_SIZE;
}

/* consumer */
while (true) {
    while (in == out)
        ; /* empty */
    next_consumed = buffer[out];
    out = (out + 1) % BUFFER_SIZE;
}`,
      },
      {
        type: "p",
        text: "With BUFFER_SIZE 9 the producer can run until (in + 1) % 9 == out, so at most 8 items are in the buffer. After six produces, in is 6 and out is 0. Two consumes leave out at 2. The producer can then move in through 7, 8, 0, and 1, four more times, and stops with in = 1 and out = 2. The consumer can then drain every remaining item and the ones just produced, eight times, and stops with out = 1, meeting in.",
      },
    ],
  },
  {
    id: "cooperate",
    title: "Why processes cooperate",
    blocks: [
      {
        type: "def",
        term: "Independent versus cooperating",
        text: "An independent process cannot affect another process and is not affected by one. A cooperating process can. The slides give four reasons to cooperate: information sharing, computation speedup, modularity, and convenience. Cooperation needs IPC, either shared memory or message passing.",
      },
      {
        type: "table",
        caption: "The two IPC models on the slides",
        headers: ["", "Message passing", "Shared memory"],
        rows: [
          ["Amount of data", "Better for smaller exchanges", "Better for larger exchanges"],
          ["How it is implemented", "System calls; the kernel copies every message", "A region mapped into both address spaces"],
          ["Speed once set up", "Slower, because every send enters the kernel", "Faster, but the processes must synchronize"],
        ],
      },
    ],
  },
]

export const gapCh9: Section[] = [
  {
    id: "slide-numbers",
    title: "Numbers from the chapter 9 slides",
    blocks: [
      {
        type: "intuition",
        text: "The December slides do not only define paging. They compute one internal-fragmentation example and one swapping example with the arithmetic written out. Those two numbers are the ones to be able to reproduce.",
      },
      {
        type: "formula",
        name: "Internal fragmentation, the slide’s process",
        expr: "72,766 bytes, page size 2,048 → 35 pages + 1,086 bytes → waste = 2,048 − 1,086 = 962 bytes",
        note: "35 × 2,048 = 71,680. The leftover is 72,766 − 71,680 = 1,086, which still needs a whole page. Worst case waste is one frame minus one byte. Average waste is about half a frame. Smaller frames cut that waste and grow the page table. Solaris, on the same slide, supports 8 KB and 4 MB pages.",
      },
      {
        type: "def",
        term: "Two memory accesses",
        text: "With one resident page-table level and no TLB hit, each successful reference takes two memory accesses. These are one to read the page-table entry, one to read the byte. The TLB exists to remove the first access on a hit. PTBR points at the table. PTLR is its length.",
      },
      {
        type: "formula",
        name: "Context switch that includes a swap",
        expr: "100 MB process, disk at 50 MB/s → 2,000 ms out + 2,000 ms in = 4,000 ms",
        note: "Transfer time dominates and is proportional to the amount swapped. request_memory and release_memory let the OS swap only the memory the process is really using. Pending I/O cannot be swapped out from under the device, or the OS double-buffers through kernel memory.",
      },
      {
        type: "def",
        term: "Swapping on the slides",
        text: "A backing store holds whole memory images and must support direct access. Roll-out/roll-in is the priority version: a low-priority process is swapped so a high-priority one can run. Standard swapping is normally disabled and turned on only when allocated memory crosses a threshold. Whether a process returns to the same physical addresses depends on the binding time.",
      },
      {
        type: "def",
        term: "Mobile systems do not swap the way a server does",
        text: "Flash is small, wears out, and has poor throughput to the CPU. iOS asks an app to give memory back and can reload read-only data from flash; if the app does not, it may be killed. Android writes application state to flash and then terminates the app. Both still page.",
      },
    ],
  },
]

export const gapCh10: Section[] = [
  {
    id: "slide-vm",
    title: "Virtual memory, the way the chapter 10 slides tell it",
    blocks: [
      {
        type: "intuition",
        text: "Virtual memory is the separation of the logical address space from physical frames. The program sees a contiguous range that usually starts at 0. The frames underneath can be anywhere, and most of them can be absent. That is why a program can be larger than RAM, why two processes can share a library, and why fork can be cheap.",
      },
      {
        type: "list",
        items: [
          "Only part of the program has to be resident. Error paths and large structures stay out.",
          "More programs fit, so CPU utilization and throughput rise without a worse response time.",
          "Less I/O is spent loading or swapping whole programs.",
          "The two implementations named on the slide are demand paging and demand segmentation.",
        ],
      },
      {
        type: "def",
        term: "Lazy swapper and pager",
        text: "A lazy swapper never brings a page in until it will be needed. The routine that swaps pages, rather than whole processes, is called a pager. On a not-present fault, the OS checks legality before bringing in the page. A legal resident access can proceed without paging.",
      },
      {
        type: "def",
        term: "Valid–invalid bit on these slides",
        text: "v means the page is in memory. i means it is not. Every entry starts as i. During translation, an i bit is a page fault. The bit is not a TLB miss.",
      },
      {
        type: "list",
        items: [
          "Is the reference legal? If not, terminate the process.",
          "Find a free frame.",
          "Suspend the process and switch to another.",
          "Read the page from disk into that frame.",
          "Point the page-table entry at the frame and set the valid bit.",
          "Restart the faulting instruction. The process continues as if the page had always been there.",
        ],
      },
      {
        type: "formula",
        name: "Demand-paging EAT, the slide’s numbers",
        expr: "EAT = (1 − p) × m + p × f = 100 + 24,999,900 × p nanoseconds",
        note: "m = 100 ns and f = 25 ms = 25,000,000 ns, so the algebra is 100 + (25,000,000 − 100) p. At p = 1/1000 the exact EAT is 25,099.9 ns, about 250 times a normal access. The slide prints 24,999 ns. Keep both weighted terms when calculating the exact value. For a slowdown of only 10% (EAT ≤ 110 ns) you need p ≤ 10/24,999,900, fewer than one fault in about 2,500,000 accesses.",
      },
      {
        type: "def",
        term: "No free frame",
        text: "Page replacement picks a resident page that is not really in use and writes it out if it is dirty. The same page may be faulted in many times. The goal is the replacement rule with the fewest faults. A modify bit avoids writing a clean victim.",
      },
      {
        type: "list",
        items: [
          "Find the desired page on disk.",
          "Find a free frame, or select a victim and free its frame.",
          "Read the desired page in and update the page and frame tables.",
          "Restart the process.",
        ],
      },
      {
        type: "def",
        term: "The reference string on the slides",
        text: "Every FIFO, optimal, and LRU picture in this deck uses 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5. FIFO with 3 frames faults 9 times. FIFO with 4 frames faults more often: that increase is Belady’s anomaly. Optimal and LRU do not show the anomaly. LRU can be implemented with a stack of page numbers, or approximated with a reference bit.",
      },
      {
        type: "def",
        term: "Second chance, counting, and allocation",
        text: "Second chance is a clock: a referenced page is spared once and its reference bit is cleared. Counting algorithms are LFU (evict the smallest count) and MFU (evict the largest). Fixed allocation gives each process an equal share or a share proportional to its size. Priority allocation can also weight frames by priority. Global replacement may take a frame from any process. Local replacement stays inside the process.",
      },
      {
        type: "def",
        term: "Keeping track of a working set",
        text: "The exact window is hard because it moves. The approximation uses a timer, a reference bit, and extra in-memory bits. With Δ = 10,000 and an interrupt every 5,000 references, two bits remember the previous intervals: on each interrupt, shift the bits and copy the reference bit into the newest one, then clear the reference bit. A page is in the working set if any of those bits is 1. Ten bits and a shorter interrupt are more accurate and more expensive. If the sum of working sets exceeds the frames, suspend a process.",
      },
      {
        type: "def",
        term: "Page-fault frequency",
        text: "If the fault rate is too high, give the process another frame, or suspend someone else and take their frames. If the rate is too low, take a frame away.",
      },
      {
        type: "def",
        term: "Memory-mapped files",
        text: "A file mapped into the virtual address space is read and written by ordinary loads and stores. The pager brings the file blocks in. The slides introduce this next to copy-on-write as a second benefit of virtual memory at process creation, and it is also how processes share pages.",
      },
      {
        type: "def",
        term: "Prepaging, page size, TLB reach, program structure, I/O interlock",
        text: "Prepaging brings the pages a restarted process will need, instead of faulting them one by one. Larger pages increase internal fragmentation, shrink the page table, cut I/O overhead, match locality less precisely, and usually reduce the fault count. TLB reach is TLB entries times page size. If the working set is larger than the reach, the process takes translation misses even though the pages are resident. Multiple page sizes raise reach without forcing every allocation onto a huge page. With one initially empty data frame and one row per page, traversing a 128 × 128 array down each column incurs 16,384 faults. Traversing across each row incurs 128. Frames used for I/O are locked so replacement cannot steal them while a device is copying.",
      },
    ],
  },
]
