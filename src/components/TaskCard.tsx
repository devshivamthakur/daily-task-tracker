import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FiArchive,
  FiCalendar,
  FiCheck,
  FiCopy,
  FiEdit2,
  FiMoreVertical,
  FiRepeat,
  FiTrash2,
} from "react-icons/fi";

import { useTasks } from "@/context/TaskContext";
import type { Task } from "@/types/task";
import { isOverdue, isTaskCompletedForDate } from "@/utils/tasks";

const stripeClass: Record<Task["priority"], string> = {
  high: "bg-destructive",
  medium: "bg-warning",
  low: "bg-primary/50",
};

const priorityClass: Record<Task["priority"], string> = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-warning/15 text-warning",
  low: "bg-primary/10 text-primary",
};

const categoryDot: Record<Task["category"], string> = {
  personal: "bg-primary",
  work: "bg-success",
  study: "bg-streak",
  fitness: "bg-destructive",
  shopping: "bg-warning",
  other: "bg-muted-foreground",
};

export function TaskCard({ task, onEdit }: { task: Task; onEdit: (t: Task) => void }) {
  const { toggleComplete, duplicateTask, archiveTask, deleteTask, reorderTasks, selectedDate } =
    useTasks();
  const [menuOpen, setMenuOpen] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const overdue = !task.daily && isOverdue(task);
  const isComplete = isTaskCompletedForDate(task, selectedDate);

  return (
    <motion.div
      ref={dragRef}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.16 } }}
      whileHover={{ y: -2 }}
      draggable
      onDragStart={(e) => {
        (e as unknown as DragEvent).dataTransfer?.setData("text/plain", task.id);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        const id = (e as unknown as DragEvent).dataTransfer?.getData("text/plain");
        if (id) reorderTasks(id, task.id);
      }}
      className={`surface lift relative cursor-grab overflow-hidden py-4 pl-5 pr-3 active:cursor-grabbing sm:pr-4 ${
        isComplete ? "opacity-65" : ""
      }`}
    >
      <span
        className={`absolute inset-y-0 left-0 w-[3px] ${stripeClass[task.priority]}`}
        aria-hidden="true"
      />

      <div className="flex items-start gap-2 sm:gap-3">
        <button
          aria-label={isComplete ? "Mark incomplete" : "Mark complete"}
          aria-pressed={isComplete}
          onClick={() => toggleComplete(task.id)}
          className="grid h-11 w-11 shrink-0 place-items-center"
        >
          <span
            className={`grid h-6 w-6 place-items-center rounded-full border-2 transition-colors ${
              isComplete
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border hover:border-primary"
            }`}
          >
            {isComplete && <FiCheck className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {task.daily && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-success">
                <FiRepeat className="h-3 w-3" /> Daily
              </span>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityClass[task.priority]}`}
            >
              {task.priority}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span className={`h-1.5 w-1.5 rounded-full ${categoryDot[task.category]}`} />
              {task.category}
            </span>
            {overdue && (
              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-destructive">
                Overdue
              </span>
            )}
          </div>

          <h3
            className={`mt-1.5 truncate text-[15px] font-semibold leading-snug sm:text-base ${
              isComplete ? "text-muted-foreground line-through" : ""
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            {task.dueDate && !task.daily && (
              <span className="inline-flex items-center gap-1">
                <FiCalendar className="h-3 w-3" />
                Due {task.dueDate}
              </span>
            )}
            <span>Added {new Date(task.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="relative shrink-0">
          <button
            aria-label="Task actions"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="grid h-11 w-11 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <FiMoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="surface absolute right-0 top-11 z-20 w-44 overflow-hidden p-1 shadow-elegant"
              >
                <MenuItem
                  icon={<FiEdit2 />}
                  label="Edit"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(task);
                  }}
                />
                <MenuItem
                  icon={<FiCopy />}
                  label="Duplicate"
                  onClick={() => {
                    setMenuOpen(false);
                    duplicateTask(task.id);
                  }}
                />
                <MenuItem
                  icon={<FiArchive />}
                  label="Archive"
                  onClick={() => {
                    setMenuOpen(false);
                    archiveTask(task.id);
                  }}
                />
                <div className="rule my-1" />
                <MenuItem
                  icon={<FiTrash2 />}
                  label="Delete"
                  danger
                  onClick={() => {
                    setMenuOpen(false);
                    deleteTask(task.id);
                  }}
                />
              </motion.div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium transition-colors hover:bg-muted ${
        danger ? "text-destructive" : ""
      }`}
    >
      <span className="opacity-70">{icon}</span>
      {label}
    </button>
  );
}
