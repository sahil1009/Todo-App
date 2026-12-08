import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays, CheckCircle2, Circle, X } from "lucide-react";
import { useTaskStore } from "../store/useTaskStore";
import { PRIORITY_STYLES, PROJECT_COLORS } from "../utils/taskHelpers";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function CalendarPanel() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-gsap='cal-card']",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    },
    { scope: containerRef },
  );

  const tasks = useTaskStore((s) => s.tasks);
  const projects = useTaskStore((s) => s.projects);
  const selectedDate = useTaskStore((s) => s.filters.selectedDate);
  const showCompletedInToday = useTaskStore(
    (s) => s.settings.showCompletedInToday,
  );
  const setFilters = useTaskStore((s) => s.setFilters);
  const setSelectedTaskId = useTaskStore((s) => s.setSelectedTaskId);
  const moveTaskStatus = useTaskStore((s) => s.moveTaskStatus);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tasks) {
      map.set(t.dueDate, (map.get(t.dueDate) ?? 0) + 1);
    }
    return map;
  }, [tasks]);

  const focusDateIso = selectedDate ?? format(new Date(), "yyyy-MM-dd");

  const focusTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (t.dueDate !== focusDateIso) return false;
      if (!showCompletedInToday && t.status === "done") return false;
      return true;
    });
  }, [tasks, focusDateIso, showCompletedInToday]);

  const handleDateClick = (day: Date) => {
    const iso = format(day, "yyyy-MM-dd");
    setFilters({ selectedDate: selectedDate === iso ? null : iso });
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-5">
      {/* Mini Calendar */}
      <div
        data-gsap="cal-card"
        className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-gray-100 dark:border-slate-800 shadow-xs"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100 flex items-center gap-2">
            <CalendarDays size={17} className="text-indigo-600" />
            {format(currentMonth, "MMMM yyyy")}
          </h2>

          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setCurrentMonth((m) => subMonths(m, 1))}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-gray-400 dark:text-slate-500 mb-1.5">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const iso = format(day, "yyyy-MM-dd");
            const inMonth = isSameMonth(day, currentMonth);
            const todayFlag = isToday(day);
            const isSelected = selectedDate
              ? isSameDay(day, parseISO(selectedDate))
              : false;
            const taskCount = tasksByDate.get(iso) ?? 0;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => handleDateClick(day)}
                className={`relative h-8 w-full rounded-lg text-xs font-medium flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-indigo-600 text-white"
                    : todayFlag
                      ? "bg-indigo-50 text-indigo-700 font-semibold dark:bg-indigo-950/70 dark:text-indigo-300"
                      : inMonth
                        ? "text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800"
                        : "text-gray-300 dark:text-slate-600 hover:bg-gray-50 dark:hover:bg-slate-800/40"
                }`}
              >
                <span>{format(day, "d")}</span>
                {taskCount > 0 && (
                  <span
                    className={`w-1 h-1 rounded-full mt-0.5 ${
                      isSelected ? "bg-white" : "bg-indigo-500"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {selectedDate && (
          <button
            type="button"
            onClick={() => setFilters({ selectedDate: null })}
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-950 py-1.5 rounded-xl cursor-pointer transition-colors"
          >
            <X size={13} />
            Clear date filter ({format(parseISO(selectedDate), "MMM d")})
          </button>
        )}
      </div>

      {/* Today's Projects / Tasks */}
      <div
        data-gsap="cal-card"
        className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-gray-100 dark:border-slate-800 shadow-xs"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-slate-100">
            {selectedDate
              ? `Tasks for ${format(parseISO(selectedDate), "MMM d")}`
              : "Today's Tasks"}
          </h2>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">
            {focusTasks.length}
          </span>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto scrollbar-none">
          {focusTasks.length === 0 ? (
            <p className="text-xs text-gray-400 dark:text-slate-500 py-4 text-center">
              No tasks scheduled for this day.
            </p>
          ) : (
            focusTasks.map((task) => {
              const project = projects.find((p) => p.id === task.projectId);
              const isDone = task.status === "done";
              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl border border-gray-100 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                >
                  <button
                    type="button"
                    aria-label={isDone ? "Mark as to do" : "Mark as done"}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveTaskStatus(task.id, isDone ? "todo" : "done");
                    }}
                    className="mt-0.5 text-gray-400 hover:text-indigo-600 cursor-pointer shrink-0"
                  >
                    {isDone ? (
                      <CheckCircle2 size={17} className="text-emerald-500" />
                    ) : (
                      <Circle size={17} />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium truncate ${
                        isDone
                          ? "line-through text-gray-400 dark:text-slate-500"
                          : "text-gray-800 dark:text-slate-200"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${PRIORITY_STYLES[task.priority].dot}`}
                      />
                      <span className="text-[11px] text-gray-500 dark:text-slate-400">
                        {task.progress}%
                      </span>
                      {project && (
                        <span
                          className={`text-[10.5px] px-1.5 py-0.5 rounded-md truncate ${PROJECT_COLORS[project.color].bg} ${PROJECT_COLORS[project.color].text}`}
                        >
                          {project.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
