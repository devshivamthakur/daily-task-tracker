import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

import { useTasks } from "@/context/TaskContext";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function MiniCalendar() {
  const { tasks, selectedDate, setSelectedDate, setFilter } = useTasks();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const datesWithTasks = useMemo(() => {
    const s = new Set<string>();
    tasks.forEach((t) => {
      if (!t.archived && t.dueDate) s.add(t.dueDate);
    });
    return s;
  }, [tasks]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  const cells: (number | null)[] = Array(first)
    .fill(null)
    .concat(Array.from({ length: days }, (_, i) => i + 1));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-sm font-semibold">
          {cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </h3>
        <div className="flex shrink-0 gap-0.5">
          <button
            aria-label="Previous month"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="grid h-11 w-11 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <FiChevronLeft className="h-4 w-4" />
          </button>
          <button
            aria-label="Next month"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="grid h-11 w-11 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <FiChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {WEEKDAYS.map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          const has = datesWithTasks.has(iso);
          const isTodayCell = iso === todayStr;
          const isSelected = iso === selectedDate;

          return (
            <button
              key={i}
              aria-label={new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
              aria-pressed={isSelected}
              onClick={() => {
                setSelectedDate(iso);
                setFilter("today");
              }}
              className={`num relative aspect-square min-h-11 rounded-lg text-xs font-medium transition-colors ${
                isTodayCell || isSelected ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              } ${isSelected && !isTodayCell ? "ring-2 ring-primary ring-offset-2 ring-offset-card" : ""}`}
            >
              {d}
              {has && !isTodayCell && !isSelected && (
                <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
