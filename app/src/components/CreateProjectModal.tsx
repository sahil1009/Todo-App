import { useState } from "react";
import { X } from "lucide-react";
import { addDays, format } from "date-fns";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";
import type { ProjectColor } from "../types/task";
import { PROJECT_COLORS } from "../utils/taskHelpers";
import { useModalAnimation } from "../utils/useModalAnimation";

const COLOR_OPTIONS: ProjectColor[] = [
  "indigo",
  "emerald",
  "amber",
  "rose",
  "sky",
  "violet",
];

export function CreateProjectModal() {
  const isOpen = useTaskStore((s) => s.isCreateProjectOpen);
  const setOpen = useTaskStore((s) => s.setCreateProjectOpen);
  const addProject = useTaskStore((s) => s.addProject);
  const { backdropRef, panelRef } = useModalAnimation<HTMLFormElement>(isOpen);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<ProjectColor>("indigo");
  const [dueDate, setDueDate] = useState(
    format(addDays(new Date(), 14), "yyyy-MM-dd"),
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProject({ name, description, color, dueDate });
    toast.success(`Project "${name.trim()}" created`);
    setName("");
    setDescription("");
    setColor("indigo");
    setOpen(false);
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      onClick={() => setOpen(false)}
    >
      <form
        ref={panelRef}
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            Create Project
          </h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3.5">
          <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
            <span>Project Name</span>
            <input
              type="text"
              required
              placeholder="e.g., Customer Portal v2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </label>

          <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
            <span>Description</span>
            <textarea
              rows={3}
              placeholder="What is this project about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 resize-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div className="text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1.5">
              <span>Accent Color</span>
              <div className="flex items-center gap-2 pt-1">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    onClick={() => setColor(c)}
                    className={`w-6 h-6 rounded-full ${PROJECT_COLORS[c].dot} cursor-pointer transition-transform ${
                      color === c
                        ? "ring-2 ring-offset-2 ring-gray-900 dark:ring-white scale-110"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
            </div>

            <label className="text-xs font-medium text-gray-500 dark:text-slate-400 flex flex-col gap-1">
              Target Date
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
          >
            Create Project
          </button>
        </div>
      </form>
    </div>
  );
}
