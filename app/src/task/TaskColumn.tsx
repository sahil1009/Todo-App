import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import type { Task, TaskPriority, TaskStatus } from "../types/task";
import { useTaskStore } from "../store/useTaskStore";
import { TaskCard } from "./TaskCard";

interface TaskColumnProps {
  status: TaskStatus;
  title: string;
  accentColor: string;
  tasks: Task[];
}

export function TaskColumn({
  status,
  title,
  accentColor,
  tasks,
}: TaskColumnProps) {
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("medium");
  const [newProjectId, setNewProjectId] = useState<string>("");

  const addTask = useTaskStore((s) => s.addTask);
  const projects = useTaskStore((s) => s.projects);
  const selectedDate = useTaskStore((s) => s.filters.selectedDate);

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
    data: { type: "column", status },
  });

  const handleAddTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addTask({
      title: newTitle,
      description: newDescription,
      status,
      priority: newPriority,
      projectId: newProjectId || null,
      dueDate: selectedDate || undefined,
    });

    toast.success(`Added "${newTitle.trim()}" to ${title}`);
    setNewTitle("");
    setNewDescription("");
    setNewPriority("medium");
    setNewProjectId("");
    setShowForm(false);
  };

  return (
    <div
      ref={setNodeRef}
      data-gsap="board-col"
      className={`bg-white dark:bg-slate-900/95 rounded-2xl p-4 flex flex-col min-h-[420px] max-h-[calc(100vh-195px)] border transition-colors ${
        isOver
          ? "border-indigo-400 ring-2 ring-indigo-500/20"
          : "border-gray-100 dark:border-slate-800"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between shrink-0 pb-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${accentColor}`} />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            {title}
          </h2>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          title={`Add task to ${title}`}
          onClick={() => setShowForm((prev) => !prev)}
          className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-full transition-all ease-in-out duration-200 hover:bg-indigo-600 hover:text-white p-1 cursor-pointer"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
        </button>
      </div>

      {/* Inline Add Task Form */}
      {showForm && (
        <form
          onSubmit={handleAddTask}
          className="mt-3 p-3 border border-gray-200 dark:border-slate-700 rounded-xl space-y-2.5 bg-gray-50/70 dark:bg-slate-800/60 shrink-0 animate-dropdown"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
              New {title} Task
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>

          <input
            type="text"
            placeholder="Task title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 rounded-lg px-2.5 py-2 text-sm outline-none focus:border-indigo-500"
            autoFocus
          />

          <input
            type="text"
            placeholder="Short description..."
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 rounded-lg px-2.5 py-2 text-sm outline-none focus:border-indigo-500"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
              className="border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-indigo-500"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>

            <select
              value={newProjectId}
              onChange={(e) => setNewProjectId(e.target.value)}
              className="border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200 rounded-lg px-2 py-1.5 text-xs outline-none focus:border-indigo-500"
            >
              <option value="">No Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-gray-900 dark:bg-indigo-600 text-white rounded-lg py-2 text-xs font-medium hover:bg-gray-800 dark:hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            Add Task
          </button>
        </form>
      )}

      {/* Task Cards List */}
      <div className="flex flex-col gap-3.5 mt-4 overflow-y-auto scrollbar-none pr-0.5 flex-1">
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 border-2 border-dashed border-gray-100 dark:border-slate-800 rounded-2xl">
              <p className="text-sm font-medium text-gray-400 dark:text-slate-500">
                No tasks here
              </p>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                + Add a task
              </button>
            </div>
          ) : (
            tasks.map((task) => <TaskCard key={task.id} task={task} />)
          )}
        </SortableContext>
      </div>
    </div>
  );
}
