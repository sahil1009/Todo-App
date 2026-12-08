import { useEffect } from "react";
import { Toaster } from "sonner";
import Sidebar from "./componenets/Sidebar";
import TopSection from "./componenets/TopSection";
import { TaskDetailModal } from "./components/TaskDetailModal";
import { CreateTaskModal } from "./components/CreateTaskModal";
import { CreateProjectModal } from "./components/CreateProjectModal";
import { SidebarModals } from "./components/SidebarModals";
import { useTaskStore } from "./store/useTaskStore";

function App() {
  const theme = useTaskStore((s) => s.settings.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  return (
    <>
      <div className="flex flex-row min-h-dvh bg-white dark:bg-slate-950">
        <Sidebar />
        <TopSection />
      </div>

      <TaskDetailModal />
      <CreateTaskModal />
      <CreateProjectModal />
      <SidebarModals />
      <Toaster position="bottom-right" richColors theme={theme} />
    </>
  );
}

export default App;
