import type { Task } from "../types/task";
import { TaskColumn } from "./TaskColumn";

interface ColumnProps {
  tasks: Task[];
}

function Done({ tasks }: ColumnProps) {
  return (
    <TaskColumn
      status="done"
      title="Done"
      accentColor="bg-emerald-500"
      tasks={tasks}
    />
  );
}

export default Done;
