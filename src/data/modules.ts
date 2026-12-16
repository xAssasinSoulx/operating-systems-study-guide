import type { ModuleInfo } from "../types"

export const modules: ModuleInfo[] = [
  {
    id: "ch1",
    chapterLabel: "Chapter 1",
    courseModule: "Module 1",
    title: "Introduction",
    subtitle: "What an operating system actually does",
    summary:
      "Interrupts, dual-mode operation, system calls, storage hierarchy, and the difference between multiprogramming, multitasking, and multiprocessing.",
    color: "#9f1239",
    onExam: true,
  },
  {
    id: "ch2",
    chapterLabel: "Chapter 2",
    courseModule: "Module 2",
    title: "Operating-System Structures",
    subtitle: "Services, system calls, and kernel design",
    summary:
      "OS services, APIs versus system calls, monolithic, layered, microkernel, and modular designs, plus linking and boot.",
    color: "#0f766e",
    onExam: true,
  },
  {
    id: "ch3",
    chapterLabel: "Chapter 3",
    courseModule: "Module 3",
    title: "Processes",
    subtitle: "Process state, PCB, fork/exec, and IPC",
    summary:
      "Process lifecycle, scheduling queues, context switches, fork/exec/wait, and shared memory, message passing, sockets and RPC.",
    color: "#1d4ed8",
    onExam: true,
  },
  {
    id: "ch4",
    chapterLabel: "Chapter 4",
    courseModule: "Module 4",
    title: "Threads and POSIX Pthreads",
    subtitle: "Concurrency, plus the alarm lab",
    summary:
      "Thread models, pthread lifecycle, mutexes and condition variables, and the alarm_thread / alarm_mutex / alarm_cond patterns from Lab Test 2.",
    color: "#6d28d9",
    onExam: true,
  },
  {
    id: "ch5",
    chapterLabel: "Chapter 5",
    courseModule: "Module 5",
    title: "CPU Scheduling",
    subtitle: "FCFS, SJF, SRTF, priority, round robin",
    summary:
      "Scheduling criteria, dispatch, the classic algorithms, exponential averaging, multilevel feedback queues, RM, EDF and Little’s law.",
    color: "#c2410c",
    onExam: true,
  },
  {
    id: "ch6",
    chapterLabel: "Chapter 6",
    courseModule: "Module 6",
    title: "Synchronization Tools",
    subtitle: "Critical sections, semaphores, monitors",
    summary:
      "Mutual exclusion, progress, bounded waiting, Peterson, memory barriers, CAS, semaphores, monitors, and liveness failures.",
    color: "#be123c",
    onExam: true,
  },
  {
    id: "ch7",
    chapterLabel: "Chapter 7",
    courseModule: "Module 7",
    title: "Synchronization Examples",
    subtitle: "Classic problems and real kernels",
    summary:
      "Bounded buffer, readers-writers, dining philosophers, and how POSIX, Linux, and Windows actually synchronize.",
    color: "#a16207",
    onExam: true,
  },
  {
    id: "ch8",
    chapterLabel: "Chapter 8",
    courseModule: "Textbook bonus",
    title: "Deadlocks",
    subtitle: "Conditions, graphs, and the banker's algorithm",
    badge: "Not on the final exam (bonus)",
    badgeTone: "bonus",
    summary:
      "Not on the 17 December 2026 final. The posted coverage is OSC chapters 1–7 and 9–10 only. Kept here as bonus practice: Coffman conditions, prevention versus avoidance, the banker's algorithm, detection, and recovery.",
    color: "#b45309",
    onExam: false,
  },
  {
    id: "ch9",
    chapterLabel: "Chapter 9",
    courseModule: "Module 8",
    title: "Main Memory",
    subtitle: "Binding, fragmentation, segmentation, paging",
    summary:
      "Logical versus physical addresses, contiguous allocation, segmentation, paging, TLB effective access time, and page-table structures.",
    color: "#047857",
    onExam: true,
  },
  {
    id: "ch10",
    chapterLabel: "Chapter 10",
    courseModule: "Module 9",
    title: "Virtual Memory",
    subtitle: "Demand paging, replacement, thrashing",
    summary:
      "Page faults, FIFO / OPT / LRU, Belady's anomaly, frame allocation, working sets, and kernel allocators.",
    color: "#0369a1",
    onExam: true,
  },
  {
    id: "fs",
    chapterLabel: "Chapters 13 & 14",
    courseModule: "Module 10",
    title: "File Systems",
    subtitle: "Interface and implementation",
    badge: "Not on this final",
    badgeTone: "preview",
    summary:
      "Chapters 13 and 14 are outside the posted final. Coverage is OSC chapters 1–7 and 9–10, through the Monday 7 December lecture. Kept as preview notes only.",
    color: "#334155",
    onExam: false,
  },
]

export const EXAM_MODULE_IDS = modules.filter((mod) => mod.onExam).map((mod) => mod.id)

export function moduleById(id: string) {
  return modules.find((m) => m.id === id)
}
