import type { Task } from "../types/task";
import { TaskColumn } from "./TaskColumn";

interface ColumnProps {
  tasks: Task[];
}

function Todo({ tasks }: ColumnProps) {
  return (
    <TaskColumn
      status="todo"
      title="To do list"
      accentColor="bg-gray-800 dark:bg-slate-300"
      tasks={tasks}
    />
  );
}

export default Todo;
