import { motion } from "framer-motion";
import { FiAlertCircle, FiCheckCircle, FiClock, FiList } from "react-icons/fi";

import type { Task } from "@/types/task";
import { isOverdue, isTaskCompletedForDate, todayISO } from "@/utils/tasks";

type Tone = "primary" | "success" | "warning" | "destructive";

const toneClass: Record<Tone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning",
  destructive: "bg-destructive/10 text-destructive",
};

export function StatsCards({ tasks }: { tasks: Task[] }) {
  const active = tasks.filter((t) => !t.archived);
  const completed = active.filter((t) => isTaskCompletedForDate(t, todayISO())).length;

  const stats = [
    { label: "All tasks", value: active.length, icon: FiList, tone: "primary" as Tone },
    { label: "Done", value: completed, icon: FiCheckCircle, tone: "success" as Tone },
    {
      label: "Pending",
      value: active.length - completed,
      icon: FiClock,
      tone: "warning" as Tone,
    },
    {
      label: "Overdue",
      value: active.filter(isOverdue).length,
      icon: FiAlertCircle,
      tone: "destructive" as Tone,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.35 }}
          className="surface lift flex items-center justify-between gap-3 p-4"
        >
          <div className="min-w-0">
            <p className="eyebrow truncate">{s.label}</p>
            <p className="num mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{s.value}</p>
          </div>
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${toneClass[s.tone]}`}
          >
            <s.icon className="h-[18px] w-[18px]" />
          </span>
        </motion.div>
      ))}
    </div>
  );
}
