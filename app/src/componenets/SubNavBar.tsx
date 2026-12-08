import { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ListFilter, ArrowUpDown, Plus, Check } from "lucide-react";
import { useTaskStore } from "../store/useTaskStore";
import type {
  SortOption,
  TabType,
  TaskPriority,
  TaskStatus,
} from "../types/task";
import { countActiveFilters } from "../utils/taskHelpers";
import All from "../pages/All";
import Overview from "../pages/Overview";
import Project from "../pages/Project";
import List from "../pages/List";

const TABS: TabType[] = ["All", "Overview", "Project", "List"];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "manual", label: "Manual Order" },
  { value: "dueDateAsc", label: "Due Date (Earliest)" },
  { value: "dueDateDesc", label: "Due Date (Latest)" },
  { value: "priorityDesc", label: "Priority (High → Low)" },
  { value: "progressDesc", label: "Progress (High → Low)" },
  { value: "titleAsc", label: "Title (A → Z)" },
];

function SubNavBar() {
  const activeTab = useTaskStore((s) => s.activeTab);
  const setActiveTab = useTaskStore((s) => s.setActiveTab);
  const filters = useTaskStore((s) => s.filters);
  const setFilters = useTaskStore((s) => s.setFilters);
  const resetFilters = useTaskStore((s) => s.resetFilters);
  const sortBy = useTaskStore((s) => s.sortBy);
  const setSortBy = useTaskStore((s) => s.setSortBy);
  const projects = useTaskStore((s) => s.projects);
  const setCreateProjectOpen = useTaskStore((s) => s.setCreateProjectOpen);

  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!tabContentRef.current) return;
      gsap.fromTo(
        tabContentRef.current,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.25,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    },
    { dependencies: [activeTab], scope: tabContentRef },
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const activeFilterCount = countActiveFilters(filters);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 lg:px-10 py-4">
        {/* Left Side: All / Overview / Project / List Tabs */}
        <div className="flex items-center gap-6">
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`cursor-pointer border-b-2 pb-1 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-gray-900 dark:border-indigo-400 font-semibold text-gray-900 dark:text-slate-100"
                    : "border-transparent text-gray-400 hover:text-gray-700 dark:hover:text-slate-200"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Right Side: Filters, Sort, and Create Projects Button */}
        <div className="flex items-center gap-2.5">
          {/* Filter Dropdown */}
          <div ref={filterRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setFilterOpen((prev) => !prev);
                setSortOpen(false);
              }}
              className={`flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium shadow-xs transition-colors ${
                activeFilterCount > 0
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800"
                  : "bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
            >
              <ListFilter className="h-4 w-4" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[10px]">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {filterOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-2xl p-4 space-y-3 z-40 animate-dropdown">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-900 dark:text-slate-100">
                    Filter Tasks
                  </span>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
                  <span>Priority</span>
                  <select
                    value={filters.priority}
                    onChange={(e) =>
                      setFilters({
                        priority: e.target.value as TaskPriority | "all",
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-2.5 py-1.5 text-xs outline-none"
                  >
                    <option value="all">All Priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </label>

                <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
                  <span>Status</span>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      setFilters({
                        status: e.target.value as TaskStatus | "all",
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-2.5 py-1.5 text-xs outline-none"
                  >
                    <option value="all">All Statuses</option>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>

                <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 space-y-1">
                  <span>Project</span>
                  <select
                    value={filters.projectId}
                    onChange={(e) => setFilters({ projectId: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-100 px-2.5 py-1.5 text-xs outline-none"
                  >
                    <option value="all">All Projects</option>
                    <option value="unassigned">Unassigned</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Sort Dropdown */}
          <div ref={sortRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setSortOpen((prev) => !prev);
                setFilterOpen(false);
              }}
              className={`flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium shadow-xs transition-colors ${
                sortBy !== "manual"
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800"
                  : "bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
            >
              <ArrowUpDown className="h-4 w-4" />
              <span>Sort</span>
            </button>

            {sortOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-40 animate-dropdown">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.value);
                      setSortOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                      sortBy === opt.value
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Create Projects */}
          <button
            type="button"
            onClick={() => setCreateProjectOpen(true)}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Create Projects</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div ref={tabContentRef} className="flex-1">
        {activeTab === "All" && <All />}
        {activeTab === "Overview" && <Overview />}
        {activeTab === "Project" && <Project />}
        {activeTab === "List" && <List />}
      </div>
    </>
  );
}

export default SubNavBar;
