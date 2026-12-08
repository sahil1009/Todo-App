import { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ListTodo,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import { useTaskStore } from "../store/useTaskStore";
import {
  PROJECT_COLORS,
  PRIORITY_STYLES,
  formatDisplayDate,
  isTaskOverdue,
} from "../utils/taskHelpers";

const PIE_COLORS = ["#f43f5e", "#f59e0b", "#10b981"];

function Overview() {
  const overviewRef = useRef<HTMLDivElement>(null);
  const tasks = useTaskStore((s) => s.tasks);
  const projects = useTaskStore((s) => s.projects);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const setActiveTab = useTaskStore((s) => s.setActiveTab);
  const setFilters = useTaskStore((s) => s.setFilters);

  const stats = useMemo(() => {
    const total = tasks.length;
    const todo = tasks.filter((t) => t.status === "todo").length;
    const inProgress = tasks.filter((t) => t.status === "in_progress").length;
    const done = tasks.filter((t) => t.status === "done").length;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
    const avgProgress =
      total > 0
        ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / total)
        : 0;
    return {
      total,
      todo,
      inProgress,
      done,
      overdue,
      completionRate,
      avgProgress,
    };
  }, [tasks]);

  const statusData = useMemo(
    () => [
      { name: "To Do", count: stats.todo },
      { name: "In Progress", count: stats.inProgress },
      { name: "Done", count: stats.done },
    ],
    [stats],
  );

  const priorityData = useMemo(
    () => [
      {
        name: "High",
        value: tasks.filter((t) => t.priority === "high").length,
      },
      {
        name: "Medium",
        value: tasks.filter((t) => t.priority === "medium").length,
      },
      {
        name: "Low",
        value: tasks.filter((t) => t.priority === "low").length,
      },
    ],
    [tasks],
  );

  const upcomingTasks = useMemo(() => {
    return [...tasks]
      .filter((t) => t.status !== "done")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const kpis = [
    {
      label: "Total Tasks",
      value: stats.total,
      sub: `${stats.avgProgress}% avg progress`,
      icon: ListTodo,
      bg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      sub: `${stats.todo} waiting in To Do`,
      icon: Clock,
      bg: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      label: "Completed",
      value: stats.done,
      sub: `${stats.completionRate}% completion rate`,
      icon: CheckCircle2,
      bg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      label: "Overdue",
      value: stats.overdue,
      sub: stats.overdue === 0 ? "All on schedule" : "Needs attention",
      icon: AlertTriangle,
      bg: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400",
    },
  ];

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-gsap='kpi-card']",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
      gsap.fromTo(
        "[data-gsap='overview-panel']",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          delay: 0.12,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
      document
        .querySelectorAll<HTMLElement>("[data-gsap='kpi-value']")
        .forEach((el) => {
          const target = Number(el.dataset.target ?? "0");
          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            duration: 0.65,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = String(Math.round(counter.val));
            },
          });
        });
    },
    { scope: overviewRef },
  );

  return (
    <div ref={overviewRef} className="px-5 lg:px-10 pb-10 space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              data-gsap="kpi-card"
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-xs flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <p
                  data-gsap="kpi-value"
                  data-target={kpi.value}
                  className="text-3xl font-bold text-gray-900 dark:text-slate-100 mt-1"
                >
                  {kpi.value}
                </p>
                <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">
                  {kpi.sub}
                </p>
              </div>
              <div className={`p-2.5 rounded-xl ${kpi.bg}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Status Distribution Bar Chart */}
        <div
          data-gsap="overview-panel"
          className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-xs"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <TrendingUp size={17} className="text-indigo-600" />
                Tasks by Status
              </h3>
              <p className="text-xs text-gray-400 dark:text-slate-500">
                Current workflow distribution across board columns
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} barSize={44}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(99, 102, 241, 0.08)" }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#4f46e5" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Pie Chart */}
        <div
          data-gsap="overview-panel"
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-xs flex flex-col"
        >
          <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100">
            Priority Breakdown
          </h3>
          <p className="text-xs text-gray-400 dark:text-slate-500 mb-2">
            Tasks grouped by urgency
          </p>

          <div className="h-52 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {priorityData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            {priorityData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx] }}
                />
                <span className="text-gray-600 dark:text-slate-300">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Projects Progress & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Project Completion */}
        <div
          data-gsap="overview-panel"
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-xs"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100">
              Project Progress
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab("Project")}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="space-y-4">
            {projects.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">
                No projects created yet.
              </p>
            ) : (
              projects.map((proj) => {
                const projTasks = tasks.filter((t) => t.projectId === proj.id);
                const doneCount = projTasks.filter(
                  (t) => t.status === "done",
                ).length;
                const pct =
                  projTasks.length > 0
                    ? Math.round(
                        projTasks.reduce((s, t) => s + t.progress, 0) /
                          projTasks.length,
                      )
                    : 0;
                return (
                  <div
                    key={proj.id}
                    onClick={() => {
                      setFilters({ projectId: proj.id });
                      setActiveTab("All");
                    }}
                    className="p-3 rounded-xl border border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${PROJECT_COLORS[proj.color].dot}`}
                        />
                        <span className="font-medium text-gray-900 dark:text-slate-100">
                          {proj.name}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-slate-400">
                        {doneCount}/{projTasks.length} done ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${PROJECT_COLORS[proj.color].bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div
          data-gsap="overview-panel"
          className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-xs"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100">
              Upcoming Deadlines
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab("List")}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Open list <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="space-y-2.5">
            {upcomingTasks.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">
                All tasks are completed!
              </p>
            ) : (
              upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">
                      Due {formatDisplayDate(task.dueDate)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${PRIORITY_STYLES[task.priority].badge}`}
                  >
                    {PRIORITY_STYLES[task.priority].label}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Overview;
