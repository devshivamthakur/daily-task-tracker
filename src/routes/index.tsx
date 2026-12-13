import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Toaster } from "sonner";

import { TaskProvider, useTasks } from "@/context/TaskContext";
import { Navbar } from "@/components/Navbar";
import { Dashboard } from "@/components/Dashboard";
import { StatsCards } from "@/components/StatsCards";
import { Toolbar } from "@/components/Toolbar";
import { TaskCard } from "@/components/TaskCard";
import { TaskModal } from "@/components/TaskModal";
import { MiniCalendar } from "@/components/MiniCalendar";
import { ActivityCard } from "@/components/ActivityCard";
import { FocusTimer } from "@/components/FocusTimer";
import { EmptyState } from "@/components/EmptyState";
import { filterTasks, isTaskCompletedForDate, sortTasks, isToday, todayISO } from "@/utils/tasks";
import type { Task } from "@/types/task";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Daily Tracker — Plan your day, keep your streak" },
      {
        name: "description",
        content:
          "A calm, local-first daily task tracker. Plan your day, build a streak and keep momentum.",
      },
      { property: "og:title", content: "Daily Tracker" },
      { property: "og:description", content: "Plan your day. Keep your streak." },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <TaskProvider>
      <Toaster position="top-right" richColors closeButton />
      <App />
    </TaskProvider>
  );
}

function App() {
  const { tasks, filter, sort, search, selectedDate } = useTasks();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const lastAllDoneRef = useRef(false);

  const visible = useMemo(
    () => sortTasks(filterTasks(tasks, filter, search, selectedDate), sort),
    [tasks, filter, search, sort, selectedDate],
  );

  useEffect(() => {
    const todays = tasks.filter((t) => !t.archived && isToday(t));
    const allDone = todays.length > 0 && todays.every((t) => isTaskCompletedForDate(t, todayISO()));
    if (allDone && !lastAllDoneRef.current) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#2f8f6b", "#7fb069", "#d98e3a", "#f2c14e"],
      });
    }
    lastAllDoneRef.current = allDone;
  }, [tasks]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (e.key === "/" && !inField) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if ((e.key === "n" || e.key === "N") && !inField && !modalOpen) {
        e.preventDefault();
        setEditing(null);
        setModalOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (t: Task) => {
    setEditing(t);
    setModalOpen(true);
  };

  const hasAnyTasks = tasks.some((t) => !t.archived);

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <Navbar onAdd={openNew} />

      <main
        id="main"
        className="mx-auto max-w-6xl space-y-4 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8"
      >
        <Dashboard />
        <StatsCards tasks={tasks} />

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-5">
          <section className="min-w-0 space-y-4">
            <Toolbar ref={searchRef} onAdd={openNew} />

            {!hasAnyTasks ? (
              <EmptyState onAdd={openNew} />
            ) : visible.length === 0 ? (
              <div className="surface-sunken px-6 py-12 text-center text-sm text-muted-foreground">
                Nothing matches these filters. Try another one.
              </div>
            ) : (
              <div className="space-y-2.5">
                <AnimatePresence mode="popLayout">
                  {visible.map((t) => (
                    <TaskCard key={t.id} task={t} onEdit={handleEdit} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </section>

          <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <ActivityCard />
            <FocusTimer />
            <MiniCalendar />
            <ShortcutsCard />
          </aside>
        </div>
      </main>

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
}

function ShortcutsCard() {
  const items: [string, string][] = [
    ["New task", "N"],
    ["Search", "/"],
    ["Save task", "⌘/Ctrl + ↵"],
    ["Close modal", "Esc"],
  ];
  return (
    <div className="surface p-4">
      <h3 className="eyebrow">Keyboard shortcuts</h3>
      <ul className="mt-3 space-y-1.5">
        {items.map(([label, k]) => (
          <li key={label} className="flex min-h-9 items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">{label}</span>
            <kbd className="shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold">
              {k}
            </kbd>
          </li>
        ))}
      </ul>
    </div>
  );
}
