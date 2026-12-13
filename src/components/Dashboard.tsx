import { useMemo } from "react";
import { motion } from "framer-motion";
import { FiAward, FiCheck, FiZap } from "react-icons/fi";

import { useTasks } from "@/context/TaskContext";
import { ProgressRing } from "./ProgressRing";
import {
  computeStreak,
  isOnDate,
  isTaskCompletedForDate,
  isToday,
  motivationalMessage,
  QUOTES,
  todayISO,
} from "@/utils/tasks";

export function Dashboard() {
  const { tasks, selectedDate } = useTasks();
  const active = tasks.filter((t) => !t.archived);
  const isViewingToday = selectedDate === todayISO();

  const dayTasks = active.filter((t) => isOnDate(t, selectedDate));
  const completedDayTasks = dayTasks.filter((t) => isTaskCompletedForDate(t, selectedDate)).length;
  const dayPct = dayTasks.length ? (completedDayTasks / dayTasks.length) * 100 : 0;

  const completedToday = active.filter((t) => isTaskCompletedForDate(t, todayISO())).length;
  const { current, longest } = useMemo(() => computeStreak(active), [active]);
  const quote = useMemo(() => QUOTES[new Date().getDate() % QUOTES.length], []);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const dayLabel = isViewingToday
    ? "today"
    : new Date(selectedDate + "T00:00:00").toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="surface relative overflow-hidden p-5 sm:p-7"
    >
      <div className="absolute inset-x-0 top-0 h-[3px] bg-primary" aria-hidden="true" />

      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            <p className="eyebrow">
              {greeting} <span className="text-foreground/70">· {dayLabel}</span>
            </p>
          </div>

          <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-[2rem]">
            {isViewingToday ? motivationalMessage(dayPct) : `Tasks for ${dayLabel}`}
          </h2>

          <p className="mt-3 border-l-2 border-border pl-3 text-sm italic leading-relaxed text-muted-foreground">
            {quote}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Badge icon={<FiZap />} label={`${current} day streak`} tone="streak" />
            <Badge icon={<FiAward />} label={`Best ${longest}`} />
            <Badge icon={<FiCheck />} label={`${completedToday} done today`} tone="success" />
            {!isViewingToday && (
              <Badge
                icon={<FiCheck />}
                label={`${completedDayTasks}/${dayTasks.length} on ${dayLabel}`}
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 md:justify-end md:gap-0">
          <ProgressRing percent={dayPct} label={dayLabel} />
        </div>
      </div>
    </motion.section>
  );
}

function Badge({
  icon,
  label,
  tone = "default",
}: {
  icon: React.ReactNode;
  label: string;
  tone?: "default" | "streak" | "success";
}) {
  const toneClass =
    tone === "streak"
      ? "bg-streak/10 text-streak"
      : tone === "success"
        ? "bg-success/10 text-success"
        : "bg-primary/10 text-primary";

  return (
    <span className="surface-sunken inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold">
      <span className={toneClass + " grid h-5 w-5 place-items-center rounded-full"}>{icon}</span>
      <span className="num">{label}</span>
    </span>
  );
}
