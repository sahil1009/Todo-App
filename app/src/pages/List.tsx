import { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  CheckCircle2,
  Circle,
  MessageCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";
import type { TaskStatus } from "../types/task";
import {
  PRIORITY_STYLES,
  PROJECT_COLORS,
  STATUS_STYLES,
  filterAndSortTasks,
  formatDisplayDate,
  isTaskOverdue,
} from "../utils/taskHelpers";

function List() {
  const listRef = useRef<HTMLDivElement>(null);
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useTaskStore((s) => s.projects);
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const filters = useTaskStore((s) => s.filters);
  const sortBy = useTaskStore((s) => s.sortBy);
  const moveTaskStatus = useTaskStore((s) => s.moveTaskStatus);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const openCreateTaskModal = useTaskStore((s) => s.openCreateTaskModal);

  const visibleTasks = useMemo(
    () => filterAndSortTasks(tasks, searchQuery, filters, sortBy),
    [tasks, searchQuery, filters, sortBy],
  );

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-gsap='list-row']",
        { opacity: 0, x: -10 },
        {
          opacity: 1,
          x: 0,
          duration: 0.28,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    },
    { scope: listRef },
  );

  return (
    <div ref={listRef} className="px-5 lg:px-10 pb-10 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            All Tasks ({visibleTasks.length})
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Quickly update statuses, inspect progress, or edit task details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateTaskModal("todo")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 cursor-pointer"
        >
          <Plus size={15} />
          Add Task
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                <th className="py-3.5 pl-5 pr-3">Task</th>
                <th className="py-3.5 px-3">Project</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Priority</th>
                <th className="py-3.5 px-3">Progress</th>
                <th className="py-3.5 px-3">Due Date</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800 text-sm">
              {visibleTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-sm text-gray-400 dark:text-slate-500"
                  >
                    No tasks match your current search or filters.
                  </td>
                </tr>
              ) : (
                visibleTasks.map((task) => {
                  const project = projects.find((p) => p.id === task.projectId);
                  const isDone = task.status === "done";
                  const overdue = isTaskOverdue(task);
                  const priorityMeta = PRIORITY_STYLES[task.priority];

                  return (
                    <tr
                      key={task.id}
                      data-gsap="list-row"
                      onClick={() => setSelectedTaskId(task.id)}
                      className="hover:bg-purple-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveTaskStatus(task.id, isDone ? "todo" : "done");
                            }}
                            className="text-gray-400 hover:text-indigo-600 cursor-pointer shrink-0"
                          >
                            {isDone ? (
                              <CheckCircle2
                                size={18}
                                className="text-emerald-500"
                              />
                            ) : (
                              <Circle size={18} />
                            )}
                          </button>
                          <div className="min-w-0">
                            <p
                              className={`font-medium truncate max-w-xs ${
                                isDone
                                  ? "line-through text-gray-400 dark:text-slate-500"
                                  : "text-gray-900 dark:text-slate-100"
                              }`}
                            >
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="text-xs text-gray-400 dark:text-slate-500 truncate max-w-xs">
                                {task.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        {project ? (
                          <span
                            className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${PROJECT_COLORS[project.color].bg} ${PROJECT_COLORS[project.color].text}`}
                          >
                            {project.name}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>

                      <td
                        className="py-3.5 px-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={task.status}
                          onChange={(e) => {
                            const next = e.target.value as TaskStatus;
                            moveTaskStatus(task.id, next);
                            toast.success("Task status updated");
                          }}
                          className={`text-xs font-medium px-2.5 py-1 rounded-full outline-none cursor-pointer ${STATUS_STYLES[task.status]}`}
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border ${priorityMeta.badge}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`}
                          />
                          {priorityMeta.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2 w-28">
                          <div className="h-1.5 flex-1 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-indigo-600"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-600 dark:text-slate-300 w-8 text-right">
                            {task.progress}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`text-xs whitespace-nowrap ${
                            overdue
                              ? "text-rose-600 dark:text-rose-400 font-semibold"
                              : "text-gray-600 dark:text-slate-300"
                          }`}
                        >
                          {formatDisplayDate(task.dueDate)}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                            <MessageCircle size={14} />
                            {task.commentsList.length}
                          </span>
                          <button
                            type="button"
                            aria-label={`Delete ${task.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTask(task.id);
                              toast.success(`Deleted "${task.title}"`);
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default List;
