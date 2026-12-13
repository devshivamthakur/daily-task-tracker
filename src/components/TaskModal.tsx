import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { FiRepeat, FiX } from "react-icons/fi";

import { useTasks } from "@/context/TaskContext";
import { CATEGORIES, PRIORITIES, type Category, type Priority, type Task } from "@/types/task";

interface Props {
  open: boolean;
  onClose: () => void;
  editing: Task | null;
}

export function TaskModal({ open, onClose, editing }: Props) {
  const { addTask, updateTask, selectedDate } = useTasks();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("personal");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState<string>("");
  const [daily, setDaily] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(editing?.title ?? "");
      setDescription(editing?.description ?? "");
      setCategory(editing?.category ?? "personal");
      setPriority(editing?.priority ?? "medium");
      setDueDate(editing?.dueDate ?? selectedDate);
      setDaily(editing?.daily ?? false);
    }
  }, [open, editing, selectedDate]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, title, description, category, priority, dueDate, daily]);

  const submit = () => {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      daily,
      dueDate: daily ? null : dueDate || null,
    };
    if (editing) updateTask(editing.id, payload);
    else addTask(payload);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", damping: 24, stiffness: 280 }}
            className="surface relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-b-none shadow-elegant sm:rounded-xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
              <div>
                <p className="eyebrow">{editing ? "Edit task" : "New task"}</p>
                <h3 id="task-modal-title" className="mt-0.5 text-lg font-bold tracking-tight">
                  {editing ? "Refine the details" : "What needs doing?"}
                </h3>
              </div>
              <button className="icon-btn" onClick={onClose} aria-label="Close">
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <form
              className="space-y-5 overflow-y-auto px-5 py-5"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <Field label="Title">
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Review the sprint backlog"
                  className="field"
                  required
                />
              </Field>

              <Field label="Description">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="A little context, if it helps"
                  className="field resize-none"
                />
              </Field>

              <Field label="Category">
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {CATEGORIES.map((c) => (
                    <SegmentedButton
                      key={c}
                      label={c}
                      active={category === c}
                      onClick={() => setCategory(c)}
                    />
                  ))}
                </div>
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Priority">
                  <div className="grid grid-cols-3 gap-2">
                    {PRIORITIES.map((p) => (
                      <SegmentedButton
                        key={p}
                        label={p}
                        active={priority === p}
                        onClick={() => setPriority(p)}
                      />
                    ))}
                  </div>
                </Field>
                <Field label="Due date">
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="field"
                    disabled={daily}
                  />
                </Field>
              </div>

              <label className="surface-sunken flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  checked={daily}
                  onChange={(e) => {
                    setDaily(e.target.checked);
                    if (e.target.checked) setDueDate("");
                  }}
                  className="peer sr-only"
                />
                <span className="relative h-6 w-11 shrink-0 rounded-full border border-border bg-muted transition-colors peer-checked:border-transparent peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                  <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-card shadow-soft transition-transform peer-checked:translate-x-5" />
                </span>
                <span className="flex min-w-0 items-center gap-2 text-sm">
                  <FiRepeat className="h-4 w-4 shrink-0 text-primary" />
                  <span className="font-semibold">Repeat daily</span>
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    — resets each day, keeps your history
                  </span>
                </span>
              </label>

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                <button type="button" className="btn btn-quiet w-full sm:w-auto" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary w-full sm:w-auto">
                  {editing ? "Save changes" : "Create task"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SegmentedButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 rounded-lg border px-2 text-xs font-semibold capitalize transition-colors ${
        active
          ? "border-transparent bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
      }`}
    >
      {label}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow mb-2 block">{label}</span>
      {children}
    </label>
  );
}
