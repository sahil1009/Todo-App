import type { Task } from "../types/task";
import { TaskColumn } from "./TaskColumn";

interface ColumnProps {
  tasks: Task[];
}

function InProgress({ tasks }: ColumnProps) {
  return (
    <TaskColumn
      status="in_progress"
      title="In Progress"
      accentColor="bg-indigo-600"
      tasks={tasks}
    />
  );
}

export default InProgress;
