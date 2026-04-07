import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export function TaskPanel() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`https://orchestrator-backend-994522648258.us-central1.run.app/api/tasks`)
      .then(res => res.json())
      .then(data => {
        setTasks(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  return (
    <div className="glass rounded-lg p-5 border border-agent-task/20 bg-agent-task/[0.02]">
      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-agent-task animate-pulse" />
        Live Task Queue
        <span className="text-muted-foreground font-mono text-xs ml-auto">{tasks.length} active</span>
      </h3>
      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {isLoading ? (
          <div className="flex h-20 items-center justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-agent-task" />
          </div>
        ) : tasks.length === 0 ? (
          <p className="text-xs text-center text-muted-foreground py-4 italic">No active tasks</p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="flex items-center gap-3 rounded-md bg-secondary/30 px-3 py-2.5 border-l-2 border-l-agent-task border border-border/50">
              <div className="flex-1 min-w-0">
                <p className={cn("text-xs font-medium truncate", task.status === "done" && "line-through text-muted-foreground")}>{task.title}</p>
                <p className="text-[10px] text-muted-foreground font-mono mt-0.5">Deadline: {task.due_date || 'None'}</p>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border bg-agent-task/10 text-agent-task border-agent-task/20 capitalize">{task.status}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
