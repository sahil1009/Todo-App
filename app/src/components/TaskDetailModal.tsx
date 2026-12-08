import { useState } from "react";
import {
  X,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  MessageCircle,
  Calendar,
  Flag,
  FolderKanban,
  AlarmClock,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";
import type { Task, TaskPriority, TaskStatus } from "../types/task";
import { useModalAnimation } from "../utils/useModalAnimation";

function TaskDetailContent({ task }: { task: Task }) {
  const { backdropRef, panelRef } = useModalAnimation(task.id);
  const projects = useTaskStore((s) => s.projects);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleSubtask = useTaskStore((s) => s.toggleSubtask);
  const addSubtask = useTaskStore((s) => s.addSubtask);
  const deleteSubtask = useTaskStore((s) => s.deleteSubtask);
  const addComment = useTaskStore((s) => s.addComment);

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [newSubtask, setNewSubtask] = useState("");
  const [newComment, setNewComment] = useState("");

  const handleSaveTitleDesc = () => {
    if (!title.trim()) return;
    if (title.trim() !== task.title || description.trim() !== task.description) {
      updateTask(task.id, {
        title: title.trim(),
        description: description.trim(),
      });
      toast.success("Task updated");
    }
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    addSubtask(task.id, newSubtask);
    setNewSubtask("");
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addComment(task.id, newComment);
    setNewComment("");
    toast.success("Comment added");
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      onClick={() => setSelectedTaskId(null)}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800 sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Task Details
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                deleteTask(task.id);
                toast.success(`Deleted "${task.title}"`);
              }}
              className="p-2 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
              title="Delete task"
            >
              <Trash2 size={18} />
            </button>
            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Title & Description */}
          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSaveTitleDesc}
              className="w-full text-xl font-semibold text-gray-900 dark:text-slate-100 bg-transparent border border-transparent hover:border-gray-200 dark:hover:border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 outline-none transition-colors"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleSaveTitleDesc}
              rows={2}
              placeholder="Add a description..."
              className="w-full text-sm text-gray-600 dark:text-slate-300 bg-gray-50/70 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2.5 outline-none resize-none"
            />
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Flag size={13} /> Status
              </span>
              <select
                value={task.status}
                onChange={(e) => {
                  updateTask(task.id, { status: e.target.value as TaskStatus });
                  toast.success("Status updated");
                }}
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Flag size={13} /> Priority
              </span>
              <select
                value={task.priority}
                onChange={(e) =>
                  updateTask(task.id, {
                    priority: e.target.value as TaskPriority,
                  })
                }
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <FolderKanban size={13} /> Project
              </span>
              <select
                value={task.projectId ?? ""}
                onChange={(e) =>
                  updateTask(task.id, { projectId: e.target.value || null })
                }
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="">Unassigned</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Calendar size={13} /> Due Date
              </span>
              <input
                type="date"
                value={task.dueDate}
                onChange={(e) =>
                  updateTask(task.id, { dueDate: e.target.value })
                }
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </label>
          </div>

          {/* Reminder & Progress */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center p-4 rounded-2xl bg-purple-50/60 dark:bg-slate-800/60">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-gray-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <AlarmClock size={13} /> Reminder
              </span>
              <input
                type="datetime-local"
                value={task.reminderAt ?? ""}
                onChange={(e) =>
                  updateTask(task.id, {
                    reminderAt: e.target.value || undefined,
                  })
                }
                className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs font-medium text-gray-600 dark:text-slate-300">
                <span>Progress</span>
                <span>{task.progress}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={task.progress}
                onChange={(e) =>
                  updateTask(task.id, { progress: Number(e.target.value) })
                }
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Subtasks */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
              <CheckSquare size={16} className="text-indigo-600" />
              Checklist ({task.subtasks.filter((s) => s.completed).length}/
              {task.subtasks.length})
            </h4>

            <div className="space-y-2">
              {task.subtasks.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/70 group"
                >
                  <button
                    type="button"
                    onClick={() => toggleSubtask(task.id, st.id)}
                    className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                  >
                    {st.completed ? (
                      <CheckSquare size={17} className="text-indigo-600 shrink-0" />
                    ) : (
                      <Square size={17} className="text-gray-400 shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        st.completed
                          ? "line-through text-gray-400 dark:text-slate-500"
                          : "text-gray-800 dark:text-slate-200"
                      }`}
                    >
                      {st.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSubtask(task.id, st.id)}
                    className="text-gray-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSubtask} className="flex gap-2">
              <input
                type="text"
                placeholder="Add checklist item..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                className="flex-1 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-gray-900 dark:bg-indigo-600 text-white px-3.5 py-2 text-xs font-medium hover:bg-gray-800 dark:hover:bg-indigo-700 cursor-pointer"
              >
                <Plus size={15} />
                Add
              </button>
            </form>
          </div>

          {/* Comments */}
          <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
              <MessageCircle size={16} className="text-indigo-600" />
              Comments ({task.commentsList.length})
            </h4>

            <div className="space-y-2.5 max-h-48 overflow-y-auto">
              {task.commentsList.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-slate-500">
                  No comments yet. Start the discussion below.
                </p>
              ) : (
                task.commentsList.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800/60"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-gray-800 dark:text-slate-200">
                        {comment.author}
                      </span>
                      <span className="text-gray-400 dark:text-slate-500">
                        {comment.createdAt}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-slate-300">
                      {comment.text}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 text-white px-3.5 py-2 text-xs font-medium hover:bg-indigo-700 cursor-pointer"
              >
                <Send size={14} />
                Post
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TaskDetailModal() {
  const selectedTaskId = useTaskStore((s) => s.selectedTaskId);
  const tasks = useTaskStore((s) => s.tasks);
  const task = tasks.find((t) => t.id === selectedTaskId);

  if (!task) return null;

  return <TaskDetailContent key={task.id} task={task} />;
}
