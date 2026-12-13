import { useMemo } from "react";
import { motion } from "framer-motion";
import { FiZap } from "react-icons/fi";

import { useTasks } from "@/context/TaskContext";
import { computeStreak } from "@/utils/tasks";

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const levelClass = [
  "bg-sunken ring-1 ring-inset ring-border",
  "bg-primary/20",
  "bg-primary/40",
  "bg-primary/70",
  "bg-primary",
];

const WEEK_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function ActivityCard() {
  const { tasks } = useTasks();

  const { days, weekCount, streak } = useMemo(() => {
    const counts = new Map<string, number>();
    tasks
      .filter((t) => !t.archived)
      .forEach((t) => {
        if (t.daily) {
          Object.keys(t.completedDates).forEach((d) => counts.set(d, (counts.get(d) || 0) + 1));
        } else if (t.completedAt) {
          const d = t.completedAt.slice(0, 10);
          counts.set(d, (counts.get(d) || 0) + 1);
        }
      });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - 90);
    start.setDate(start.getDate() - start.getDay()); // align to Sunday

    const list: { key: string; count: number; future: boolean }[] = [];
    for (let i = 0; ; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      list.push({ key: iso(d), count: counts.get(iso(d)) || 0, future: d > today });
      if (d >= today) break;
    }

    const weekDays = list.slice(-7).map((d) => d.count);
    return {
      days: { history: list, week: weekDays },
      weekCount: Math.ceil(list.length / 7),
      streak: computeStreak(tasks.filter((t) => !t.archived)).current,
    };
  }, [tasks]);

  const max = Math.max(1, ...days.week);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Momentum</p>
          <h3 className="mt-0.5 text-sm font-semibold">Your activity</h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-streak/10 px-2.5 py-1 text-xs font-bold text-streak">
          <FiZap className="h-3 w-3" />
          <span className="num">{streak}d</span>
        </span>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <div
          className="grid grid-flow-col grid-rows-7 gap-1"
          style={{ gridTemplateColumns: `repeat(${weekCount}, 0.75rem)` }}
        >
          {days.history.map((d) => {
            const level = d.future
              ? 0
              : d.count === 0
                ? 0
                : d.count <= 2
                  ? 1
                  : d.count <= 4
                    ? 2
                    : d.count <= 6
                      ? 3
                      : 4;
            return (
              <span
                key={d.key}
                className={`h-3 w-3 rounded-[3px] ${levelClass[level]} ${
                  d.future ? "opacity-30" : ""
                }`}
                title={`${d.key}: ${d.count} completed`}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
        <span>Less</span>
        {levelClass.map((c, i) => (
          <span key={i} className={`h-2.5 w-2.5 rounded-[2px] ${c}`} />
        ))}
        <span>More</span>
      </div>

      <div className="rule my-4" />

      <p className="eyebrow mb-2">This week</p>
      <div
        className="flex h-16 items-end gap-1.5"
        role="img"
        aria-label="Completions over the last seven days"
      >
        {days.week.map((count, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div className="flex h-12 w-full items-end">
              <div
                className={`w-full rounded-t-sm ${count ? "bg-primary" : "bg-muted"}`}
                style={{ height: count ? `${Math.max(12, (count / max) * 100)}%` : "4px" }}
                title={`${count} completed`}
              />
            </div>
            <span className="text-[9px] font-semibold text-muted-foreground">
              {WEEK_LABELS[(new Date().getDay() - 6 + i + 7) % 7]}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
