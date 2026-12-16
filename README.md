# EECS 3221 B · Operating Systems Study Guide

[Open the final review checklist](https://xassasinsoulx.github.io/operating-systems-study-guide/#/review) · [Official sample](https://xassasinsoulx.github.io/operating-systems-study-guide/#/sample) · [Timed practice](https://xassasinsoulx.github.io/operating-systems-study-guide/#/exam)

York University, Fall 2026, Prof. Jia Xu. The Section B notice covers chapters 1–7 and 9–10 of Silberschatz, Galvin and Gagne, *Operating System Concepts*, 10th edition, every slide in the corresponding decks, and lectures through Monday, December 7, 2026 inclusive.

## How to study

1. Try the 39 tasks on **Final review** without looking at the notes. Each link opens the relevant section. The checklist uses the same progress as the notes.
2. Attempt the sample and the 38-question review set. Use **Quiz** to isolate calculations, diagrams, pseudo C or any other named format.
3. Work through the labs on paper first. Start with the slide 20 schedule and the Chapter 10 reference string. Change the frame count and compare the clock bits, FIFO, LRU and OPT.
4. Take the seven-format mock. For handwritten answers enter “on paper” so the rubric appears for self-grading. Finish marking before leaving the report. Only aggregate scores and progress persist.
5. Retry missed or partially correct answers. Print the formula sheet or checklist from the browser. On flashcards, Space flips, Left requeues and Right marks a card learned.

The notice lists possible formats and allows others. The timed papers, distribution of questions, partial credit and optional penalty are practice settings. Verify the exam slot with the registrar. The dashboard retains the original December 17 countdown with an assumed 9 AM Eastern start.

## [Problem workbook](https://xassasinsoulx.github.io/operating-systems-study-guide/#/workbook)

Each chapter has three selected OSC 10th edition exercises and an original four-part challenge. The 117 individually graded parts count toward the 451-question final bank. The workbook groups them by problem, and shuffled questions repeat the setup so they stand alone. Timed mocks draw at most one part per workbook problem.

The exercise numbers refer to the supplied textbook. Prompts are paraphrased, part letters are local, and the guide adds follow-ups and original solutions. For a paper attempt, print the blank worksheet. Select **Show all solutions** before printing to include the worked key. Grades persist on this browser. Draft responses last until you leave the worksheet.

## Coverage

| Chapter | Deck pages | Practice focus |
| --- | --- | --- |
| 1 | OS-ch1, 1–56 | Trap and interrupt diagram, DMA, storage, machine organization and computing environments |
| 2 | OS-ch2, 1–22 | System-call path, file copy, OS structure, linking, boot and debugging |
| 3 | OS-ch3, 1–44 | State changes, fork/exec/wait, circular buffer, mailboxes, sockets and RPC |
| 4 | OS-ch4, 1–25 | Mapping models, parallelism, Pthreads, shared state and alarm exercises |
| 5 | OS-ch5, 1–52 | Gantt charts, priority and feedback queues, latency, RM, EDF and evaluation |
| 6 | ch6, 1–54 | Peterson, barriers, CAS, semaphores, monitor implementation and liveness |
| 7 | OS-ch7, 1–24 | Classical problems, Linux, POSIX, Java and alternative approaches |
| 9 | OS-ch9, 1–55 | Binding, allocation, paging, TLB timing, table structures and swapping |
| 10 | OS-ch10, 1–60 | Demand paging, replacement, frame demand, thrashing and kernel allocation |

The page map uses the supplied editions. The Chapter 6 file is named `ch6.pdf` locally. Check the course site for later revisions and supplement the guide with any lecture-only examples. The original study notes and exercises do not require the PDFs at runtime.

Chapter 8 and file-system chapters 13–14 remain optional. Liveness, semaphore deadlocks and dining philosophers in chapters 6–7 are still in scope. The final bank contains 451 questions and 234 flashcards. Progress is saved in localStorage on the current browser and origin.

## Run it locally

```bash
npm ci
npm test
npm run dev
```

The dev server listens on port **4179**. Production:

```bash
npm run build
npm run preview
```

The preview server listens on port **4181**.

## Deploy to GitHub Pages

The Vite `base` is `./` unless you set `VITE_BASE_PATH`. Relative asset URLs work for a project site, and routes use a hash (`/#/study/ch5`) so GitHub Pages does not need a SPA redirect.

For **`xAssasinSoulx/operating-systems-study-guide`**:

1. Push this repository to `https://github.com/xAssasinSoulx/operating-systems-study-guide`.
2. In the repo settings, open **Pages** and set the source to **GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` builds and deploys.
4. The site will be at `https://xassasinsoulx.github.io/operating-systems-study-guide/`.

To force an absolute base instead of `./`, set the workflow env `VITE_BASE_PATH` to `/operating-systems-study-guide/` (leading and trailing slashes).
