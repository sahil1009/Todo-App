import { useState } from "react";
import {
  X,
  User2,
  Settings,
  AlarmClock,
  CircleHelp,
  CircleAlert,
  Sparkles,
  CloudSync,
  Download,
  Upload,
  RotateCcw,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";
import type { SidebarModalType } from "../types/task";
import { useModalAnimation } from "../utils/useModalAnimation";

function SidebarModalContent({ modal }: { modal: Exclude<SidebarModalType, null> }) {
  const { backdropRef, panelRef } = useModalAnimation(modal);
  const setModal = useTaskStore((s) => s.setSidebarModal);

  const user = useTaskStore((s) => s.user);
  const updateUser = useTaskStore((s) => s.updateUser);

  const settings = useTaskStore((s) => s.settings);
  const updateSettings = useTaskStore((s) => s.updateSettings);

  const tasks = useTaskStore((s) => s.tasks);
  const projects = useTaskStore((s) => s.projects);
  const updateTask = useTaskStore((s) => s.updateTask);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const importWorkspaceData = useTaskStore((s) => s.importWorkspaceData);
  const resetDemoData = useTaskStore((s) => s.resetDemoData);

  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [email, setEmail] = useState(user.email);
  const [importText, setImportText] = useState("");
  const [feedbackText, setFeedbackText] = useState("");

  const reminderTasks = tasks.filter((t) => Boolean(t.reminderAt));

  const handleExportJson = () => {
    const payload = JSON.stringify({ tasks, projects, user }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "task-management-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Workspace exported as JSON");
  };

  const handleImportJson = () => {
    if (!importText.trim()) return;
    const res = importWorkspaceData(importText);
    if (res.ok) {
      toast.success("Workspace data imported");
      setImportText("");
      setModal(null);
    } else {
      toast.error(res.error ?? "Import failed");
    }
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      onClick={() => setModal(null)}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800 p-6 space-y-5 max-h-[88vh] overflow-y-auto"
      >
        {modal === "account" && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <User2 size={19} className="text-indigo-600" />
                Account Profile
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </label>

              <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
                <span>Role</span>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </label>

              <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="px-4 py-2 rounded-xl text-sm text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateUser({
                    name: name.trim() || "Sahil Gupta",
                    role: role.trim(),
                    email: email.trim(),
                  });
                  toast.success("Profile saved");
                  setModal(null);
                }}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </>
        )}

        {modal === "settings" && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <Settings size={19} className="text-indigo-600" />
                Workspace Settings
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              {[
                {
                  key: "compactCards" as const,
                  title: "Compact Task Cards",
                  desc: "Hide card descriptions on the Kanban board",
                },
                {
                  key: "showCompletedInToday" as const,
                  title: "Show Completed in Today's Tasks",
                  desc: "Keep finished tasks visible in the calendar sidebar",
                },
                {
                  key: "notificationsEnabled" as const,
                  title: "Activity Notifications",
                  desc: "Record notifications when tasks or projects are created",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-800/70"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-slate-100">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      {item.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({ [item.key]: !settings[item.key] })
                    }
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                      settings[item.key]
                        ? "bg-indigo-600"
                        : "bg-gray-300 dark:bg-slate-600"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        settings[item.key] ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  toast.success("Workspace reset to starter tasks");
                  setModal(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:underline cursor-pointer"
              >
                <RotateCcw size={14} /> Reset Demo Data
              </button>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                Done
              </button>
            </div>
          </>
        )}

        {modal === "reminders" && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <AlarmClock size={19} className="text-indigo-600" />
                Scheduled Reminders ({reminderTasks.length})
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2.5">
              {reminderTasks.length === 0 ? (
                <p className="text-sm text-gray-400 py-6 text-center">
                  No reminders set. Open any task to schedule a reminder.
                </p>
              ) : (
                reminderTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-100 dark:border-slate-800"
                  >
                    <div
                      onClick={() => {
                        setModal(null);
                        setSelectedTaskId(task.id);
                      }}
                      className="cursor-pointer min-w-0"
                    >
                      <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400">
                        {task.reminderAt?.replace("T", " at ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateTask(task.id, { reminderAt: undefined });
                        toast.success("Reminder cleared");
                      }}
                      className="text-xs text-gray-400 hover:text-rose-500 cursor-pointer shrink-0"
                    >
                      Clear
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {modal === "sync" && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <CloudSync size={19} className="text-indigo-600" />
                Local Sync & Backup
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-slate-400">
              All changes are automatically saved to your browser&apos;s local
              storage. Export a JSON backup or paste exported JSON to restore.
            </p>

            <button
              type="button"
              onClick={handleExportJson}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 dark:bg-indigo-600 text-white py-2.5 text-sm font-medium hover:bg-gray-800 dark:hover:bg-indigo-700 cursor-pointer"
            >
              <Download size={16} /> Export Workspace JSON
            </button>

            <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
              <textarea
                rows={4}
                placeholder="Paste exported JSON here to restore..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-xs p-3 outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleImportJson}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 hover:bg-indigo-100 cursor-pointer"
              >
                <Upload size={14} /> Import JSON
              </button>
            </div>
          </>
        )}

        {modal === "help" && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <CircleHelp size={19} className="text-indigo-600" />
                Help & Feedback
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <ul className="text-xs text-gray-600 dark:text-slate-300 space-y-2 bg-gray-50 dark:bg-slate-800/70 p-4 rounded-xl">
              <li>• Drag cards between columns or use the ••• menu to move tasks.</li>
              <li>• Click any task card to manage subtasks, reminders, and comments.</li>
              <li>• Click any date on the mini calendar to filter tasks for that day.</li>
              <li>• Use Filters & Sort in the top bar to narrow down large boards.</li>
            </ul>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!feedbackText.trim()) return;
                toast.success("Thanks for your feedback!");
                setFeedbackText("");
                setModal(null);
              }}
              className="space-y-2"
            >
              <textarea
                rows={3}
                placeholder="Share feedback or feature requests..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm p-3 outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                Send Feedback
              </button>
            </form>
          </>
        )}

        {modal === "about" && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <CircleAlert size={19} className="text-indigo-600" />
                About Todo App
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="text-sm text-gray-600 dark:text-slate-300 space-y-2">
              <p>
                A full-featured task & project management workspace built with
                React 19, TypeScript, Tailwind CSS v4, Zustand, dnd-kit,
                Recharts, and date-fns.
              </p>
              <p className="text-xs text-gray-400">Version 1.0.0</p>
            </div>
          </>
        )}

        {modal === "whats-new" && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <Sparkles size={19} className="text-indigo-600" />
                What&apos;s New
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2.5 text-sm text-gray-600 dark:text-slate-300">
              {[
                "Drag-and-drop Kanban board across To Do, In Progress, and Done",
                "Interactive Overview analytics with Recharts visualizations",
                "Project management with color tags and completion tracking",
                "Task checklists, comments, reminders, and local persistence",
                "Light & Dark theme toggle with interactive Calendar filter",
              ].map((feat) => (
                <div key={feat} className="flex items-start gap-2">
                  <Check size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function SidebarModals() {
  const modal = useTaskStore((s) => s.sidebarModal);

  if (!modal) return null;

  return <SidebarModalContent key={modal} modal={modal} />;
}
