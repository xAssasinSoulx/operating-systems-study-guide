import { BookOpen, Flame, Menu, Moon, Search, Sun } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useProgress } from "../lib/progress"
import { SearchDialog } from "./SearchDialog"

const links = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/review", label: "Final review", end: false },
  { to: "/study", label: "Study", end: false },
  { to: "/quiz", label: "Quiz", end: false },
  { to: "/exam", label: "Exam", end: false },
  { to: "/cards", label: "Cards", end: false },
  { to: "/labs", label: "Labs", end: false },
  { to: "/formulas", label: "Formulas", end: false },
]

export function Shell({ children }: { children: ReactNode }) {
  const { state, level, setTheme } = useProgress()
  const { pathname } = useLocation()
  useEffect(() => {
    if (!pathname.startsWith("/study/") || pathname.split("/").length < 4) window.scrollTo(0, 0)
  }, [pathname])
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      if ((event.key === "/" && !typing) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div className="min-h-svh">
      <a href="#content" onClick={(event) => { event.preventDefault(); document.getElementById("content")?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setMenu((v) => !v)}>
            <Menu />
          </Button>
          <NavLink to="/" className="flex items-center gap-2 font-heading text-lg">
            <BookOpen className="size-5 text-primary" />
            <span>OS Study Guide</span>
          </NavLink>
          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Primary">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                    isActive && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="hidden items-center gap-1 rounded-full border px-2 py-1 text-xs sm:flex" title={`${state.xp} XP`}>
              <Flame className="size-3.5 text-primary" />
              Lv {level.level}
              {state.streak > 0 ? <span className="text-muted-foreground">· {state.streak}d</span> : null}
            </span>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label="Search">
              <Search />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border px-1 text-[10px] lg:inline">/</kbd>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={state.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setTheme(state.theme === "dark" ? "light" : "dark")}
            >
              {state.theme === "dark" ? <Sun /> : <Moon />}
            </Button>
          </div>
        </div>
        {menu ? (
          <nav className="grid gap-1 border-t px-3 py-2 lg:hidden" aria-label="Mobile">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMenu(false)}
                className={({ isActive }) =>
                  cn("rounded-lg px-3 py-2 text-sm", isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted")
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        ) : null}
      </header>
      <main tabIndex={-1} id="content" className="mx-auto max-w-6xl px-4 py-6 pb-16">
        {children}
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        EECS 3221 study notes are an original synthesis of Silberschatz, Galvin, and Gagne, Operating System Concepts,
        10th ed., aligned to the Fall 2026 module list. They are not a copy of the textbook or the lecture slides.
      </footer>
      <SearchDialog open={open} onOpenChange={setOpen} />
    </div>
  )
}
