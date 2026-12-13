import { FiCheck, FiMoon, FiPlus, FiSun } from "react-icons/fi";
import { motion } from "framer-motion";

import { useTasks } from "@/context/TaskContext";

export function Navbar({ onAdd }: { onAdd: () => void }) {
  const { theme, toggleTheme } = useTasks();
  const date = new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <header className="glass sticky top-0 z-30 border-b border-border/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"
          >
            <FiCheck className="h-5 w-5" strokeWidth={2.5} />
          </motion.div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold tracking-tight sm:text-base">
              Daily <span className="font-normal text-muted-foreground">Tracker</span>
            </p>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">{date}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === "dark" ? <FiSun className="h-4 w-4" /> : <FiMoon className="h-4 w-4" />}
          </button>
          <button className="btn btn-primary" onClick={onAdd} aria-label="New task">
            <FiPlus className="h-4 w-4" />
            <span className="hidden sm:inline">New task</span>
          </button>
        </div>
      </div>
    </header>
  );
}
