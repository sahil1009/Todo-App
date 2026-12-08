import { useState, useRef, useEffect } from "react";
import { BellRing, Search, UserCircle, X, CheckCheck } from "lucide-react";
import { useTaskStore } from "../store/useTaskStore";
import SubNavBar from "./SubNavBar";

function TopSection() {
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const user = useTaskStore((s) => s.user);
  const notifications = useTaskStore((s) => s.notifications);
  const markNotificationRead = useTaskStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useTaskStore(
    (s) => s.markAllNotificationsRead,
  );
  const clearNotifications = useTaskStore((s) => s.clearNotifications);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const setSidebarModal = useTaskStore((s) => s.setSidebarModal);

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

  return (
    <div className="flex-1 min-w-0 bg-purple-50 dark:bg-slate-950 min-h-dvh flex flex-col transition-colors">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 lg:px-10 pt-3 pb-1">
        <div className="relative w-full sm:w-88 h-12 flex items-center">
          <input
            type="text"
            placeholder="Search Task..."
            spellCheck={false}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-sm w-full shadow-[0_4px_15px_rgba(0,0,0,0.08)] dark:shadow-none border border-transparent dark:border-slate-800 py-2.5 pl-4 pr-10 rounded-xl bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 outline-none focus:border-indigo-400"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="cursor-pointer absolute right-3 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200"
            >
              <X size={16} />
            </button>
          ) : (
            <Search
              strokeWidth={1.5}
              className="pointer-events-none absolute right-3.5 h-4 w-4 text-gray-400"
            />
          )}
        </div>

        <div className="flex items-center gap-4 ml-auto">
          {/* Notification Bell & Popover */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 text-gray-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <BellRing strokeWidth={1.6} size={21} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-purple-50 dark:ring-slate-950" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-2xl z-40 overflow-hidden animate-dropdown">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-800">
                  <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                    Notifications ({unreadCount})
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        <CheckCheck size={13} /> Read all
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearNotifications}
                        className="text-gray-400 hover:text-rose-500 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-slate-800">
                  {notifications.length === 0 ? (
                    <p className="py-8 text-center text-xs text-gray-400">
                      No notifications
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.taskId) {
                            setSelectedTaskId(n.taskId);
                            setNotifOpen(false);
                          }
                        }}
                        className={`px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/60 transition-colors ${
                          !n.read ? "bg-indigo-50/40 dark:bg-indigo-950/20" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-gray-900 dark:text-slate-100">
                            {n.title}
                          </span>
                          <span className="text-[11px] text-gray-400">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
                          {n.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <button
            type="button"
            onClick={() => setSidebarModal("account")}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-800 text-gray-800 dark:text-slate-100 transition-colors cursor-pointer"
          >
            <span className="text-sm font-medium">{user.name}</span>
            <UserCircle strokeWidth={1.4} size={28} />
          </button>
        </div>
      </div>

      <SubNavBar />
    </div>
  );
}

export default TopSection;
