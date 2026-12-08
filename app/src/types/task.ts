export type TaskStatus = "todo" | "in_progress" | "done";

export type TaskPriority = "low" | "medium" | "high";

export type TabType = "All" | "Overview" | "Project" | "List";

export type SortOption =
  | "manual"
  | "dueDateAsc"
  | "dueDateDesc"
  | "priorityDesc"
  | "progressDesc"
  | "titleAsc";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  dueDate: string; // YYYY-MM-DD
  projectId: string | null;
  subtasks: Subtask[];
  commentsList: TaskComment[];
  reminderAt?: string;
  createdAt: string;
}

export type ProjectColor =
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "sky"
  | "violet";

export interface Project {
  id: string;
  name: string;
  description: string;
  color: ProjectColor;
  dueDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  taskId?: string;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
}

export interface AppSettings {
  theme: "light" | "dark";
  compactCards: boolean;
  showCompletedInToday: boolean;
  notificationsEnabled: boolean;
}

export interface FilterState {
  priority: TaskPriority | "all";
  projectId: string | "all";
  status: TaskStatus | "all";
  selectedDate: string | null;
}

export type SidebarModalType =
  | null
  | "account"
  | "settings"
  | "reminders"
  | "help"
  | "about"
  | "whats-new"
  | "sync";
