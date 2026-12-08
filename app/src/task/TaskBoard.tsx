import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { toast } from "sonner";
import { useTaskStore } from "../store/useTaskStore";
import { filterAndSortTasks, STATUS_LABELS } from "../utils/taskHelpers";
import type { TaskStatus } from "../types/task";
import Todo from "./Todo";
import InProgress from "./InProgress";
import Done from "./Done";
import { TaskCard } from "./TaskCard";

function TaskBoard() {
  const tasks = useTaskStore((s) => s.tasks);
  const searchQuery = useTaskStore((s) => s.searchQuery);
  const filters = useTaskStore((s) => s.filters);
  const sortBy = useTaskStore((s) => s.sortBy);
  const moveTaskStatus = useTaskStore((s) => s.moveTaskStatus);
  const reorderTasksInColumn = useTaskStore((s) => s.reorderTasksInColumn);

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-gsap='board-col']",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
      gsap.fromTo(
        "[data-gsap='task-card']",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          stagger: 0.04,
          delay: 0.08,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    },
    { scope: boardRef },
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const visibleTasks = useMemo(
    () => filterAndSortTasks(tasks, searchQuery, filters, sortBy),
    [tasks, searchQuery, filters, sortBy],
  );

  const todoTasks = useMemo(
    () => visibleTasks.filter((t) => t.status === "todo"),
    [visibleTasks],
  );
  const inProgressTasks = useMemo(
    () => visibleTasks.filter((t) => t.status === "in_progress"),
    [visibleTasks],
  );
  const doneTasks = useMemo(
    () => visibleTasks.filter((t) => t.status === "done"),
    [visibleTasks],
  );

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) ?? null,
    [tasks, activeTaskId],
  );

  const resolveDropStatus = (overId: string): TaskStatus | null => {
    if (overId === "column-todo") return "todo";
    if (overId === "column-in_progress") return "in_progress";
    if (overId === "column-done") return "done";
    const overTask = tasks.find((t) => t.id === overId);
    return overTask ? overTask.status : null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const currentTask = tasks.find((t) => t.id === activeId);
    if (!currentTask) return;

    const targetStatus = resolveDropStatus(overId);
    if (targetStatus && currentTask.status !== targetStatus) {
      moveTaskStatus(activeId, targetStatus);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const currentTask = tasks.find((t) => t.id === activeId);
    if (!currentTask) return;

    const targetStatus = resolveDropStatus(overId);
    if (targetStatus && currentTask.status !== targetStatus) {
      moveTaskStatus(activeId, targetStatus);
      toast.success(`Moved "${currentTask.title}" to ${STATUS_LABELS[targetStatus]}`);
      return;
    }

    if (!overId.startsWith("column-") && activeId !== overId) {
      reorderTasksInColumn(activeId, overId);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div
        ref={boardRef}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5"
      >
        <Todo tasks={todoTasks} />
        <InProgress tasks={inProgressTasks} />
        <Done tasks={doneTasks} />
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}

export default TaskBoard;
