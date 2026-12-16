import type { Section } from "../../types"

export const ch1: Section[] = [
  {
    id: "role",
    title: "What an operating system is for",
    blocks: [
      {
        type: "intuition",
        text: "An operating system sits between programs and the machine. It makes the hardware usable, keeps processes from wrecking each other, and decides who gets the CPU, memory, and devices. Two jobs, said together on purpose: it is a resource allocator and a control program.",
      },
      {
        type: "def",
        term: "Operating system",
        text: "The program that is always running (the kernel), plus the view of the machine it presents to everything else. In this course the kernel is the OS; shells, compilers, and browsers are system or application programs that use it.",
      },
      {
        type: "def",
        term: "Kernel",
        text: "The one program running at all times on the computer. Everything else is a system program or an application.",
      },
      {
        type: "def",
        term: "Resource allocator",
        text: "The OS decides which process gets CPU time, memory frames, file space, and I/O devices when demand exceeds supply.",
      },
      {
        type: "def",
        term: "Control program",
        text: "The OS controls execution of user programs and the operation of I/O devices so that errors and misuse stay contained.",
      },
      {
        type: "h",
        text: "Ease of use versus utilization",
      },
      {
        type: "p",
        text: "A phone or laptop OS is tuned so a person gets a fast response. A mainframe or server OS is tuned so the expensive hardware stays busy. The mechanisms (interrupts, scheduling, memory protection) are the same family; the policy changes.",
      },
      {
        type: "table",
        caption: "How the course uses these words",
        headers: ["Word", "Means", "Primary goal"],
        rows: [
          ["Multiprogramming", "Several jobs in memory at once", "CPU utilization"],
          ["Multitasking / time sharing", "Switch the CPU often enough that people can interact", "Response time"],
          ["Multiprocessing", "More than one CPU or core", "Throughput and reliability"],
        ],
      },
    ],
  },
  {
    id: "interrupts",
    title: "Interrupts, dual mode, and system calls",
    blocks: [
      {
        type: "intuition",
        text: "Hardware does not sit in a loop asking the CPU if it is done. A device raises an interrupt. The CPU stops the current instruction stream, runs a short kernel routine, and later resumes the interrupted work. A system call is the same idea started by software: the program deliberately traps into the kernel.",
      },
      {
        type: "def",
        term: "Interrupt",
        text: "A signal from hardware (or from a timer) that transfers control to a fixed interrupt service routine. The interrupted instruction's address is saved so execution can resume.",
      },
      {
        type: "def",
        term: "Trap (exception)",
        text: "A software-generated interrupt. System calls, divide-by-zero, and illegal instructions are traps. The hardware still switches to kernel mode.",
      },
      {
        type: "def",
        term: "Interrupt vector",
        text: "A table, indexed by interrupt number, of addresses of the routines that should run for each interrupt.",
      },
      {
        type: "def",
        term: "Dual-mode operation",
        text: "The CPU has a mode bit. User mode cannot execute privileged instructions. Kernel mode can. A trap or interrupt enters the handler in kernel mode. Return restores the previous mode, which could itself have been kernel mode.",
      },
      {
        type: "def",
        term: "Privileged instruction",
        text: "An instruction that only kernel mode may execute: I/O, turning interrupts off, setting the timer, changing the mode bit to kernel, or manipulating memory-protection registers. An attempt in user mode traps.",
      },
      {
        type: "def",
        term: "System call",
        text: "The programmed request a process uses to ask the OS for a service. It is a trap. The caller identifies the service (a number in a register, typically) and passes arguments. The kernel checks them, does the work, and returns a result.",
      },
      {
        type: "def",
        term: "Timer interrupt",
        text: "A hardware timer set by the kernel that interrupts after a quantum. It stops a user program from running forever and gives the scheduler a chance to run. Setting the timer is privileged.",
      },
      {
        type: "list",
        items: [
          "User program executes a special trap instruction (syscall).",
          "Hardware saves state and switches to kernel mode.",
          "The kernel verifies arguments and performs the service.",
          "The kernel returns to the next user instruction, back in user mode.",
        ],
      },
    ],
  },
  {
    id: "storage",
    title: "Storage, I/O, and caching",
    blocks: [
      {
        type: "intuition",
        text: "Fast storage is small and expensive. Slow storage is large and cheap. The whole machine is a hierarchy of caches: registers, cache, RAM, SSD, disk, tape. The OS's job is to keep the data you are about to use in a faster level, and to notice when two copies disagree.",
      },
      {
        type: "def",
        term: "Storage hierarchy",
        text: "Registers → cache → main memory → nonvolatile secondary storage (SSD/HDD) → tertiary/offline storage. Each step down is larger, slower, and cheaper per bit. A higher level is never cheaper per bit than the level below it. That is why the sample statement about cost per bit is true.",
      },
      {
        type: "def",
        term: "Cache",
        text: "A smaller, faster copy of data that lives in a slower level. The idea is used for CPU caches, the TLB, buffer caches, and disk caches. A cache hit avoids the slow path.",
      },
      {
        type: "def",
        term: "Cache coherence",
        text: "On a multiprocessor, each core may cache the same memory line. Hardware (or software) must keep those copies consistent. DMA has the same problem: a device writing RAM can make a CPU cache stale.",
      },
      {
        type: "table",
        caption: "Three ways to move I/O data",
        headers: ["Method", "Who moves the bytes", "CPU cost"],
        rows: [
          ["Programmed I/O", "CPU polls the device and copies each word", "CPU is busy the whole transfer"],
          ["Interrupt-driven I/O", "Device interrupts; CPU still copies each word", "CPU is free between bytes, but interrupt overhead is high"],
          ["DMA", "Controller copies the block to RAM, then interrupts once", "One interrupt per block"],
        ],
      },
      {
        type: "def",
        term: "Direct memory access (DMA)",
        text: "A device controller transfers a block between the device and main memory without the CPU copying each byte. The CPU is interrupted once when the block finishes. “Without using any interrupts” is false: the completion interrupt is how the kernel learns the transfer is done.",
      },
      {
        type: "def",
        term: "Bootstrap",
        text: "Firmware in ROM (BIOS or UEFI) runs at power-on, finds a boot loader on disk, and the boot loader loads the kernel. The kernel then starts the first process (init or systemd).",
      },
    ],
  },
  {
    id: "traps",
    title: "Exam traps and misconceptions",
    blocks: [
      {
        type: "trap",
        title: "Interrupt versus trap",
        text: "An interrupt is usually asynchronous and comes from a device or the timer. A trap is synchronous: it is caused by the instruction that is executing (system call, fault, illegal opcode). Both transfer control to the kernel. A system call is a trap, not a hardware interrupt.",
      },
      {
        type: "trap",
        title: "Multiprogramming is not multiprocessing",
        text: "Multiprogramming means several processes are in memory so the CPU can switch when one waits. It works on a single CPU. Multiprocessing means multiple CPUs or cores. You can have either one without the other.",
      },
      {
        type: "trap",
        title: "User mode cannot set the mode bit to kernel",
        text: "The only legal way into kernel mode is a trap or interrupt. An instruction that tries to raise privilege from user mode is itself privileged and faults. Returning to user mode is done by the kernel.",
      },
      {
        type: "trap",
        title: "A cache is a principle, not only the CPU cache",
        text: "If a question says 'caching', it may mean the TLB, the file buffer cache, or a copy of a disk block in RAM. The exam point is hit versus miss and coherence, not a specific chip.",
      },
      {
        type: "trap",
        title: "The OS is not 'everything that shipped with the computer'",
        text: "Compilers, shells, and browsers are system or application programs. They run in user mode and enter the kernel only through system calls. In this course, 'the operating system' means the kernel.",
      },
    ],
  },
]

export const ch2: Section[] = [
  {
    id: "services",
    title: "Services and the user view",
    blocks: [
      {
        type: "intuition",
        text: "Users do not call the kernel directly in daily life. They talk to a shell, a GUI, or a touch interface. Those programs call libraries. Libraries make system calls. The kernel is the bottom of that stack, and it is the only layer that is allowed to touch the devices.",
      },
      {
        type: "def",
        term: "OS services",
        text: "User-facing: user interface, program execution, I/O, file-system manipulation, communication, error detection. System-facing: resource allocation, accounting, protection, and security.",
      },
      {
        type: "def",
        term: "Command interpreter (shell)",
        text: "A system program that reads commands and starts other programs. On Unix it is a user-level process (bash, zsh), not part of the kernel. Deleting the shell does not delete the kernel.",
      },
      {
        type: "def",
        term: "System program",
        text: "A program shipped to make the system useful (shell, compiler, linker, daemon) that is not the kernel. It runs in user mode.",
      },
      {
        type: "table",
        caption: "Interfaces, from the outside in",
        headers: ["Layer", "Example", "Runs in"],
        rows: [
          ["GUI / CLI", "GNOME, bash", "User mode"],
          ["API", "POSIX, Win32, Java API", "User-mode library"],
          ["System-call interface", "read, write, fork numbers", "Trap into kernel"],
          ["Kernel", "scheduler, file system, drivers", "Kernel mode"],
        ],
      },
    ],
  },
  {
    id: "syscalls",
    title: "System calls and APIs",
    blocks: [
      {
        type: "intuition",
        text: "printf is not a system call. It formats a string in your process and then, eventually, calls write. write in the C library is a thin wrapper around the write system call. One library function can make zero, one, or several system calls.",
      },
      {
        type: "def",
        term: "API",
        text: "A function signature the programmer calls, such as POSIX read() or Win32 CreateProcess(). The API is specified so source code can be portable. The API is implemented by a user-mode library.",
      },
      {
        type: "def",
        term: "System-call interface",
        text: "The numbered entry points of one kernel. Linux, Windows, and macOS do not share system-call numbers. The POSIX library on each system translates the portable API into that kernel's calls.",
      },
      {
        type: "list",
        items: [
          "Process control: fork, exec, exit, wait, kill.",
          "File management: open, read, write, close, stat.",
          "Device management: ioctl, read, write on device files.",
          "Information maintenance: getpid, time, sysinfo.",
          "Communication: pipe, socket, shmget, mmap.",
          "Protection: chmod, umask, setuid.",
        ],
      },
      {
        type: "h",
        text: "How arguments cross the boundary",
      },
      {
        type: "table",
        caption: "Parameter passing",
        headers: ["Method", "How it works", "Limit"],
        rows: [
          ["Registers", "Put the arguments in registers the kernel reads", "Only a few arguments fit"],
          ["Memory block", "Put arguments in a struct; pass its address in a register", "Kernel must copy from the user pointer safely"],
          ["Stack", "Push arguments; kernel pops them", "Depends on the calling convention"],
        ],
      },
      {
        type: "p",
        text: "The kernel must never trust a user pointer. It copies or checks the range before using it. Passing a bad address is a common way system calls return EFAULT rather than crashing the machine.",
      },
    ],
  },
  {
    id: "structures",
    title: "Kernel structures",
    blocks: [
      {
        type: "intuition",
        text: "Once the kernel is more than a boot loader, someone has to decide how the pieces talk. Put everything in one address space and it is fast and fragile. Split it into user-mode servers and it is cleaner and slower. Real systems steal from both.",
      },
      {
        type: "table",
        caption: "Structures you must be able to compare",
        headers: ["Structure", "Idea", "Strength", "Cost"],
        rows: [
          ["Monolithic", "All kernel services in one address space", "Fast calls, direct data sharing", "A bug in a driver can take down the system"],
          ["Layered", "Layer n may call only layer n−1", "Easier to debug and verify", "Crossing layers costs time; choosing the layers is hard"],
          ["Microkernel", "Tiny kernel: IPC, scheduling, memory. Drivers and file systems in user space", "Fault isolation", "Message passing is slower than a function call"],
          ["Modular", "Monolithic core plus loadable kernel modules", "Load drivers on demand without a reboot", "Modules still run in kernel mode"],
          ["Hybrid", "Microkernel ideas plus a large kernel server (macOS: Mach + BSD; Windows has a similar mix)", "Practical compromise", "The picture on the exam is never perfectly pure"],
        ],
      },
      {
        type: "def",
        term: "Loadable kernel module",
        text: "An object file linked into the kernel at run time. Linux uses modules for device drivers and file systems. The module runs with kernel privilege. This is not a microkernel: there is no user-mode server and no message-passing boundary.",
      },
      {
        type: "def",
        term: "Policy versus mechanism",
        text: "Mechanism is how something is done (a scheduling queue, a page-table entry). Policy is which decision is made (round robin versus SJF, local versus global replacement). A flexible kernel separates them so the policy can change without rewriting the mechanism.",
      },
    ],
  },
  {
    id: "build-boot",
    title: "Building a program and booting",
    blocks: [
      {
        type: "intuition",
        text: "A C program is not a process. The compiler makes object files, the linker glues them to libraries and assigns addresses, and the loader places the result in memory and jumps to main. The OS is involved at the end of that chain, and again every time the program traps.",
      },
      {
        type: "def",
        term: "Linker",
        text: "Combines object files and libraries into an executable, resolving external symbols. Static linking copies library code in. Dynamic linking leaves a stub and the shared library is mapped at run time.",
      },
      {
        type: "def",
        term: "Loader",
        text: "The part of the OS (or the runtime) that places an executable in memory, sets up the stack and arguments, and transfers control to the entry point.",
      },
      {
        type: "def",
        term: "Dynamically linked library",
        text: "A shared library mapped into many processes. One physical copy of printf can serve every process. The stub in the executable transfers to the real routine on the first call.",
      },
      {
        type: "def",
        term: "ABI",
        text: "Application binary interface: register use, calling convention, object format, and system-call numbers. Source that uses POSIX can be recompiled across systems. A binary generally cannot, because the ABI differs.",
      },
      {
        type: "list",
        items: [
          "Firmware (BIOS/UEFI) in ROM initializes hardware and finds a boot device.",
          "The boot loader is loaded from a fixed place on that device.",
          "The boot loader loads the kernel into memory and jumps to it.",
          "The kernel initializes subsystems and creates the first user process.",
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
        title: "API is not the system call",
        text: "POSIX read is an API. The system call is the trap the library makes. A question that says 'the read system call formats a string' has confused printf, the library, and the kernel.",
      },
      {
        type: "trap",
        title: "Microkernel isolation is not free",
        text: "Moving the file system to user space means every read is a message to a server and a reply. That overhead is the reason hybrid kernels pulled performance-critical services back into the kernel.",
      },
      {
        type: "trap",
        title: "Linux is monolithic and modular",
        text: "Loadable modules do not make Linux a microkernel. Modules execute in kernel mode. A microkernel runs those services in user mode and talks to them by message passing.",
      },
      {
        type: "trap",
        title: "The shell is not in the kernel",
        text: "Changing your shell does not change the system-call interface. The shell is a system program. fork and exec are what it uses to start the command you typed.",
      },
      {
        type: "trap",
        title: "Applications are OS-specific at the binary level",
        text: "They depend on the system-call interface and the ABI, not only on the CPU. The same x86-64 chip runs Linux and Windows binaries that are not interchangeable.",
      },
    ],
  },
]

export const ch3: Section[] = [
  {
    id: "concept",
    title: "Process concept and the PCB",
    blocks: [
      {
        type: "intuition",
        text: "A program is a passive file. A process is a program in execution: the code, the current instruction, the registers, the stack, the heap, and the open files. Two processes can run the same program and still be different processes, because each has its own program counter and address space.",
      },
      {
        type: "def",
        term: "Process",
        text: "A program in execution. It is the unit of resource ownership and, until threads show up in Chapter 4, the unit of scheduling.",
      },
      {
        type: "def",
        term: "Process control block (PCB)",
        text: "The kernel record for one process: state, program counter, CPU registers, scheduling information, memory-management information, accounting, open-file list, and I/O status. A context switch saves one PCB and restores another.",
      },
      {
        type: "def",
        term: "Process state",
        text: "New (being created), ready (waiting only for the CPU), running (instructions are executing on a CPU), waiting (blocked for an event such as I/O), terminated (finished, PCB not yet fully reaped).",
      },
      {
        type: "p",
        text: "On one CPU there is at most one running process. Many processes may be ready or waiting. A process moves from running to waiting when it asks for I/O or waits on a child. It moves from running to ready when a timer interrupt preempts it. It moves from waiting to ready when the event arrives. It does not jump from waiting straight to running.",
      },
      {
        type: "table",
        caption: "What lives where",
        headers: ["Piece", "Shared by threads of one process?", "Saved on a context switch?"],
        rows: [
          ["Code (text)", "Yes, once threads exist", "No, it stays in memory"],
          ["Global data and heap", "Yes", "No"],
          ["Program counter and registers", "No, each thread has its own", "Yes"],
          ["Stack", "No, each thread has its own", "The pointer is part of the saved context"],
          ["Open files", "Yes", "The table is in the PCB, not in registers"],
        ],
      },
    ],
  },
  {
    id: "schedulers",
    title: "Queues, schedulers, and context switches",
    blocks: [
      {
        type: "intuition",
        text: "Processes spend their lives on queues. The ready queue is everyone who could run right now. Each device has a wait queue. The scheduler's only cleverness is which ready process it picks. Moving between them is bookkeeping, and the bookkeeping is not free.",
      },
      {
        type: "def",
        term: "Long-term scheduler (job scheduler)",
        text: "Selects which jobs are admitted into memory. It controls the degree of multiprogramming. It should mix CPU-bound and I/O-bound jobs. It runs infrequently.",
      },
      {
        type: "def",
        term: "Short-term scheduler (CPU scheduler)",
        text: "Selects which ready process runs next. It runs on every millisecond-scale decision, so it must be fast.",
      },
      {
        type: "def",
        term: "Medium-term scheduler",
        text: "Swaps a process out of memory and later swaps it back. This reduces the degree of multiprogramming when memory is tight. It is the ancestor of demand paging's swapper.",
      },
      {
        type: "def",
        term: "Degree of multiprogramming",
        text: "The number of processes currently in memory.",
      },
      {
        type: "def",
        term: "Context switch",
        text: "Saving the CPU state of the current process into its PCB and restoring the state of the next process. It is pure overhead: no user instruction runs during it. Cache and TLB pollution make it more expensive than the register save alone.",
      },
      {
        type: "def",
        term: "CPU-bound versus I/O-bound",
        text: "A CPU-bound process spends most of its time computing and rarely blocks. An I/O-bound process has short CPU bursts and spends most of its time waiting. I/O-bound processes want the CPU often, but only briefly.",
      },
    ],
  },
  {
    id: "fork",
    title: "fork, exec, wait, zombies",
    blocks: [
      {
        type: "intuition",
        text: "Unix creates processes by cloning. fork makes a child that is a copy of the parent and returns twice: 0 in the child, the child's pid in the parent. exec throws the child's program away and loads a new one into the same process. The pid does not change across exec.",
      },
      {
        type: "code",
        lang: "c",
        caption: "The pattern every shell uses",
        code: `pid_t pid = fork();
if (pid < 0) {
    /* parent: fork failed, no child exists */
} else if (pid == 0) {
    /* child: replace this program */
    execlp("ls", "ls", "-l", (char *)NULL);
    /* reached only if exec fails */
    _exit(127);
} else {
    /* parent: pid is the child */
    int status;
    waitpid(pid, &status, 0);
}`,
      },
      {
        type: "def",
        term: "fork",
        text: "Creates a new process by duplicating the caller. The child receives a copy of the address space (often implemented copy-on-write). Both continue after the fork. Return value is 0 in the child and the child's pid in the parent. Returns −1 to the parent on failure.",
      },
      {
        type: "def",
        term: "exec",
        text: "Replaces the current process image with a new program. Open file descriptors marked close-on-exec are closed; others survive. On success exec does not return. The pid is unchanged.",
      },
      {
        type: "def",
        term: "wait / waitpid",
        text: "The parent blocks (or polls) until a child terminates, then collects the child's exit status. That collection is what removes a zombie.",
      },
      {
        type: "def",
        term: "Zombie",
        text: "A terminated process whose parent has not yet waited. The PCB stays so the parent can read the exit status. Zombies occupy a pid and a PCB, not a full address space.",
      },
      {
        type: "def",
        term: "Orphan",
        text: "A process whose parent terminated first. It is reparented to init (pid 1) or a subreaper. init waits on it, so orphans do not stay zombies.",
      },
      {
        type: "def",
        term: "Copy-on-write",
        text: "After fork, parent and child share physical pages marked read-only. A write traps, and the kernel copies only that page. This makes fork cheap when the child immediately execs.",
      },
    ],
  },
  {
    id: "ipc",
    title: "Interprocess communication",
    blocks: [
      {
        type: "intuition",
        text: "Processes do not share memory by default. That isolation is the point of a process. When they need to cooperate, they either ask the kernel to map the same physical pages into both address spaces, or they send messages the kernel copies. Shared memory is fast after setup and needs synchronization. Messages are slower and easier to reason about.",
      },
      {
        type: "table",
        caption: "Shared memory versus message passing",
        headers: ["", "Shared memory", "Message passing"],
        rows: [
          ["Setup", "System calls to create and attach a region", "System calls to create a mailbox, pipe, or socket"],
          ["Steady state", "Processes read and write RAM; kernel is off the path", "Every send/receive enters the kernel"],
          ["Synchronization", "The processes must provide it", "The kernel's buffer provides some of it"],
          ["Address spaces", "Still separate, plus one shared region", "Fully separate"],
        ],
      },
      {
        type: "def",
        term: "Direct communication",
        text: "Each message names the recipient or sender process. The link is between exactly two processes, and it is established automatically for every pair that wants to communicate. The processes must know each other’s identity.",
      },
      {
        type: "def",
        term: "Indirect communication",
        text: "Messages go to a mailbox (port). Many processes may send or receive. A link exists only when the processes share that mailbox. It is not established automatically just because a process sends or receives. That automatic rule belongs to direct communication.",
      },
      {
        type: "def",
        term: "Blocking (synchronous) send or receive",
        text: "The caller does not return until the operation completes: a blocking send waits until the message is received or buffered as specified; a blocking receive waits until a message is available.",
      },
      {
        type: "def",
        term: "Buffering",
        text: "Zero capacity: the sender blocks until the receiver takes the message (rendezvous). Bounded: a fixed queue, sender blocks when it is full. Unbounded: the sender theoretically never blocks on a full buffer (the OS will, in practice, run out of memory).",
      },
      {
        type: "def",
        term: "Pipe",
        text: "A one-way byte stream. An ordinary pipe connects parent and child after fork (they inherit both ends). A named pipe (FIFO) has a directory entry and can connect unrelated processes.",
      },
      {
        type: "def",
        term: "Producer-consumer problem",
        text: "A producer writes items into a buffer; a consumer removes them. The counter of items is a shared variable. Updating it with a non-atomic read-modify-write is a race: both sides can read the same count and one update is lost.",
      },
      {
        type: "code",
        lang: "c",
        caption: "The race on a shared counter. Both statements compile to a load, an add, and a store.",
        code: `/* producer */          /* consumer */
count++;                 count--;
/* After one of each, count can be unchanged, +1, or -1. */`,
      },
    ],
  },
  {
    id: "traps",
    title: "Exam traps and misconceptions",
    blocks: [
      {
        type: "trap",
        title: "fork returns twice",
        text: "It returns once in the parent and once in the child. They do not share a program counter after that. Checking pid == 0 is how you tell which copy you are. If you forget the check, both parent and child run the same code, and you get two shells or two infinite loops.",
      },
      {
        type: "trap",
        title: "exec does not create a process",
        text: "exec keeps the pid, the PCB, and (unless close-on-exec) the file descriptors. It replaces the address space. fork creates the process. The pair fork-then-exec is two steps, and questions love to swap them.",
      },
      {
        type: "trap",
        title: "A zombie is not an orphan",
        text: "A zombie still has a living parent who has not waited. An orphan has a dead parent and has been adopted by init, who will wait. Orphans do not accumulate. Zombies do, until the parent waits or itself dies.",
      },
      {
        type: "trap",
        title: "Waiting is not the ready queue",
        text: "A process blocked for disk I/O is waiting, not ready. It cannot be selected by the CPU scheduler. When the I/O interrupt arrives it becomes ready, and only then can it run.",
      },
      {
        type: "trap",
        title: "Context switch time is overhead",
        text: "It does not count as useful work in CPU utilization of user programs. Saving registers is the visible part. The expensive part is often the cold cache and TLB afterward.",
      },
      {
        type: "trap",
        title: "Shared memory still needs Chapter 6",
        text: "The kernel will happily map the same frame into two processes. It will not automatically make count++ atomic. Cooperation requires synchronization, which is why the producer-consumer example comes back with semaphores.",
      },
    ],
  },
]

export const ch4: Section[] = [
  {
    id: "why-threads",
    title: "Threads versus processes",
    blocks: [
      {
        type: "intuition",
        text: "A process is expensive because it owns an address space. A thread is a second stream of instructions inside that address space: its own program counter, registers, and stack, and almost nothing else. Creating one is closer to allocating a stack than to cloning a process. The price is that a bug in one thread can corrupt the heap every thread uses.",
      },
      {
        type: "def",
        term: "Thread",
        text: "The unit of CPU scheduling inside a process. It has a thread id, program counter, register set, and stack. It shares the code, data, heap, and open files of its process.",
      },
      {
        type: "list",
        items: [
          "Responsiveness: a slow operation on one thread does not freeze the others.",
          "Resource sharing: threads share the address space by default, so no IPC setup is required.",
          "Economy: creating and switching threads is cheaper than creating and switching processes.",
          "Scalability: different threads of one process can run on different cores at the same time, if the threads are kernel threads.",
        ],
      },
      {
        type: "def",
        term: "User thread",
        text: "A thread the thread library schedules in user mode, often without the kernel knowing. A blocking system call blocks the whole process if the kernel sees only one kernel thread.",
      },
      {
        type: "def",
        term: "Kernel thread",
        text: "A thread the kernel schedules. The kernel can put different kernel threads of the same process on different cores, and a block in one does not have to block the others.",
      },
    ],
  },
  {
    id: "models",
    title: "Multithreading models",
    blocks: [
      {
        type: "table",
        caption: "How user threads map onto kernel threads",
        headers: ["Model", "Mapping", "Parallel on several cores?", "Blocking system call"],
        rows: [
          ["Many-to-one", "Many user threads, one kernel thread", "No", "Blocks every thread in the process"],
          ["One-to-one", "Each user thread is a kernel thread", "Yes", "Blocks only that thread"],
          ["Many-to-many", "Many user threads multiplexed onto a smaller set of kernel threads", "Yes, up to the number of kernel threads", "A blocked kernel thread does not have to block all user threads"],
          ["Two-level", "Many-to-many plus the option to bind a user thread to a kernel thread", "Yes", "Same idea, with a bound escape hatch"],
        ],
      },
      {
        type: "p",
        text: "Modern POSIX threads on Linux (NPTL) are one-to-one. Windows user threads are one-to-one. Many-to-one is mostly historical (old green threads) but it is still the answer to 'why can't this thread library use two cores?'",
      },
      {
        type: "def",
        term: "Thread pool",
        text: "A fixed set of threads that wait for work items. Creating a thread per request is slower and can exhaust memory if requests arrive faster than threads finish. The pool bounds concurrency.",
      },
      {
        type: "def",
        term: "Implicit threading",
        text: "The runtime or compiler creates threads for you: thread pools, OpenMP parallel loops, grand-central-dispatch style queues, fork-join tasks. You still have to know the data races did not go away.",
      },
    ],
  },
  {
    id: "issues",
    title: "Threading issues that show up on exams",
    blocks: [
      {
        type: "def",
        term: "fork and threads",
        text: "POSIX fork duplicates only the calling thread, not the other threads. Mutexes those other threads held are left locked forever in the child, because the owners were not copied. A multithreaded program should exec immediately after fork, or use pthread_atfork.",
      },
      {
        type: "def",
        term: "Signal handling",
        text: "A synchronous signal (SIGFPE, SIGSEGV caused by this thread) is delivered to the thread that caused it. An asynchronous signal (SIGINT) is delivered to some thread in the process that has not masked it. Threads can block signals with pthread_sigmask.",
      },
      {
        type: "def",
        term: "Thread cancellation",
        text: "Asynchronous cancellation kills the target at once and can leave a mutex locked or a data structure half updated. Deferred cancellation waits until the target reaches a cancellation point (most blocking pthread and I/O calls). Deferred is the POSIX default and the one you want.",
      },
      {
        type: "def",
        term: "Thread-local storage",
        text: "Per-thread global data, used when a library needs something like errno: one logical variable, a separate value in each thread. It is not the stack, and it is not shared.",
      },
    ],
  },
  {
    id: "pthreads-api",
    title: "POSIX threads API",
    blocks: [
      {
        type: "intuition",
        text: "Almost every pthread call returns 0 on success and a positive error number on failure. They do not set errno unless the man page says so. Ignoring the return value is how lost wakeups and silent deadlocks survive until the lab test.",
      },
      {
        type: "code",
        lang: "c",
        caption: "Create, pass an argument by value, and join",
        code: `void *worker(void *arg) {
    intptr_t id = (intptr_t)arg;   /* value, not a pointer into the parent */
    printf("thread %ld\\n", (long)id);
    return NULL;
}

pthread_t tid;
for (intptr_t i = 0; i < n; i++) {
    pthread_create(&tid, NULL, worker, (void *)i);
}
/* joining the last tid only waits for the last create.
   Store every tid if you need to join all of them. */`,
      },
      {
        type: "def",
        term: "pthread_create",
        text: "Starts a thread running a function void *(*)(void *). The argument pointer is passed through unchanged. The new thread is joinable unless you set PTHREAD_CREATE_DETACHED or later call pthread_detach.",
      },
      {
        type: "def",
        term: "pthread_join",
        text: "Waits until a joinable thread exits and optionally collects its return pointer. Joining frees the thread's kernel resources. Joining a detached thread, or joining the same thread twice, is an error.",
      },
      {
        type: "def",
        term: "pthread_detach",
        text: "Marks the thread so its resources are freed automatically on exit. Nobody will join it. Use this for fire-and-forget work, not when you need the result.",
      },
      {
        type: "def",
        term: "pthread_mutex",
        text: "A lock with ownership. Only the thread that locked it may unlock it. An explicitly normal, non-robust mutex deadlocks if the owner locks it again. Always unlock on every path, including errors. Do not hold it across sleep, I/O, or a wait that needs another thread to lock the same mutex.",
      },
      {
        type: "code",
        lang: "c",
        caption: "The only correct shape of a condition wait",
        code: `pthread_mutex_lock(&m);
while (!predicate)
    pthread_cond_wait(&c, &m);   /* atomically unlocks m, waits, re-locks m */
/* predicate is true and we hold m */
pthread_mutex_unlock(&m);`,
      },
      {
        type: "def",
        term: "pthread_cond_wait",
        text: "Must be called with the mutex locked. It atomically releases the mutex and suspends the caller, so a signal cannot sneak in between the unlock and the wait. On return, the mutex is locked again. The return does not mean the predicate is true.",
      },
      {
        type: "def",
        term: "Spurious wakeup",
        text: "pthread_cond_wait can return even though nobody signaled, and a signal can be delivered to a thread that then finds the predicate false because another waiter took the resource. The wait must be in a while loop that rechecks the predicate, not an if.",
      },
      {
        type: "def",
        term: "pthread_cond_signal versus broadcast",
        text: "signal wakes at least one waiter (in practice, one). broadcast wakes all of them. Use broadcast when different waiters are waiting for different predicates on the same condition variable, or when every waiter needs to see the new state. A signal with no waiter is discarded. It is not stored.",
      },
      {
        type: "def",
        term: "pthread_cond_timedwait",
        text: "Like cond_wait, but also returns when an absolute time (timespec) is reached, with ETIMEDOUT. You still recheck the predicate. The alarm thread uses this so it can sleep until the next alarm and still be woken early.",
      },
    ],
  },
  {
    id: "alarm",
    title: "alarm_thread, alarm_mutex, and alarm_cond",
    blocks: [
      {
        type: "intuition",
        text: "Lab Test 2 walks the same program through three designs. First, one thread per alarm request. Then one long-lived alarm thread and a mutex-protected list, which sleeps too deeply and fires early alarms late. Then a condition variable so inserting a sooner alarm wakes the sleeper. The exam question is almost never 'write the whole file'. It is 'what is wrong with this version' or 'why did this alarm print late'.",
      },
      {
        type: "h",
        text: "alarm_thread: one pthread per request",
      },
      {
        type: "p",
        text: "The main thread reads a line, seconds plus a message, and creates a thread that sleeps for that many seconds and then prints. Simple, and it has three classic bugs: the message buffer is reused for the next line, the thread id is overwritten so you cannot join, and nothing bounds how many threads a fast typist creates.",
      },
      {
        type: "code",
        lang: "c",
        caption: "The bug. Every thread receives the same pointer, and main keeps writing into it.",
        code: `char line[128];
while (fgets(line, sizeof line, stdin)) {
    pthread_t tid;
    /* line will be overwritten, and tid is lost */
    pthread_create(&tid, NULL, alarm_thread, line);
}`,
      },
      {
        type: "p",
        text: "The fix is to copy the message into storage the thread owns (malloc, or a struct passed by pointer that the thread frees) and to pass the delay as a value. Either detach the thread or keep the pthread_t values and join them.",
      },
      {
        type: "h",
        text: "alarm_mutex: one sleeper, a sorted list, a mutex",
      },
      {
        type: "p",
        text: "A single alarm thread owns the list. Main locks the mutex, inserts the new request in order of absolute expiration time, and unlocks. The alarm thread locks, looks at the head, copies the expiration, unlocks, and sleeps until that time. Sleeping while holding the mutex is wrong: main could not insert. Unlocking and then sleeping is required, and it creates the lab's real bug.",
      },
      {
        type: "p",
        text: "Suppose the head expires at t = 10 and the thread sleeps until then. At t = 1 the user inserts an alarm for t = 3. The list is correct, but the sleeper is inside sleep and will not look at the list until t = 10. The t = 3 alarm fires seven seconds late. The mutex protected the list. It did not provide a way to interrupt the sleep.",
      },
      {
        type: "h",
        text: "alarm_cond: timed wait plus signal",
      },
      {
        type: "p",
        text: "Replace sleep with pthread_cond_timedwait on the expiration of the current head. timedwait is called with the mutex held, atomically drops the mutex while waiting, and re-locks it before returning. When main inserts a new head that expires sooner, it pthread_cond_signal's the condition variable before unlocking. The alarm thread wakes, sees that it is not yet time to print (or that a different request is now the head), and computes a new timeout. The while loop is mandatory.",
      },
      {
        type: "code",
        lang: "c",
        caption: "Skeleton of the two sides. This is the pattern, not a paste-in of the lab file.",
        code: `/* alarm thread, mutex already locked */
while (list == NULL)
    pthread_cond_wait(&cond, &mutex);
struct timespec when = absolute_time(list->expire);
int rc = pthread_cond_timedwait(&cond, &mutex, &when);
/* always recheck: timeout, signal, or spurious wakeup */
while (list != NULL && list->expire <= time(NULL)) {
    Alarm *a = list;
    list = list->next;
    pthread_mutex_unlock(&mutex);
    display(a);                 /* do not hold the mutex while printing */
    free(a);
    pthread_mutex_lock(&mutex);
}

/* main, after inserting a sooner head */
pthread_cond_signal(&cond);
pthread_mutex_unlock(&mutex);`,
      },
      {
        type: "list",
        items: [
          "The mutex protects the list. The condition variable is only the wakeup.",
          "Update the predicate under the mutex. Signaling while holding that mutex is a simple convention. POSIX can also allow signaling after unlocking.",
          "A signal issued when the alarm thread is not waiting is lost. The list itself is the memory. On the next loop the thread must look at the list, not at the fact that a signal happened.",
          "Display and free outside the lock if the work is slow, but only after you have unlinked the node so nobody else can see it.",
        ],
      },
    ],
  },
  {
    id: "bug-catalog",
    title: "Common C and pthread bugs",
    blocks: [
      {
        type: "table",
        caption: "Bugs the lab and the exam both like",
        headers: ["Bug", "What you see", "Fix"],
        rows: [
          ["Passing &i from a for-loop", "Every thread prints the last index, or a garbage index", "Pass (void *)(intptr_t)i, or malloc a copy"],
          ["Passing a stack buffer that the parent reuses", "Messages come out scrambled or empty", "malloc and copy the string; the thread frees it"],
          ["Joinable thread never joined", "Resource leak; the thread becomes a zombie thread", "pthread_join or pthread_detach"],
          ["pthread_join on a detached thread", "Join returns EINVAL", "Pick one: joinable or detached"],
          ["Missing unlock on an error return", "Later lockers block forever", "One unlock on every path, or pthread_cleanup_push"],
          ["Locking a normal mutex twice", "The thread deadlocks with itself", "Don't; or use a recursive mutex only if you truly need it"],
          ["if (predicate) wait instead of while", "You proceed when the predicate is false", "while (!predicate) pthread_cond_wait(...)"],
          ["cond_wait without holding the mutex", "Undefined; often an immediate error", "Lock, then while-wait"],
          ["sleep while holding the mutex", "The thread that should insert or signal cannot get the lock", "Drop the mutex before sleeping; use a timed wait if you must wake early"],
          ["cond_signal used as a stored event", "The wakeup is lost if nobody is in wait yet", "Keep the real state in a variable under the mutex. Use a semaphore if the event must stick"],
          ["Unlocking a mutex you do not own", "Undefined behavior", "Only the locker unlocks"],
          ["Sharing errno carelessly across threads", "You are fine: errno is thread-local", "Do not 'fix' it by making a global errno"],
        ],
      },
      {
        type: "trap",
        title: "A data race is undefined even if the lab 'usually works'",
        text: "Two threads writing the alarm list with no mutex is a data race. It might pass a demo and fail the test. 'It printed the right message once' is not a synchronization argument.",
      },
    ],
  },
  {
    id: "traps",
    title: "Exam traps and misconceptions",
    blocks: [
      {
        type: "trap",
        title: "Threads share the heap",
        text: "They do not share stacks or registers. A local variable in main is not shared unless you pass its address, and passing its address is exactly the bug when main then returns or reuses the variable.",
      },
      {
        type: "trap",
        title: "One-to-one is what Linux pthreads are",
        text: "If a question says 'this user-level thread library blocks all threads on one read', the model is many-to-one. Do not pick that answer for NPTL or for the lab, where each pthread_create is a kernel thread.",
      },
      {
        type: "trap",
        title: "Condition-variable signal is not a semaphore V",
        text: "V on a semaphore adds one and a later P will succeed. pthread_cond_signal with no waiter does nothing. The predicate variable (the list, the count, the flag) is what remembers the event.",
      },
      {
        type: "trap",
        title: "alarm_mutex is not 'wrong because it uses sleep'",
        text: "Sleeping is fine. Sleeping while holding the mutex stalls the inserter. Sleeping without a way to be woken makes an earlier alarm late. Those are two different bugs. alarm_cond fixes the second one.",
      },
      {
        type: "trap",
        title: "fork copies one thread",
        text: "Students who learned fork in Chapter 3 sometimes say the child has every thread. POSIX says only the calling thread exists in the child. Locks held by the others stay locked.",
      },
    ],
  },
]
