import { create } from "zustand";
import { persist } from "zustand/middleware";
import { format, addDays, subDays } from "date-fns";
import type {
  AppNotification,
  AppSettings,
  FilterState,
  Project,
  ProjectColor,
  SidebarModalType,
  SortOption,
  TabType,
  Task,
  TaskPriority,
  TaskStatus,
  UserProfile,
} from "../types/task";

const today = new Date();
const fmt = (d: Date) => format(d, "yyyy-MM-dd");

const initialProjects: Project[] = [
  {
    id: "proj-1",
    name: "Mobile App Redesign",
    description: "End-to-end iOS & Android UI overhaul with responsive tokens.",
    color: "indigo",
    dueDate: fmt(addDays(today, 7)),
    createdAt: fmt(subDays(today, 10)),
  },
  {
    id: "proj-2",
    name: "API & Auth Service",
    description: "JWT refresh tokens, rate limiting, and RBAC endpoints.",
    color: "emerald",
    dueDate: fmt(addDays(today, 12)),
    createdAt: fmt(subDays(today, 8)),
  },
  {
    id: "proj-3",
    name: "Marketing Launch",
    description: "Landing page copy, interactive demo, and launch assets.",
    color: "amber",
    dueDate: fmt(addDays(today, 4)),
    createdAt: fmt(subDays(today, 5)),
  },
];

const initialTasks: Task[] = [
  {
    id: "task-1",
    title: "Mobile app design",
    description: "Wireframing, color system, 8pt grid, and responsive breakpoints",
    status: "todo",
    priority: "high",
    progress: 40,
    dueDate: fmt(today),
    projectId: "proj-1",
    subtasks: [
      { id: "st-1", title: "Define typography & color palette", completed: true },
      { id: "st-2", title: "Create home screen wireframes", completed: true },
      { id: "st-3", title: "Design dark mode variants", completed: false },
      { id: "st-4", title: "Review responsive grid layouts", completed: false },
      { id: "st-5", title: "Export Figma component specs", completed: false },
    ],
    commentsList: [
      {
        id: "c-1",
        author: "Sahil Gupta",
        text: "Updated the spacing tokens to match the new design system.",
        createdAt: "2 hours ago",
      },
      {
        id: "c-2",
        author: "Alex Rivera",
        text: "Looks clean! Check contrast on secondary badges.",
        createdAt: "1 hour ago",
      },
    ],
    reminderAt: `${fmt(today)}T16:00`,
    createdAt: fmt(subDays(today, 3)),
  },
  {
    id: "task-2",
    title: "Implement OAuth2 login flow",
    description: "Add Google & GitHub sign-in callbacks with session persistence",
    status: "todo",
    priority: "high",
    progress: 20,
    dueDate: fmt(addDays(today, 1)),
    projectId: "proj-2",
    subtasks: [
      { id: "st-6", title: "Register OAuth provider apps", completed: true },
      { id: "st-7", title: "Build callback route handler", completed: false },
      { id: "st-8", title: "Write integration tests", completed: false },
      { id: "st-9", title: "Handle token expiry edge cases", completed: false },
      { id: "st-10", title: "Update security documentation", completed: false },
    ],
    commentsList: [
      {
        id: "c-3",
        author: "Sahil Gupta",
        text: "Callback URLs configured in staging environment.",
        createdAt: "Yesterday",
      },
    ],
    createdAt: fmt(subDays(today, 2)),
  },
  {
    id: "task-3",
    title: "Draft launch blog post",
    description: "Highlight key productivity features, Kanban board, and analytics",
    status: "todo",
    priority: "medium",
    progress: 0,
    dueDate: fmt(addDays(today, 3)),
    projectId: "proj-3",
    subtasks: [],
    commentsList: [],
    createdAt: fmt(subDays(today, 1)),
  },
  {
    id: "task-4",
    title: "Interactive Kanban drag & drop",
    description: "Enable smooth card sorting across Todo, In Progress, and Done",
    status: "in_progress",
    priority: "high",
    progress: 75,
    dueDate: fmt(today),
    projectId: "proj-1",
    subtasks: [
      { id: "st-11", title: "Set up dnd-kit sensors", completed: true },
      { id: "st-12", title: "Add cross-column drop handling", completed: true },
      { id: "st-13", title: "Sync card progress automatically", completed: true },
      { id: "st-14", title: "Polish drag overlay shadow", completed: false },
    ],
    commentsList: [
      {
        id: "c-4",
        author: "Sahil Gupta",
        text: "Pointer activation distance of 6px prevents accidental drags.",
        createdAt: "3 hours ago",
      },
    ],
    reminderAt: `${fmt(today)}T18:30`,
    createdAt: fmt(subDays(today, 4)),
  },
  {
    id: "task-5",
    title: "Database query optimization",
    description: "Add composite indexes on task status and due_date columns",
    status: "in_progress",
    priority: "medium",
    progress: 50,
    dueDate: fmt(addDays(today, 2)),
    projectId: "proj-2",
    subtasks: [
      { id: "st-15", title: "Profile slow queries with EXPLAIN", completed: true },
      { id: "st-16", title: "Benchmark migration in staging", completed: false },
    ],
    commentsList: [],
    createdAt: fmt(subDays(today, 2)),
  },
  {
    id: "task-6",
    title: "Hero banner & social previews",
    description: "Export OpenGraph images and interactive product screenshots",
    status: "in_progress",
    priority: "low",
    progress: 60,
    dueDate: fmt(addDays(today, 4)),
    projectId: "proj-3",
    subtasks: [],
    commentsList: [
      {
        id: "c-5",
        author: "Maya Lin",
        text: "1200x630 PNG assets look crisp on Retina displays.",
        createdAt: "5 hours ago",
      },
    ],
    createdAt: fmt(subDays(today, 3)),
  },
  {
    id: "task-7",
    title: "Project architecture & Vite setup",
    description: "Configured React 19, Tailwind CSS v4, TypeScript, and ESLint",
    status: "done",
    priority: "medium",
    progress: 100,
    dueDate: fmt(subDays(today, 1)),
    projectId: "proj-1",
    subtasks: [
      { id: "st-17", title: "Initialize Vite TypeScript app", completed: true },
      { id: "st-18", title: "Configure Tailwind v4 plugin", completed: true },
    ],
    commentsList: [
      {
        id: "c-6",
        author: "Sahil Gupta",
        text: "Build pipeline and hot reload verified.",
        createdAt: "2 days ago",
      },
    ],
    createdAt: fmt(subDays(today, 6)),
  },
  {
    id: "task-8",
    title: "API rate limiter middleware",
    description: "Sliding window protection for public endpoints",
    status: "done",
    priority: "high",
    progress: 100,
    dueDate: fmt(today),
    projectId: "proj-2",
    subtasks: [],
    commentsList: [],
    createdAt: fmt(subDays(today, 5)),
  },
];

const initialNotifications: AppNotification[] = [
  {
    id: "notif-1",
    title: "Due Today",
    message: '"Mobile app design" and 2 other tasks are due today.',
    time: "Just now",
    read: false,
    taskId: "task-1",
  },
  {
    id: "notif-2",
    title: "Reminder Scheduled",
    message: 'Reminder set for "Interactive Kanban drag & drop" at 18:30.',
    time: "1h ago",
    read: false,
    taskId: "task-4",
  },
  {
    id: "notif-3",
    title: "Task Completed",
    message: '"API rate limiter middleware" was moved to Done.',
    time: "Yesterday",
    read: true,
    taskId: "task-8",
  },
];

export interface NewTaskInput {
  title: string;
  description: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  projectId?: string | null;
  progress?: number;
  reminderAt?: string;
}

export interface NewProjectInput {
  name: string;
  description: string;
  color: ProjectColor;
  dueDate: string;
}

interface TaskStoreState {
  tasks: Task[];
  projects: Project[];
  notifications: AppNotification[];
  user: UserProfile;
  settings: AppSettings;

  // UI & Navigation state
  activeTab: TabType;
  searchQuery: string;
  filters: FilterState;
  sortBy: SortOption;
  selectedTaskId: string | null;
  isCreateProjectOpen: boolean;
  isCreateTaskOpen: boolean;
  createTaskDefaultStatus: TaskStatus;
  sidebarModal: SidebarModalType;

  // Actions - Navigation & UI
  setActiveTab: (tab: TabType) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (patch: Partial<FilterState>) => void;
  resetFilters: () => void;
  setSortBy: (sort: SortOption) => void;
  setSelectedTaskId: (id: string | null) => void;
  openCreateTaskModal: (defaultStatus?: TaskStatus) => void;
  closeCreateTaskModal: () => void;
  setCreateProjectOpen: (open: boolean) => void;
  setSidebarModal: (modal: SidebarModalType) => void;

  // Actions - Tasks
  addTask: (input: NewTaskInput) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  moveTaskStatus: (id: string, status: TaskStatus) => void;
  reorderTasksInColumn: (activeId: string, overId: string) => void;
  deleteTask: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  addComment: (taskId: string, text: string) => void;

  // Actions - Projects
  addProject: (input: NewProjectInput) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  // Actions - Profile, Settings, Notifications, Sync
  updateUser: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  importWorkspaceData: (rawJson: string) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const defaultFilters: FilterState = {
  priority: "all",
  projectId: "all",
  status: "all",
  selectedDate: null,
};

const computeProgressFromSubtasks = (
  subtasks: Task["subtasks"],
  fallback: number,
  status: TaskStatus,
) => {
  if (status === "done") return 100;
  if (subtasks.length === 0) return fallback;
  const doneCount = subtasks.filter((s) => s.completed).length;
  return Math.round((doneCount / subtasks.length) * 100);
};

export const useTaskStore = create<TaskStoreState>()(
  persist(
    (set, get) => ({
      tasks: initialTasks,
      projects: initialProjects,
      notifications: initialNotifications,
      user: {
        name: "Sahil Gupta",
        role: "Product Engineer",
        email: "sahil.gupta@taskflow.dev",
      },
      settings: {
        theme: "light",
        compactCards: false,
        showCompletedInToday: true,
        notificationsEnabled: true,
      },

      activeTab: "All",
      searchQuery: "",
      filters: defaultFilters,
      sortBy: "manual",
      selectedTaskId: null,
      isCreateProjectOpen: false,
      isCreateTaskOpen: false,
      createTaskDefaultStatus: "todo",
      sidebarModal: null,

      setActiveTab: (tab) => set({ activeTab: tab }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setFilters: (patch) =>
        set((state) => ({ filters: { ...state.filters, ...patch } })),
      resetFilters: () => set({ filters: defaultFilters }),
      setSortBy: (sort) => set({ sortBy: sort }),
      setSelectedTaskId: (id) => set({ selectedTaskId: id }),
      openCreateTaskModal: (defaultStatus = "todo") =>
        set({ isCreateTaskOpen: true, createTaskDefaultStatus: defaultStatus }),
      closeCreateTaskModal: () => set({ isCreateTaskOpen: false }),
      setCreateProjectOpen: (open) => set({ isCreateProjectOpen: open }),
      setSidebarModal: (modal) => set({ sidebarModal: modal }),

      addTask: (input) => {
        const status = input.status ?? "todo";
        const newTask: Task = {
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: input.title.trim(),
          description: input.description.trim(),
          status,
          priority: input.priority ?? "medium",
          progress:
            status === "done"
              ? 100
              : (input.progress ?? (status === "in_progress" ? 30 : 0)),
          dueDate: input.dueDate || fmt(today),
          projectId: input.projectId ?? null,
          subtasks: [],
          commentsList: [],
          reminderAt: input.reminderAt || undefined,
          createdAt: fmt(today),
        };
        set((state) => ({
          tasks: [newTask, ...state.tasks],
          notifications: state.settings.notificationsEnabled
            ? [
                {
                  id: `notif-${Date.now()}`,
                  title: "Task Created",
                  message: `Added "${newTask.title}" to ${
                    status === "todo"
                      ? "To do"
                      : status === "in_progress"
                        ? "In Progress"
                        : "Done"
                  }.`,
                  time: "Just now",
                  read: false,
                  taskId: newTask.id,
                },
                ...state.notifications,
              ]
            : state.notifications,
        }));
        return newTask;
      },

      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== id) return t;
            const nextStatus = patch.status ?? t.status;
            let nextProgress = patch.progress ?? t.progress;
            if (patch.status === "done" && patch.progress === undefined) {
              nextProgress = 100;
            } else if (
              patch.status === "todo" &&
              t.status === "done" &&
              patch.progress === undefined
            ) {
              nextProgress = t.subtasks.length
                ? computeProgressFromSubtasks(t.subtasks, 0, "todo")
                : 0;
            }
            return {
              ...t,
              ...patch,
              status: nextStatus,
              progress: Math.max(0, Math.min(100, nextProgress)),
            };
          }),
        })),

      moveTaskStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== id) return t;
            let nextProgress = t.progress;
            if (status === "done") nextProgress = 100;
            else if (status === "in_progress" && t.progress === 0)
              nextProgress = 25;
            else if (status === "in_progress" && t.progress === 100)
              nextProgress = 75;
            else if (status === "todo" && t.progress === 100)
              nextProgress = computeProgressFromSubtasks(t.subtasks, 0, "todo");
            return { ...t, status, progress: nextProgress };
          }),
        })),

      reorderTasksInColumn: (activeId, overId) =>
        set((state) => {
          const oldIdx = state.tasks.findIndex((t) => t.id === activeId);
          const newIdx = state.tasks.findIndex((t) => t.id === overId);
          if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return state;
          const next = [...state.tasks];
          const [moved] = next.splice(oldIdx, 1);
          next.splice(newIdx, 0, moved);
          return { tasks: next };
        }),

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
          selectedTaskId: state.selectedTaskId === id ? null : state.selectedTaskId,
        })),

      toggleSubtask: (taskId, subtaskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const subtasks = t.subtasks.map((s) =>
              s.id === subtaskId ? { ...s, completed: !s.completed } : s,
            );
            return {
              ...t,
              subtasks,
              progress: computeProgressFromSubtasks(subtasks, t.progress, t.status),
            };
          }),
        })),

      addSubtask: (taskId, title) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== taskId || !title.trim()) return t;
            const subtasks = [
              ...t.subtasks,
              {
                id: `st-${Date.now()}`,
                title: title.trim(),
                completed: false,
              },
            ];
            return {
              ...t,
              subtasks,
              progress: computeProgressFromSubtasks(subtasks, t.progress, t.status),
            };
          }),
        })),

      deleteSubtask: (taskId, subtaskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== taskId) return t;
            const subtasks = t.subtasks.filter((s) => s.id !== subtaskId);
            return {
              ...t,
              subtasks,
              progress: computeProgressFromSubtasks(subtasks, t.progress, t.status),
            };
          }),
        })),

      addComment: (taskId, text) => {
        if (!text.trim()) return;
        const author = get().user.name || "Sahil Gupta";
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  commentsList: [
                    ...t.commentsList,
                    {
                      id: `c-${Date.now()}`,
                      author,
                      text: text.trim(),
                      createdAt: "Just now",
                    },
                  ],
                }
              : t,
          ),
        }));
      },

      addProject: (input) => {
        const project: Project = {
          id: `proj-${Date.now()}`,
          name: input.name.trim(),
          description: input.description.trim(),
          color: input.color,
          dueDate: input.dueDate || fmt(addDays(today, 7)),
          createdAt: fmt(today),
        };
        set((state) => ({
          projects: [project, ...state.projects],
          notifications: state.settings.notificationsEnabled
            ? [
                {
                  id: `notif-${Date.now()}`,
                  title: "Project Created",
                  message: `Created project "${project.name}".`,
                  time: "Just now",
                  read: false,
                },
                ...state.notifications,
              ]
            : state.notifications,
        }));
        return project;
      },

      updateProject: (id, patch) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...patch } : p,
          ),
        })),

      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          tasks: state.tasks.map((t) =>
            t.projectId === id ? { ...t, projectId: null } : t,
          ),
          filters:
            state.filters.projectId === id
              ? { ...state.filters, projectId: "all" }
              : state.filters,
        })),

      updateUser: (patch) =>
        set((state) => ({ user: { ...state.user, ...patch } })),

      updateSettings: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),

      toggleTheme: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            theme: state.settings.theme === "light" ? "dark" : "light",
          },
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      clearNotifications: () => set({ notifications: [] }),

      importWorkspaceData: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson);
          if (!Array.isArray(parsed.tasks) || !Array.isArray(parsed.projects)) {
            return { ok: false, error: "JSON must include tasks and projects arrays." };
          }
          set({
            tasks: parsed.tasks,
            projects: parsed.projects,
            user: parsed.user ?? get().user,
          });
          return { ok: true };
        } catch {
          return { ok: false, error: "Invalid JSON format." };
        }
      },

      resetDemoData: () =>
        set({
          tasks: initialTasks,
          projects: initialProjects,
          notifications: initialNotifications,
          filters: defaultFilters,
          searchQuery: "",
          sortBy: "manual",
        }),
    }),
    {
      name: "task-management-workspace-v1",
      partialize: (state) => ({
        tasks: state.tasks,
        projects: state.projects,
        notifications: state.notifications,
        user: state.user,
        settings: state.settings,
      }),
    },
  ),
);
