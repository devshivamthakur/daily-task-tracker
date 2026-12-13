import { forwardRef } from "react";
import { FiPlus, FiSearch } from "react-icons/fi";

import { useTasks } from "@/context/TaskContext";
import type { FilterKey, SortKey } from "@/types/task";
import { CATEGORIES } from "@/types/task";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" },
  { key: "overdue", label: "Overdue" },
  { key: "high", label: "High priority" },
  { key: "week", label: "This week" },
];

const SORTS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "oldest", label: "Oldest" },
  { key: "priority", label: "Priority" },
  { key: "due", label: "Due date" },
  { key: "alpha", label: "A–Z" },
  { key: "completed", label: "Completed" },
];

export const Toolbar = forwardRef<HTMLInputElement, { onAdd: () => void }>(function Toolbar(
  { onAdd },
  ref,
) {
  const { filter, setFilter, sort, setSort, search, setSearch } = useTasks();

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={ref}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks"
            className="field pl-9 pr-10"
            aria-label="Search tasks"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">
            /
          </kbd>
        </div>

        <div className="flex gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="field min-w-0 flex-1 sm:w-36 sm:flex-none"
            aria-label="Sort tasks"
          >
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={onAdd}>
            <FiPlus className="h-4 w-4" />
            <span className="hidden sm:inline">New task</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tasks">
        {FILTERS.map((f) => (
          <Chip
            key={f.key}
            active={filter === f.key}
            onClick={() => setFilter(f.key)}
            label={f.label}
          />
        ))}
      </div>

      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Filter by category"
      >
        <span className="eyebrow mr-1 hidden sm:inline">Categories</span>
        {CATEGORIES.map((c) => (
          <Chip
            key={c}
            active={filter === `cat:${c}`}
            onClick={() => setFilter(`cat:${c}` as FilterKey)}
            label={c}
            capitalize
          />
        ))}
      </div>
    </div>
  );
});

function Chip({
  active,
  onClick,
  label,
  capitalize,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  capitalize?: boolean;
}) {
  return (
    <button
      type="button"
      className="chip"
      data-active={active}
      aria-pressed={active}
      onClick={onClick}
    >
      <span className={capitalize ? "capitalize" : undefined}>{label}</span>
    </button>
  );
}
