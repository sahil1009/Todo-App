import { useState, useRef, useEffect } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowRight,
  Ellipsis,
  MessageCircle,
  CheckSquare,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Task, TaskStatus } from "../types/task";
import { useTaskStore } from "../store/useTaskStore";
import {
  PRIORITY_STYLES,
  PROJECT_COLORS,
  formatDisplayDate,
  isTaskOverdue,
} from "../utils/taskHelpers";

interface TaskCardProps {
  task: Task;
  isOverlay?: boolean;
}

const MOVE_TARGETS: {
  status: TaskStatus;
  label: string;
  classes: string;
}[] = [
  {
    status: "todo",
    label: "Move to To Do",
    classes:
      "bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600",
  },
  {
    status: "in_progress",
    label: "In-Progress",
    classes:
      "bg-indigo-200 text-indigo-900 hover:bg-indigo-300 dark:bg-indigo-900/70 dark:text-indigo-100 dark:hover:bg-indigo-800",
  },
  {
    status: "done",
    label: "Move to Done",
    classes:
      "bg-lime-200 text-lime-900 hover:bg-lime-300 dark:bg-lime-900/70 dark:text-lime-100 dark:hover:bg-lime-800",
  },
];

export function TaskCard({ task, isOverlay = false }: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const projects = useTaskStore((s) => s.projects);
  const compactCards = useTaskStore((s) => s.settings.compactCards);
  const moveTaskStatus = useTaskStore((s) => s.moveTaskStatus);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "task", task },
    disabled: isOverlay,
  });

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const project = projects.find((p) => p.id === task.projectId);
  const priorityMeta = PRIORITY_STYLES[task.priority];
  const overdue = isTaskOverdue(task);
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

  return (
    <div
      ref={setNodeRef}
      data-gsap={isOverlay ? undefined : "task-card"}
      style={style}
      onClick={() => {
        if (!isOverlay) setSelectedTaskId(task.id);
      }}
      className={`group/card relative rounded-2xl border border-gray-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3.5 transition-shadow cursor-pointer hover:shadow-md ${
        isDragging ? "opacity-35" : "opacity-100"
      } ${isOverlay ? "shadow-2xl ring-2 ring-indigo-500/40 rotate-1" : ""}`}
    >
      {/* Top Badges: Project & Priority */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <button
            type="button"
            aria-label="Drag task"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            className="text-gray-300 hover:text-gray-500 dark:text-slate-600 dark:hover:text-slate-400 cursor-grab active:cursor-grabbing p-0.5 -ml-1"
          >
            <GripVertical size={14} />
          </button>

          <span
            className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${priorityMeta.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
            {priorityMeta.label}
          </span>

          {project && (
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full truncate max-w-32 ${PROJECT_COLORS[project.color].bg} ${PROJECT_COLORS[project.color].text}`}
            >
              {project.name}
            </span>
          )}
        </div>

        {/* Options Button */}
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            aria-label="Task options"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            className="bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 rounded-full p-1 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
          >
            <Ellipsis size={16} />
          </button>

          {menuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-8 z-30 w-44 flex flex-col p-2.5 gap-1.5 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-2xl rounded-2xl animate-dropdown"
            >
              {MOVE_TARGETS.filter((t) => t.status !== task.status).map(
                (target) => (
                  <button
                    key={target.status}
                    type="button"
                    onClick={() => {
                      moveTaskStatus(task.id, target.status);
                      setMenuOpen(false);
                      toast.success(`Moved "${task.title}" to ${target.label.replace("Move to ", "")}`);
                    }}
                    className={`text-xs font-medium flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all duration-150 group cursor-pointer ${target.classes}`}
                  >
                    {target.label}
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setSelectedTaskId(task.id);
                }}
                className="text-xs font-medium flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors cursor-pointer"
              >
                Edit Details
                <Pencil size={13} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  deleteTask(task.id);
                  toast.success(`Deleted "${task.title}"`);
                }}
                className="text-xs font-medium flex items-center justify-between px-2.5 py-1.5 text-red-800 bg-red-200 hover:bg-red-300 dark:bg-red-900/70 dark:text-red-100 dark:hover:bg-red-800 rounded-xl transition-colors cursor-pointer"
              >
                Delete
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="text-[15px] font-semibold text-gray-900 dark:text-slate-100 leading-snug">
        {task.title}
      </h3>
      {!compactCards && task.description && (
        <p className="text-[12.5px] leading-relaxed text-gray-500 dark:text-slate-400 mt-1 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Progress Section */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between">
          {task.subtasks.length > 0 ? (
            <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400">
              <CheckSquare size={13} />
              {completedSubtasks}/{task.subtasks.length}
            </span>
          ) : (
            <span />
          )}
          <span className="text-xs font-medium text-gray-700 dark:text-slate-300">
            Progress {task.progress}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              task.status === "done"
                ? "bg-emerald-600 dark:bg-emerald-500"
                : task.status === "in_progress"
                  ? "bg-indigo-600 dark:bg-indigo-500"
                  : "bg-gray-900 dark:bg-slate-200"
            }`}
            style={{ width: `${task.progress}%` }}
          />
        </div>
      </div>

      {/* Footer: Date & Comments */}
      <div className="mt-3.5 flex items-center justify-between gap-2">
        <span
          className={`text-[11.5px] px-2.5 py-1 rounded-full font-medium ${
            overdue
              ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
              : "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          {formatDisplayDate(task.dueDate)}
        </span>

        <div className="flex items-center gap-1 text-gray-500 dark:text-slate-400">
          <MessageCircle strokeWidth={1.5} size={16} />
          <span className="text-xs font-medium">{task.commentsList.length}</span>
        </div>
      </div>
    </div>
  );
}
