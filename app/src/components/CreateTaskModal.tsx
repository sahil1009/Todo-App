import { useState } from "react";
import { X } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";
import type { TaskPriority, TaskStatus } from "../types/task";
import { useModalAnimation } from "../utils/useModalAnimation";

function CreateTaskForm({
  defaultStatus,
  closeModal,
}: {
  defaultStatus: TaskStatus;
  closeModal: () => void;
}) {
  const { backdropRef, panelRef } = useModalAnimation<HTMLFormElement>(defaultStatus);
  const projects = useTaskStore((s) => s.projects);
  const addTask = useTaskStore((s) => s.addTask);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [projectId, setProjectId] = useState<string>("");
  const [dueDate, setDueDate] = useState(format(new Date(), "yyyy-MM-dd"));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title,
      description,
      status,
      priority,
      projectId: projectId || null,
      dueDate,
    });
    toast.success(`Task "${title.trim()}" created`);
    closeModal();
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      onClick={closeModal}
    >
      <form
        ref={panelRef}
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            Create New Task
          </h3>
          <button
            type="button"
            onClick={closeModal}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            required
            placeholder="Task title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          <textarea
            rows={3}
            placeholder="Task description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 resize-none"
          />

          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 flex flex-col gap-1">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </label>

            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 flex flex-col gap-1">
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 flex flex-col gap-1">
              Project
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none"
              >
                <option value="">No Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 flex flex-col gap-1">
              Due Date
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
          >
            Create Task
          </button>
        </div>
      </form>
    </div>
  );
}

export function CreateTaskModal() {
  const isOpen = useTaskStore((s) => s.isCreateTaskOpen);
  const defaultStatus = useTaskStore((s) => s.createTaskDefaultStatus);
  const closeModal = useTaskStore((s) => s.closeCreateTaskModal);

  if (!isOpen) return null;

  return (
    <CreateTaskForm
      key={defaultStatus}
      defaultStatus={defaultStatus}
      closeModal={closeModal}
    />
  );
}
