import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FolderKanban, Plus, Trash2, Calendar, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";
import { PROJECT_COLORS, formatDisplayDate } from "../utils/taskHelpers";

function Project() {
  const containerRef = useRef<HTMLDivElement>(null);
  const projects = useTaskStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const setCreateProjectOpen = useTaskStore((s) => s.setCreateProjectOpen);
  const deleteProject = useTaskStore((s) => s.deleteProject);
  const setFilters = useTaskStore((s) => s.setFilters);
  const setActiveTab = useTaskStore((s) => s.setActiveTab);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-gsap='project-card']",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="px-5 lg:px-10 pb-10 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">
            Projects ({projects.length})
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Click a project to view its tasks on the board.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateProjectOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 cursor-pointer transition-colors"
        >
          <Plus size={15} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-gray-100 dark:border-slate-800">
          <FolderKanban
            size={36}
            className="mx-auto text-gray-300 dark:text-slate-600 mb-3"
          />
          <p className="text-sm font-medium text-gray-700 dark:text-slate-300">
            No projects yet
          </p>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-1 mb-4">
            Organize your tasks into dedicated projects with deadlines.
          </p>
          <button
            type="button"
            onClick={() => setCreateProjectOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Plus size={14} /> Create First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((proj) => {
            const projTasks = tasks.filter((t) => t.projectId === proj.id);
            const doneCount = projTasks.filter(
              (t) => t.status === "done",
            ).length;
            const inProgressCount = projTasks.filter(
              (t) => t.status === "in_progress",
            ).length;
            const avgProgress =
              projTasks.length > 0
                ? Math.round(
                    projTasks.reduce((sum, t) => sum + t.progress, 0) /
                      projTasks.length,
                  )
                : 0;
            const palette = PROJECT_COLORS[proj.color];

            return (
              <div
                key={proj.id}
                data-gsap="project-card"
                onClick={() => {
                  setFilters({ projectId: proj.id });
                  setActiveTab("All");
                }}
                className="group bg-white dark:bg-slate-900 rounded-2xl p-5 border border-gray-100 dark:border-slate-800 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${palette.bg} ${palette.text}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${palette.dot}`} />
                      {projTasks.length} Tasks
                    </span>

                    <button
                      type="button"
                      aria-label={`Delete ${proj.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteProject(proj.id);
                        toast.success(`Deleted project "${proj.name}"`);
                      }}
                      className="p-1.5 rounded-lg text-gray-300 dark:text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <h3 className="text-base font-semibold text-gray-900 dark:text-slate-100">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-1.5 line-clamp-2 min-h-8">
                    {proj.description || "No description provided."}
                  </p>

                  {/* Progress */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-gray-500 dark:text-slate-400">
                        {doneCount} Done · {inProgressCount} Active
                      </span>
                      <span className="font-semibold text-gray-800 dark:text-slate-200">
                        {avgProgress}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${palette.bar}`}
                        style={{ width: `${avgProgress}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-slate-400">
                    <Calendar size={14} />
                    {formatDisplayDate(proj.dueDate)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                    Open Board <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Project;
