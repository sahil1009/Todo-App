import {
  Menu,
  User2,
  Settings,
  CalendarDays,
  Zap,
  AlarmClock,
  Sun,
  Moon,
  ChevronRight,
  CircleHelp,
  CircleAlert,
  Sparkles,
  CloudSync,
} from "lucide-react";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";

type SidebarActionItem = {
  id: string;
  icon: LucideIcon;
  name: string;
  onClick: () => void;
  badge?: string;
};

type SidebarLinksProps = {
  links: SidebarActionItem[];
  isOpen: boolean;
};

function SidebarLinks({ links, isOpen }: SidebarLinksProps) {
  return (
    <div className="flex flex-col gap-1">
      {links.map((info) => {
        const Icon = info.icon;

        return (
          <button
            key={info.id}
            type="button"
            title={!isOpen ? info.name : undefined}
            onClick={info.onClick}
            className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors text-left w-full text-gray-700 dark:text-slate-200 ${
              isOpen ? "" : "justify-center"
            }`}
          >
            <Icon size={20} strokeWidth={1.6} className="shrink-0" />

            {isOpen && (
              <>
                <span className="text-side whitespace-nowrap truncate">
                  {info.name}
                </span>

                {info.badge ? (
                  <span className="ml-auto text-[11px] font-medium px-2 py-0.5 rounded-full bg-purple-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
                    {info.badge}
                  </span>
                ) : (
                  <ChevronRight
                    size={16}
                    strokeWidth={1.4}
                    className="ml-auto text-gray-400 shrink-0"
                  />
                )}
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);

  const theme = useTaskStore((s) => s.settings.theme);
  const toggleTheme = useTaskStore((s) => s.toggleTheme);
  const setActiveTab = useTaskStore((s) => s.setActiveTab);
  const setSidebarModal = useTaskStore((s) => s.setSidebarModal);
  const tasks = useTaskStore((s) => s.tasks);

  const reminderCount = tasks.filter((t) => Boolean(t.reminderAt)).length;

  const infoLink: SidebarActionItem[] = [
    {
      id: "account",
      icon: User2,
      name: "Account",
      onClick: () => setSidebarModal("account"),
    },
    {
      id: "settings",
      icon: Settings,
      name: "Settings",
      onClick: () => setSidebarModal("settings"),
    },
    {
      id: "calendar",
      icon: CalendarDays,
      name: "Calendar",
      onClick: () => {
        setActiveTab("All");
        toast.info("Select any date in the Calendar panel to filter tasks");
      },
    },
  ];

  const secondInfoLink: SidebarActionItem[] = [
    {
      id: "productivity",
      icon: Zap,
      name: "Productivity",
      onClick: () => setActiveTab("Overview"),
    },
    {
      id: "reminders",
      icon: AlarmClock,
      name: "Reminders",
      badge: reminderCount > 0 ? String(reminderCount) : undefined,
      onClick: () => setSidebarModal("reminders"),
    },
    {
      id: "theme",
      icon: theme === "dark" ? Moon : Sun,
      name: "Theme",
      badge: theme === "dark" ? "Dark" : "Light",
      onClick: () => {
        toggleTheme();
        toast.success(
          `Switched to ${theme === "light" ? "Dark" : "Light"} mode`,
        );
      },
    },
  ];

  const helpInfoLink: SidebarActionItem[] = [
    {
      id: "help",
      icon: CircleHelp,
      name: "Help & Feedback",
      onClick: () => setSidebarModal("help"),
    },
    {
      id: "about",
      icon: CircleAlert,
      name: "About",
      onClick: () => setSidebarModal("about"),
    },
    {
      id: "whats-new",
      icon: Sparkles,
      name: "What's New",
      onClick: () => setSidebarModal("whats-new"),
    },
    {
      id: "sync",
      icon: CloudSync,
      name: "Sync",
      onClick: () => setSidebarModal("sync"),
    },
  ];

  return (
    <aside
      className={`
        flex flex-col shrink-0
        py-5 px-3
        bg-white dark:bg-slate-900
        border-r border-gray-200 dark:border-slate-800
        transition-all duration-300 ease-in-out
        overflow-y-auto scrollbar-none
        min-h-dvh
        ${isOpen ? "w-64" : "w-16"}
      `}
    >
      {/* Header */}
      <div
        className={`flex items-center gap-3 min-h-11 ${
          isOpen ? "px-2" : "justify-center"
        }`}
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-800 dark:text-slate-100 transition-colors cursor-pointer"
          aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
        >
          <Menu size={24} strokeWidth={1.6} />
        </button>

        {isOpen && (
          <h1 className="font-semibold text-xl whitespace-nowrap text-gray-900 dark:text-slate-100">
            Todo App
          </h1>
        )}
      </div>

      {/* Account Section */}
      <div className="flex flex-col pt-3 mt-4 border-t border-gray-200 dark:border-slate-800">
        <SidebarLinks links={infoLink} isOpen={isOpen} />
      </div>

      {/* Productivity Section */}
      <div className="flex flex-col pt-3 mt-4 border-t border-gray-200 dark:border-slate-800">
        <SidebarLinks links={secondInfoLink} isOpen={isOpen} />
      </div>

      {/* Help Section */}
      <div className="flex flex-col pt-3 mt-4 border-t border-gray-200 dark:border-slate-800">
        <SidebarLinks links={helpInfoLink} isOpen={isOpen} />
      </div>
    </aside>
  );
}

export default Sidebar;
