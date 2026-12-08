import { format, isToday, isPast, parseISO } from "date-fns";
import type {
  FilterState,
  ProjectColor,
  SortOption,
  Task,
  TaskPriority,
  TaskStatus,
} from "../types/task";

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_STYLES: Record<
  TaskPriority,
  { label: string; badge: string; dot: string }
> = {
  high: {
    label: "High",
    badge:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
    dot: "bg-rose-500",
  },
  medium: {
    label: "Medium",
    badge:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
    dot: "bg-amber-500",
  },
  low: {
    label: "Low",
    badge:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
    dot: "bg-emerald-500",
  },
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

export const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: "bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300",
  in_progress:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  done: "bg-lime-100 text-lime-800 dark:bg-lime-950/60 dark:text-lime-300",
};

export const PROJECT_COLORS: Record<
  ProjectColor,
  { bg: string; text: string; bar: string; ring: string; dot: string }
> = {
  indigo: {
    bg: "bg-indigo-50 dark:bg-indigo-950/50",
    text: "text-indigo-700 dark:text-indigo-300",
    bar: "bg-indigo-600",
    ring: "ring-indigo-500",
    dot: "bg-indigo-500",
  },
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    bar: "bg-emerald-600",
    ring: "ring-emerald-500",
    dot: "bg-emerald-500",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-950/50",
    text: "text-amber-700 dark:text-amber-300",
    bar: "bg-amber-500",
    ring: "ring-amber-500",
    dot: "bg-amber-500",
  },
  rose: {
    bg: "bg-rose-50 dark:bg-rose-950/50",
    text: "text-rose-700 dark:text-rose-300",
    bar: "bg-rose-600",
    ring: "ring-rose-500",
    dot: "bg-rose-500",
  },
  sky: {
    bg: "bg-sky-50 dark:bg-sky-950/50",
    text: "text-sky-700 dark:text-sky-300",
    bar: "bg-sky-600",
    ring: "ring-sky-500",
    dot: "bg-sky-500",
  },
  violet: {
    bg: "bg-violet-50 dark:bg-violet-950/50",
    text: "text-violet-700 dark:text-violet-300",
    bar: "bg-violet-600",
    ring: "ring-violet-500",
    dot: "bg-violet-500",
  },
};

export function formatDisplayDate(isoDate: string): string {
  try {
    const parsed = parseISO(isoDate);
    return format(parsed, "d MMMM yyyy");
  } catch {
    return isoDate;
  }
}

export function isTaskDueToday(task: Task): boolean {
  try {
    return isToday(parseISO(task.dueDate));
  } catch {
    return false;
  }
}

export function isTaskOverdue(task: Task): boolean {
  if (task.status === "done") return false;
  try {
    const d = parseISO(task.dueDate);
    return isPast(d) && !isToday(d);
  } catch {
    return false;
  }
}

export function filterAndSortTasks(
  tasks: Task[],
  searchQuery: string,
  filters: FilterState,
  sortBy: SortOption,
): Task[] {
  const q = searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (q) {
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = task.description.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }

    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }

    if (filters.projectId !== "all") {
      if (filters.projectId === "unassigned" && task.projectId !== null) {
        return false;
      }
      if (
        filters.projectId !== "unassigned" &&
        task.projectId !== filters.projectId
      ) {
        return false;
      }
    }

    if (filters.status !== "all" && task.status !== filters.status) {
      return false;
    }

    if (filters.selectedDate && task.dueDate !== filters.selectedDate) {
      return false;
    }

    return true;
  });

  if (sortBy === "manual") return filtered;

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "dueDateAsc":
        return a.dueDate.localeCompare(b.dueDate);
      case "dueDateDesc":
        return b.dueDate.localeCompare(a.dueDate);
      case "priorityDesc":
        return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      case "progressDesc":
        return b.progress - a.progress;
      case "titleAsc":
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.priority !== "all") count++;
  if (filters.projectId !== "all") count++;
  if (filters.status !== "all") count++;
  if (filters.selectedDate !== null) count++;
  return count;
}
