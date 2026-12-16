import type { ModuleId } from "../types"

type Review = {
  id: ModuleId
  reading: string
  tasks: [pages: string, section: string, prompt: string][]
}

export const review: Review[] = [
  { id: "ch1", reading: "1.1–1.11", tasks: [
    ["1–18", "interrupts", "Label the four system components and explain how a controller interrupts the CPU."],
    ["19–30", "read-path", "Draw a blocking read with both table lookups, the PCB and the return PC."],
    ["31–43", "storage", "Compare DMA with polling. Rank storage by cost, speed and capacity."],
    ["44–56", "environments", "Distinguish clusters, VMs, cloud services, peer networks and embedded systems."],
  ] },
  { id: "ch2", reading: "2.1–2.10", tasks: [
    ["1–11", "copy", "Trace a file copy across the API boundary and handle a partial write."],
    ["8–12", "syscalls", "Pass arguments by register, block and stack. Separate policy from mechanism."],
    ["13–22", "structures", "Place a driver in a monolithic, layered, modular or microkernel system."],
    ["OSC", "build-boot", "Order linking, loading and boot. Select a dump, profile or trace for a failure."],
  ] },
  { id: "ch3", reading: "3.1–3.8", tasks: [
    ["1–15", "concept", "Draw five states and label every transition. Explain the scheduler and PCB."],
    ["16–21", "fork", "Trace fork, exec and wait. Distinguish an orphan from a zombie."],
    ["22–29", "inout-buffer", "Write both ring-buffer loops and trace in and out through wraparound."],
    ["30–44", "rpc", "Compare mailbox capacities and trace a socket connection and an RPC retry."],
  ] },
  { id: "ch4", reading: "4.1–4.7", tasks: [
    ["1–12", "parallel", "Partition work by data and by task. Identify shared and private state."],
    ["13–20", "models", "Draw three mappings and predict what happens on a blocking call."],
    ["21–25", "pthreads-api", "Write create and join calls, protect shared data and explain Linux tasks."],
    ["Lab", "alarm", "Explain why a new earlier alarm needs a timed condition wait."],
  ] },
  { id: "ch5", reading: "5.1–5.8", tasks: [
    ["1–21", "fcfs-sjf", "Draw FCFS, SJF, SRTF and RR. Compute response, wait and turnaround separately."],
    ["22–35", "multilevel", "Schedule equal priorities, trace a queue demotion and explain NUMA affinity."],
    ["36–44", "deadlines", "Compare RM and EDF at a release. Calculate demand and test the RM bound."],
    ["45–52", "evaluate", "Use Little’s law with consistent units. Compare modeling, simulation and measurement."],
  ] },
  { id: "ch6", reading: "6.1–6.9", tasks: [
    ["1–18", "peterson", "Exhibit a lost update. Check Peterson against the three critical-section requirements."],
    ["19–32", "ordering", "Explain reordering, trace a failed CAS and pass a lock to the next waiter."],
    ["33–38", "semaphores", "Implement blocking wait and signal, then count the sleepers."],
    ["39–49", "handoff", "Trace a monitor’s urgent queue and contrast Hoare with Mesa semantics."],
    ["50–54", "liveness", "Distinguish deadlock, starvation and priority inversion. Explain inheritance."],
  ] },
  { id: "ch7", reading: "7.1–7.5", tasks: [
    ["1–5", "bounded", "Initialize all three semaphores and demonstrate the wrong wait order."],
    ["6–9", "readers", "Write the first and last reader actions and show how a writer can starve."],
    ["10–14", "philosophers", "Draw a circular wait. Give a safe pickup rule and discuss fairness."],
    ["15–24", "implement", "Choose a Linux or POSIX primitive and write a predicate loop. Compare Java monitors."],
  ] },
  { id: "ch9", reading: "9.1–9.7", tasks: [
    ["1–16", "binding", "Apply a base and limit check. Distinguish loading, linking and address binding."],
    ["17–20", "contiguous", "Run first, best and worst fit and classify the wasted space."],
    ["21–37", "paging", "Translate an address, price a TLB miss and check page permissions."],
    ["38–47", "walk", "Split a two-level address and size sparse, hashed and inverted tables."],
    ["48–55", "slide-numbers", "Calculate swap time and explain what happens to a frame used for I/O."],
  ] },
  { id: "ch10", reading: "10.1–10.10", tasks: [
    ["1–21", "demand", "Trace a fault and copy-on-write. Solve for a maximum fault rate."],
    ["22–35", "replacement", "Run FIFO, OPT, LRU and clock. Explain Belady’s anomaly."],
    ["36–49", "trace", "Allocate frames, shift reference bits and decide when to suspend a process."],
    ["50–54", "reclaim", "Split a buddy block and compare slab reuse with page compression."],
    ["55–60", "slide-vm", "Compute TLB reach and row vs. column faults. Explain prepaging and pinning."],
  ] },
]
