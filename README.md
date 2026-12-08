# Operating Systems Study Guide

Interactive study guide for York University **LE/EECS 3221 B (Operating System Fundamentals, Fall 2026, Prof. Jia Xu)**. The final exam is **17 December 2026** and is worth **60%** of the course. Official coverage is OSC 10th edition chapters 1–7 and 9–10, plus lectures through Monday 7 December 2026. Chapter 8 and file systems are not on the final.

The guide covers the eleven modules from the course outline, grounded in Silberschatz, Galvin, and Gagne, *Operating System Concepts*, 10th edition:

1. Chapter 1 — Introduction
2. Chapter 2 — Operating-System Structures
3. Chapter 3 — Processes
4. Chapter 4 — Threads, concurrency, and the POSIX `alarm_thread` / `alarm_mutex` / `alarm_cond` patterns
5. Chapter 5 — CPU Scheduling
6. Chapter 6 — Synchronization Tools
7. Chapter 7 — Synchronization Examples
8. Chapter 8 — Deadlocks (**Textbook Bonus**: OSC, not a separate eClass slide deck)
9. Chapter 9 — Main Memory (course module 8)
10. Chapter 10 — Virtual Memory (course module 9)
11. Chapters 13 and 14 — File-System Interface and Implementation (**Textbook Preview** for Week 12)

Notes are an original synthesis for studying. They are not a reproduction of the textbook or the lecture slides.

## What you can do

- Dashboard with the exam countdown, mastery, XP, level, and study streak
- Study notes with section mastery checkboxes
- Quiz arena (true/false, multiple choice, calculations, spot-the-bug) with explanations
- **Negative marking**: standard (+1 / 0) or penalty (+1 correct, −0.5 wrong, 0 skip)
- Timed boss-fight exam drawn across every module
- Missed-question deck that keeps wrong answers until you get them right
- Flashcards (Space to flip, arrows or buttons for again / got it)
- Search (`/` or Ctrl/Cmd+K) across chapters, definitions, formulas, and traps
- Five labs: CPU scheduling, page replacement (with Belady’s anomaly), memory and paging, the banker’s algorithm, and synchronization
- Dark and light mode
- Progress stored in `localStorage` on this browser

## Run it locally

```bash
npm install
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
