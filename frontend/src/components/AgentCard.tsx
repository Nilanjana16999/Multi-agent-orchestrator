import { CheckSquare, Calendar, BookOpen, Search } from "lucide-react";
import { AgentStatusBadge } from "./AgentStatusBadge";
import type { AgentStatus } from "@/data/mockData";

const agentIcons = {
  task: CheckSquare,
  calendar: Calendar,
  notes: BookOpen,
  search: Search,
};

const agentColors = {
  task: "border-agent-task/30 hover:border-agent-task/50",
  calendar: "border-agent-calendar/30 hover:border-agent-calendar/50",
  notes: "border-agent-notes/30 hover:border-agent-notes/50",
  search: "border-agent-search/30 hover:border-agent-search/50",
};

const agentIconColors = {
  task: "text-agent-task",
  calendar: "text-agent-calendar",
  notes: "text-agent-notes",
  search: "text-agent-search",
};

export function AgentCard({ agent }: { agent: AgentStatus }) {
  const Icon = agentIcons[agent.type];
  return (
    <div className={`glass rounded-lg p-4 border transition-colors ${agentColors[agent.type]}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-md bg-secondary ${agentIconColors[agent.type]}`}>
            <Icon className="h-4 w-4" />
          </div>
          <span className="font-medium text-sm">{agent.name}</span>
        </div>
        <AgentStatusBadge status={agent.status} />
      </div>
      <p className="text-xs text-muted-foreground font-mono">{agent.lastAction}</p>
    </div>
  );
}
