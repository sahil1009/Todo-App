import { X } from "lucide-react";
import { useTaskStore } from "../store/useTaskStore";
import TaskBoard from "../task/TaskBoard";
import { CalendarPanel } from "../components/CalendarPanel";
import { countActiveFilters } from "../utils/taskHelpers";

function All() {
  const filters = useTaskStore((s) => s.filters);
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const projects = useTaskStore((s) => s.projects);
  const resetFilters = useTaskStore((s) => s.resetFilters);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);

  const activeFilterCount = countActiveFilters(filters);

  return (
    <div className="px-5 lg:px-10 pb-8">
      {/* Active filter banner if any */}
      {(activeFilterCount > 0 || searchQuery.trim()) && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-gray-500 dark:text-slate-400 font-medium">
            Active filters:
          </span>
          {searchQuery.trim() && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200">
              Search: "{searchQuery}"
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="hover:text-rose-500 cursor-pointer"
              >
                <X size={12} />
              </button>
            </span>
          )}
          {filters.priority !== "all" && (
            <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 capitalize">
              Priority: {filters.priority}
            </span>
          )}
          {filters.status !== "all" && (
            <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200">
              Status: {filters.status.replace("_", " ")}
            </span>
          )}
          {filters.projectId !== "all" && (
            <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200">
              Project:{" "}
              {filters.projectId === "unassigned"
                ? "Unassigned"
                : (projects.find((p) => p.id === filters.projectId)?.name ??
                  "Unknown")}
            </span>
          )}
          {filters.selectedDate && (
            <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200">
              Date: {filters.selectedDate}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              resetFilters();
              setSearchQuery("");
            }}
            className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline cursor-pointer ml-1"
          >
            Reset all
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
        <TaskBoard />
        <CalendarPanel />
      </div>
    </div>
  );
}

export default All;
