import { cn } from "@/lib/utils";

interface AgentStatusBadgeProps {
  status: "idle" | "working" | "completed";
}

const statusConfig = {
  idle: { label: "Idle", className: "bg-muted text-muted-foreground" },
  working: { label: "Working", className: "bg-primary/20 text-primary animate-pulse-slow" },
  completed: { label: "Done", className: "bg-primary/10 text-primary" },
};

export function AgentStatusBadge({ status }: AgentStatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium font-mono", config.className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", status === "working" ? "bg-primary" : status === "completed" ? "bg-primary/60" : "bg-muted-foreground/50")} />
      {config.label}
    </span>
  );
}
