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
  },
  {
    id: "ch3",
    chapterLabel: "Chapter 3",
    courseModule: "Module 3",
    title: "Processes",
    subtitle: "Process state, PCB, fork/exec, and IPC",
    summary:
      "Process lifecycle, scheduling queues, context switches, fork/exec/wait, and shared memory versus message passing.",
    color: "#1d4ed8",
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
  },
  {
    id: "ch5",
    chapterLabel: "Chapter 5",
    courseModule: "Module 5",
    title: "CPU Scheduling",
    subtitle: "FCFS, SJF, SRTF, priority, round robin",
    summary:
      "Scheduling criteria, dispatch, the classic algorithms, exponential averaging, and multilevel feedback queues.",
    color: "#c2410c",
  },
  {
    id: "ch6",
    chapterLabel: "Chapter 6",
    courseModule: "Module 6",
    title: "Synchronization Tools",
    subtitle: "Critical sections, semaphores, monitors",
    summary:
      "Mutual exclusion, progress, bounded waiting, Peterson, test-and-set, semaphores, monitors, and liveness failures.",
    color: "#be123c",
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
  },
  {
    id: "ch8",
    chapterLabel: "Chapter 8",
    courseModule: "Textbook bonus",
    title: "Deadlocks",
    subtitle: "Conditions, graphs, and the banker's algorithm",
    badge: "Textbook Bonus",
    badgeTone: "bonus",
    summary:
      "Not a separate eClass slide deck. Included from OSC 10th ed.: Coffman conditions, prevention versus avoidance, banker's algorithm, detection, and recovery.",
    color: "#b45309",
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
  },
  {
    id: "fs",
    chapterLabel: "Chapters 13 & 14",
    courseModule: "Module 10",
    title: "File Systems",
    subtitle: "Interface and implementation",
    badge: "Textbook Preview",
    badgeTone: "preview",
    summary:
      "Ready for Week 12 slides. File interface, directories, protection, allocation methods, free-space management, and recovery.",
    color: "#334155",
  },
]

export function moduleById(id: string) {
  return modules.find((m) => m.id === id)
}
